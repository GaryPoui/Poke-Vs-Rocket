import type { BattleResult } from '../game/core/types.ts';

export interface ResultReceipt {
  result: BattleResult;
  awardedCoins: number;
}

interface Progress {
  id: 'local';
  coins: number;
  wonLevels: string[];
  latestAttemptId?: string;
}

interface SaveStatus {
  receipt: ResultReceipt;
  coins: number;
  wonLevels: readonly string[];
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
  close: () => void;
}> {
  const request = factory.open(databaseName, 1);
  request.onupgradeneeded = () => {
    request.result.createObjectStore('results', { keyPath: 'result.attemptId' });
    request.result.createObjectStore('progress', { keyPath: 'id' });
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
      return receipt && { receipt, coins: progress.coins, wonLevels: progress.wonLevels };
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
        const progress: Progress = stored ?? { id: 'local', coins: 0, wonLevels: [] };
        if (existing) {
          await completion;
          return { receipt: existing, coins: progress.coins, wonLevels: progress.wonLevels };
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
        return { receipt, coins: progress.coins, wonLevels: progress.wonLevels };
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
