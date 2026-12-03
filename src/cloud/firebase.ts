import { initializeApp } from 'firebase/app';
import { connectAuthEmulator, getAuth } from 'firebase/auth';
import {
  connectFirestoreEmulator, doc, getDocFromServer, getFirestore, runTransaction, serverTimestamp,
} from 'firebase/firestore';
import { checkedBackup } from '../persistence/progress-backup.ts';
import type { ProgressBackup } from '../persistence/progress-backup.ts';

const app = initializeApp({
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
});

export const auth = getAuth(app);
export const db = getFirestore(app);

if (import.meta.env.DEV && import.meta.env.VITE_FIREBASE_EMULATORS === 'true') {
  connectAuthEmulator(auth, 'http://127.0.0.1:9098', { disableWarnings: true });
  connectFirestoreEmulator(db, '127.0.0.1', 8088);
}

export interface RemoteBackup {
  revision: number;
  progress: ProgressBackup;
}

export async function readRemote(uid: string): Promise<RemoteBackup | null> {
  const ref = doc(db, 'playerSaves', uid);
  const current = await getDocFromServer(ref);
  if (!current.exists()) return null;
  const data = current.data();
  if (!Number.isSafeInteger(data.revision) || data.revision < 1) throw new Error('Invalid revision');
  return { revision: data.revision, progress: checkedBackup(data) };
}

export async function writeRemote(uid: string, progress: ProgressBackup, expectedRevision: number): Promise<RemoteBackup> {
  const snapshot = checkedBackup(progress);
  const ref = doc(db, 'playerSaves', uid);
  return runTransaction(db, async (transaction) => {
    const current = await transaction.get(ref);
    const revision = current.data()?.revision ?? 0;
    if (revision !== expectedRevision) throw new Error('backup-conflict');
    transaction.set(ref, {
      ...snapshot, revision: revision + 1,
      createdAt: current.exists() ? current.data().createdAt : serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return { revision: revision + 1, progress: snapshot };
  });
}
