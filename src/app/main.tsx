import { createRoot } from 'react-dom/client';
import { BattleApp } from '../ui/BattleApp.tsx';
import './styles.css';

const root = document.getElementById('root');
if (!root) throw new Error('Missing app root');
createRoot(root).render(<BattleApp />);
