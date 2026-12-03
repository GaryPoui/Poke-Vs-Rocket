import type { BattleResult } from '../game/core/types.ts';
import { fieldBattery } from '../game/core/oak-shop.ts';
import type { BatteryOperation, BatteryStatus, InventorySummary } from '../game/core/oak-shop.ts';
import { duplicateCoins, pickPrize } from '../game/core/field-rewards.ts';
import type { DrawReceipt, RewardsSummary } from '../game/core/field-rewards.ts';
import { isEeveeUnlocked } from '../game/core/kanto-roster.ts';
import { checkedBackup, decodeWins, encodeWins, sameBackup } from './progress-backup.ts';
import type { ProgressBackup } from './progress-backup.ts';

export interface ResultReceipt {
  result: BattleResult;
  awardedCoins: number;
}

interface Progress {
  id: 'local';
  coins: number;
  wonLevels: string[];
  latestAttemptId?: string;
  fieldBatteries?: number;
  tokens?: number;
  rewardMisses?: number;
  eevee?: boolean;
}

interface SaveStatus extends InventorySummary {
  receipt: ResultReceipt;
  wonLevels: readonly string[];
  rewards: RewardsSummary;
}

const freshProgress = (): Progress => ({ id: 'local', coins: 0, wonLevels: [] });

function inventory(progress: Progress): InventorySummary {
  return { coins: progress.coins, fieldBatteries: progress.fieldBatteries ?? 0 };
}

function rewards(progress: Progress): RewardsSummary {
  return { tokens: progress.tokens ?? 0, misses: progress.rewardMisses ?? 0, eevee: progress.eevee ?? false };
}

function backupFrom(progress: Progress): ProgressBackup {
  return {
    format: 1, wins: encodeWins(progress.wonLevels), coins: progress.coins,
    batteries: progress.fieldBatteries ?? 0, tokens: progress.tokens ?? 0,
    misses: progress.rewardMisses ?? 0, eevee: progress.eevee ?? false,
  };
}

function requestValue<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

function committed(transaction: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    transaction.oncomplete = () => resolve();
    transaction.onabort = () => reject(transaction.error ?? new Error('Save was aborted'));
  });
}

export async function openResultStore(
  databaseName = 'pvr-guest',
  factory = globalThis.indexedDB,
): Promise<{
  save: (result: BattleResult) => Promise<SaveStatus>;
  get: (attemptId: string) => Promise<ResultReceipt | undefined>;
  latest: () => Promise<SaveStatus | undefined>;
  profile: () => Promise<Omit<SaveStatus, 'receipt'> & { receipt?: ResultReceipt }>;
  exportBackup: () => Promise<ProgressBackup>;
  restoreBackup: (snapshot: ProgressBackup, expectedLocal: ProgressBackup) => Promise<void>;
  battery: (operation: BatteryOperation, requestId: string) => Promise<BatteryStatus>;
  draw: (requestId: string, roll: number) => Promise<DrawReceipt & { inventory: InventorySummary; rewards: RewardsSummary }>;
  close: () => void;
}> {
  const request = factory.open(databaseName, 2);
  request.onupgradeneeded = (event) => {
    if (event.oldVersion < 1) {
      request.result.createObjectStore('results', { keyPath: 'result.attemptId' });
      request.result.createObjectStore('progress', { keyPath: 'id' });
    }
    if (event.oldVersion < 2) request.result.createObjectStore('gearOperations', { keyPath: 'id' });
  };

  const db = await requestValue(request);
  db.onversionchange = () => db.close();

  async function profile() {
    const transaction = db.transaction(['results', 'progress']);
    const stored = await requestValue<Progress | undefined>(transaction.objectStore('progress').get('local'));
    const progress = stored ?? freshProgress();
    const receipt = progress.latestAttemptId
      ? await requestValue<ResultReceipt | undefined>(transaction.objectStore('results').get(progress.latestAttemptId))
      : undefined;
    return { ...(receipt ? { receipt } : {}), ...inventory(progress), wonLevels: progress.wonLevels, rewards: rewards(progress) };
  }

  return {
    close: () => db.close(),
    get: (attemptId) => requestValue(db.transaction('results').objectStore('results').get(attemptId)),
    async latest() {
      const current = await profile();
      return current.receipt && { ...current, receipt: current.receipt };
    },
    profile,
    async exportBackup() {
      const request = db.transaction('progress').objectStore('progress').get('local');
      const progress = (await requestValue<Progress | undefined>(request)) ?? freshProgress();
      return backupFrom(progress);
    },
    async restoreBackup(value, expectedLocal) {
      const snapshot = checkedBackup(value);
      const transaction = db.transaction('progress', 'readwrite');
      const completion = committed(transaction);
      try {
        const store = transaction.objectStore('progress');
        const progress = (await requestValue<Progress | undefined>(store.get('local'))) ?? freshProgress();
        if (!sameBackup(backupFrom(progress), expectedLocal)) throw new Error('backup-conflict');
        store.put({
          ...progress, coins: snapshot.coins, wonLevels: decodeWins(snapshot.wins), fieldBatteries: snapshot.batteries,
          tokens: snapshot.tokens, rewardMisses: snapshot.misses, eevee: snapshot.eevee,
        } satisfies Progress);
        await completion;
      } catch (error) {
        try { transaction.abort(); } catch { /* The transaction may already be aborted. */ }
        await completion.catch(() => {});
        throw error;
      }
    },
    async draw(requestId, roll) {
      const id = `draw/${requestId}`;
      const transaction = db.transaction(['progress', 'gearOperations'], 'readwrite');
      const completion = committed(transaction);
      const progressStore = transaction.objectStore('progress');
      const receipts = transaction.objectStore('gearOperations');
      try {
        const [seen, stored] = await Promise.all([
          requestValue<{ receipt: DrawReceipt } | undefined>(receipts.get(id)),
          requestValue<Progress | undefined>(progressStore.get('local')),
        ]);
        const progress = stored ?? freshProgress();
        const decision = (receipt: DrawReceipt) => ({ ...receipt, inventory: inventory(progress), rewards: rewards(progress) });
        if (seen || (progress.tokens ?? 0) < 1) {
          await completion;
          return decision(seen?.receipt ?? { outcome: 'no-tokens' });
        }
        const prize = pickPrize(roll, progress.rewardMisses ?? 0);
        const duplicate = prize === 'eevee' && isEeveeUnlocked(progress.wonLevels, progress.eevee);
        progress.tokens = (progress.tokens ?? 0) - 1;
        progress.rewardMisses = prize === 'eevee' ? 0 : (progress.rewardMisses ?? 0) + 1;
        if (prize === 'coins') progress.coins += 20;
        if (prize === 'battery') progress.fieldBatteries = (progress.fieldBatteries ?? 0) + 1;
        if (prize === 'eevee' && !duplicate) progress.eevee = true;
        if (duplicate) progress.coins += duplicateCoins;
        const receipt = { outcome: 'completed', prize, duplicate } as const;
        progressStore.put(progress);
        receipts.add({ id, receipt });
        await completion;
        return decision(receipt);
      } catch (error) {
        try { transaction.abort(); } catch { /* The transaction may already be aborted. */ }
        await completion.catch(() => {});
        throw error;
      }
    },
    async battery(operation, requestId) {
      const key = `${operation}/${requestId}`;
      const transaction = db.transaction(['progress', 'gearOperations'], 'readwrite');
      const completion = committed(transaction);
      const progressStore = transaction.objectStore('progress');
      const receipts = transaction.objectStore('gearOperations');
      try {
        const [seen, stored] = await Promise.all([
          requestValue(receipts.getKey(key)),
          requestValue<Progress | undefined>(progressStore.get('local')),
        ]);
        const progress = stored ?? freshProgress();
        const before = inventory(progress);
        if (seen !== undefined) {
          await completion;
          return { outcome: 'completed', summary: before };
        }
        if (operation === 'purchase' && before.coins < fieldBattery.coins) {
          await completion;
          return { outcome: 'insufficient-coins', summary: before };
        }
        if (operation === 'equip' && before.fieldBatteries === 0) {
          await completion;
          return { outcome: 'out-of-stock', summary: before };
        }

        progress.coins = before.coins - (operation === 'purchase' ? fieldBattery.coins : 0);
        progress.fieldBatteries = before.fieldBatteries + (operation === 'purchase' ? 1 : -1);
        progressStore.put(progress);
        receipts.add({ id: key });
        await completion;
        return { outcome: 'completed', summary: inventory(progress) };
      } catch (error) {
        try { transaction.abort(); } catch { /* The transaction may already be aborted. */ }
        await completion.catch(() => {});
        throw error;
      }
    },
    async save(result) {
      const transaction = db.transaction(['results', 'progress'], 'readwrite');
      const completion = committed(transaction);
      const results = transaction.objectStore('results');
      const progressStore = transaction.objectStore('progress');

      try {
        const [existing, stored] = await Promise.all([
          requestValue<ResultReceipt | undefined>(results.get(result.attemptId)),
          requestValue<Progress | undefined>(progressStore.get('local')),
        ]);
        const progress = stored ?? freshProgress();
        if (existing) {
          await completion;
          return { receipt: existing, ...inventory(progress), wonLevels: progress.wonLevels, rewards: rewards(progress) };
        }

        const firstWin = result.outcome === 'victory' && !progress.wonLevels.includes(result.levelId);
        const receipt = { result, awardedCoins: firstWin ? result.firstWinCoins : 0 };
        if (firstWin) {
          progress.wonLevels.push(result.levelId);
          progress.coins += receipt.awardedCoins;
        }
        progress.tokens = (progress.tokens ?? 0) + (result.encounterTokens ?? 0) + (firstWin ? result.firstWinTokens ?? 0 : 0);
        progress.latestAttemptId = result.attemptId;

        const writeReceipt = results.add(receipt);
        const writeProgress = progressStore.put(progress);
        await Promise.all([requestValue(writeReceipt), requestValue(writeProgress), completion]);
        return { receipt, ...inventory(progress), wonLevels: progress.wonLevels, rewards: rewards(progress) };
      } catch (error) {
        try {
          transaction.abort();
        } catch {
          // IndexedDB may have already aborted the transaction.
        }
        await completion.catch(() => {});
        throw error;
      }
    },
  };
}
