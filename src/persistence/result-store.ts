import type { BattleResult } from '../game/core/types.ts';
import { fieldBattery } from '../game/core/oak-shop.ts';
import type { BatteryOperation, BatteryStatus, InventorySummary } from '../game/core/oak-shop.ts';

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
}

interface SaveStatus extends InventorySummary {
  receipt: ResultReceipt;
  wonLevels: readonly string[];
}

const freshProgress = (): Progress => ({ id: 'local', coins: 0, wonLevels: [] });

function inventory(progress: Progress): InventorySummary {
  return { coins: progress.coins, fieldBatteries: progress.fieldBatteries ?? 0 };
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
  battery: (operation: BatteryOperation, requestId: string) => Promise<BatteryStatus>;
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

  return {
    close: () => db.close(),
    get: (attemptId) => requestValue(db.transaction('results').objectStore('results').get(attemptId)),
    async latest() {
      const transaction = db.transaction(['results', 'progress']);
      const progress = await requestValue<Progress | undefined>(transaction.objectStore('progress').get('local'));
      if (!progress?.latestAttemptId) return;
      const receipt = await requestValue<ResultReceipt | undefined>(transaction.objectStore('results').get(progress.latestAttemptId));
      return receipt && { receipt, ...inventory(progress), wonLevels: progress.wonLevels };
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
          return { receipt: existing, ...inventory(progress), wonLevels: progress.wonLevels };
        }

        const firstWin = result.outcome === 'victory' && !progress.wonLevels.includes(result.levelId);
        const receipt = { result, awardedCoins: firstWin ? result.firstWinCoins : 0 };
        if (firstWin) {
          progress.wonLevels.push(result.levelId);
          progress.coins += receipt.awardedCoins;
        }
        progress.latestAttemptId = result.attemptId;

        const writeReceipt = results.add(receipt);
        const writeProgress = progressStore.put(progress);
        await Promise.all([requestValue(writeReceipt), requestValue(writeProgress), completion]);
        return { receipt, ...inventory(progress), wonLevels: progress.wonLevels };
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
