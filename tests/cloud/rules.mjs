import assert from 'node:assert/strict';
import { test } from 'node:test';
import { deleteApp, initializeApp } from 'firebase/app';
import { connectAuthEmulator, createUserWithEmailAndPassword, getAuth } from 'firebase/auth';
import {
  collection, connectFirestoreEmulator, deleteDoc, doc, getDocFromServer, getDocsFromServer, getFirestore,
  serverTimestamp, setDoc, terminate,
} from 'firebase/firestore';

test('backup rules require the owner, exact schema and increasing revisions', async (t) => {
  const start = Date.now();
  async function connect(name, register = true) {
    const app = initializeApp({ projectId: 'demo-pvr', apiKey: 'demo-key' }, name);
    const auth = getAuth(app);
    connectAuthEmulator(auth, 'http://127.0.0.1:9098', { disableWarnings: true });
    const db = getFirestore(app);
    connectFirestoreEmulator(db, '127.0.0.1', 8088);
    t.after(async () => {
      await terminate(db);
      await deleteApp(app);
    });
    if (register) await createUserWithEmailAndPassword(auth, `${name}-${start}@example.test`, 'pvr-emulator-test');
    return { db, uid: auth.currentUser?.uid };
  }

  const [owner, other, guest] = await Promise.all([connect('owner'), connect('other'), connect('guest', false)]);
  const ref = doc(owner.db, 'playerSaves', owner.uid);
  const original = {
    format: 1, wins: 1, coins: 60, batteries: 0, tokens: 0, misses: 0, eevee: false,
    revision: 1, createdAt: serverTimestamp(), updatedAt: serverTimestamp(),
  };
  for (const invalid of [{ coins: -1 }, { wins: 32768 }, { revision: 2 }, { extra: true }]) {
    await assert.rejects(setDoc(ref, { ...original, ...invalid }), { code: 'permission-denied' });
  }
  await setDoc(ref, original);
  const saved = (await getDocFromServer(ref)).data();
  assert.equal(saved.coins, 60);
  for (const db of [other.db, guest.db]) {
    const privateRef = doc(db, 'playerSaves', owner.uid);
    await assert.rejects(getDocFromServer(privateRef), { code: 'permission-denied' });
    await assert.rejects(setDoc(privateRef, original), { code: 'permission-denied' });
  }
  await assert.rejects(getDocsFromServer(collection(owner.db, 'playerSaves')), { code: 'permission-denied' });
  await assert.rejects(deleteDoc(ref), { code: 'permission-denied' });
  await assert.rejects(setDoc(ref, { ...saved, updatedAt: serverTimestamp() }), { code: 'permission-denied' });
  await setDoc(ref, { ...saved, revision: 2, coins: 80, updatedAt: serverTimestamp() });
  assert.equal((await getDocFromServer(ref)).data().revision, 2);
});
