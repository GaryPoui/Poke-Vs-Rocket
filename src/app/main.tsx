import { createRoot } from 'react-dom/client';
import { BattleApp } from '../ui/BattleApp.tsx';
import './styles.css';

const root = document.getElementById('root');
if (!root) throw new Error('Missing app root');
createRoot(root).render(<BattleApp />);

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  void navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).catch((error: unknown) => {
    console.warn('No se pudo preparar Kanto sin conexión', error);
  });
}
