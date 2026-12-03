import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import {
  createUserWithEmailAndPassword, GoogleAuthProvider, onAuthStateChanged, sendPasswordResetEmail,
  signInWithEmailAndPassword, signInWithPopup, signOut,
} from 'firebase/auth';
import type { User } from 'firebase/auth';
import { canUseGoogleSignIn } from '../cloud/capability.ts';
import { auth, readRemote, writeRemote } from '../cloud/firebase.ts';
import type { RemoteBackup } from '../cloud/firebase.ts';
import { decodeWins, sameBackup } from '../persistence/progress-backup.ts';
import type { ProgressBackup } from '../persistence/progress-backup.ts';
import { openResultStore } from '../persistence/result-store.ts';

interface Comparison {
  local: ProgressBackup;
  remote: RemoteBackup | null;
}

const brief = (snapshot: ProgressBackup) =>
  `${decodeWins(snapshot.wins).length} victorias · ${snapshot.coins} monedas · ${snapshot.tokens} fichas`;

export default function PlayerAccount({ close, onRestore }: { close: () => void; onRestore: () => Promise<void> }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [user, setUser] = useState<User | null>(null);
  const [pending, setPending] = useState(true);
  const [busy, setBusy] = useState(false);
  const [creation, setCreation] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [notice, setNotice] = useState('');
  const [comparison, setComparison] = useState<Comparison | null>(null);
  const [confirm, setConfirm] = useState<'upload' | 'restore' | null>(null);

  useEffect(() => {
    dialog.current?.showModal();
    return onAuthStateChanged(auth, (account) => {
      setUser(account);
      setPending(false);
      setComparison(null);
      setPassword('');
      setConfirm(null);
    });
  }, []);

  async function run(action: () => Promise<void>, message = 'Por ahora no se pudo completar la operación.') {
    if (busy) return;
    setBusy(true);
    setNotice('');
    try {
      await action();
    } catch (error) {
      if (error instanceof Error && error.message === 'backup-conflict') {
        setComparison(null);
        setConfirm(null);
        setNotice('La partida cambió desde la consulta. Volvé a comparar las copias.');
      } else {
        setNotice(message);
      }
    } finally {
      setBusy(false);
    }
  }

  function logIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void run(async () => {
      if (creation) await createUserWithEmailAndPassword(auth, email, password);
      else await signInWithEmailAndPassword(auth, email, password);
    }, 'No se pudo validar la cuenta. Revisá el correo, la contraseña y la conexión.');
  }

  async function review() {
    if (!user) return;
    const store = await openResultStore();
    try {
      const [local, remote] = await Promise.all([store.exportBackup(), readRemote(user.uid)]);
      setComparison({ local, remote });
      setConfirm(null);
    } finally {
      store.close();
    }
  }

  async function transfer(mode: 'upload' | 'restore') {
    if (!user || !comparison) return;
    const store = await openResultStore();
    try {
      if (mode === 'upload') {
        const current = await store.exportBackup();
        if (!sameBackup(current, comparison.local)) throw new Error('backup-conflict');
        const remote = await writeRemote(user.uid, current, comparison.remote?.revision ?? 0);
        setComparison({ local: current, remote });
        setNotice('Respaldo guardado en la nube.');
      } else if (comparison.remote) {
        const remote = await readRemote(user.uid);
        if (remote?.revision !== comparison.remote.revision) throw new Error('backup-conflict');
        await store.restoreBackup(remote.progress, comparison.local);
        await onRestore();
        setComparison({ local: remote.progress, remote });
        setNotice('Partida restaurada en este dispositivo.');
      }
      setConfirm(null);
    } finally {
      store.close();
    }
  }

  return <dialog ref={dialog} className="pokedex account" aria-labelledby="account-title"
    onClose={close} onCancel={(event) => { if (busy) event.preventDefault(); }}>
    <header>
      <h2 id="account-title">Cuenta y respaldo</h2>
      <form method="dialog"><button type="submit" disabled={busy}>Cerrar</button></form>
    </header>
    {pending ? <p>Cargando cuenta…</p> : user ? <>
      <p>Sesión iniciada · {user.email ?? 'Cuenta de jugador'}</p>
      <div className="account-actions">
        <button type="button" disabled={busy} onClick={() => void run(review)}>Comparar partidas</button>
        <button type="button" disabled={busy} onClick={() => void run(() => signOut(auth))}>Cerrar sesión</button>
      </div>
      {comparison && <section className="backup-comparison">
        <p><strong>Este dispositivo</strong> · {brief(comparison.local)}</p>
        <p><strong>Nube</strong> · {comparison.remote ? brief(comparison.remote.progress) : 'Sin respaldo'}</p>
        {confirm ? <>
          <p>{confirm === 'upload' ? 'Se reemplazará la copia en la nube.' : 'Se reemplazará el progreso de este dispositivo.'}</p>
          <div className="account-actions">
            <button className="primary" type="button" disabled={busy} onClick={() => void run(() => transfer(confirm))}>Confirmar reemplazo</button>
            <button type="button" disabled={busy} onClick={() => setConfirm(null)}>Cancelar</button>
          </div>
        </> : <div className="account-actions">
          <button type="button" disabled={busy} onClick={() => {
            if (comparison.remote) setConfirm('upload');
            else void run(() => transfer('upload'));
          }}>Respaldar este dispositivo</button>
          {comparison.remote && <button type="button" disabled={busy} onClick={() => setConfirm('restore')}>Restaurar desde la nube</button>}
        </div>}
      </section>}
    </> : <>
      <form className="account-form" onSubmit={logIn}>
        <label>Correo electrónico<input type="email" autoComplete="email" value={email} required
          onChange={(event) => setEmail(event.target.value)} /></label>
        <label>Contraseña<input type="password" autoComplete={creation ? 'new-password' : 'current-password'}
          value={password} minLength={6} required onChange={(event) => setPassword(event.target.value)} /></label>
        <div className="account-actions">
          <button className="primary" type="submit" disabled={busy}>{creation ? 'Crear cuenta' : 'Iniciar sesión'}</button>
          <button type="button" disabled={busy} onClick={() => setCreation((value) => !value)}>
            {creation ? 'Ya tengo cuenta' : 'Registrarme'}
          </button>
          {canUseGoogleSignIn && <button type="button" disabled={busy} onClick={() => void run(async () => {
            await signInWithPopup(auth, new GoogleAuthProvider());
          })}>Entrar con Google</button>}
        </div>
        <button type="button" disabled={busy || !email.trim()} onClick={() => void run(async () => {
          await sendPasswordResetEmail(auth, email);
          setNotice('Si el correo tiene una cuenta, recibirá un enlace de recuperación.');
        })}>Recuperar contraseña</button>
      </form>
    </>}
    {notice && <p role="status">{notice}</p>}
  </dialog>;
}
