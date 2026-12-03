import { useMemo } from 'react';
import type { BattleResult } from '../game/core/types.ts';
import { spriteCanvas } from '../game/rendering/sprites.ts';
import type { Sprite } from '../game/rendering/sprites.ts';

export const roles = [
  { id: 'generator', name: 'Generador', callSign: 'Baliza', description: 'Produce energía' },
  { id: 'attacker', name: 'Atacante', callSign: 'Vigía', description: 'Dispara por su carril' },
  { id: 'tank', name: 'Tanque', callSign: 'Bastión', description: 'Frena el avance rival' },
] as const;

export function Portrait({ sprite }: { sprite: Sprite }) {
  const source = useMemo(() => spriteCanvas(sprite).toDataURL(), [sprite]);
  return <img className="portrait" src={source} alt="" draggable={false} width={42} height={39} />;
}

interface BriefingProps {
  portrait: boolean;
  start: () => void;
  last: BattleResult | null;
  coins: number;
}

export function FieldBriefing({ portrait, start, last, coins }: BriefingProps) {
  return <main className="landing">
    <div className="landing-inner">
      <header className="masthead">
        <span className="wordmark"><i aria-hidden="true" /> POKE<span> VS </span>ROCKET</span>
        <span className="region"><span aria-hidden="true">◆</span> Región de Kanto</span>
      </header>
      <section className="hero-copy">
        <p className="eyebrow"><span aria-hidden="true" /> KANTO · MISIÓN 01</p>
        <h1>Señal<br />de auxilio<span>.</span></h1>
        <p className="brief">El Equipo Rocket se acerca al puesto de investigación. Desplegá tu equipo y protegé las cinco compuertas.</p>
        <div className="hero-actions">
          <button className="primary" type="button" disabled={portrait} onClick={start}>
            <span aria-hidden="true">▶</span> Jugar como invitado
          </button>
          <span className="mission-detail">3 oleadas <span aria-hidden="true">·</span> ~2 min</span>
        </div>
        {portrait && <p className="rotate-hint" role="status">Girá el dispositivo para empezar.</p>}
        {last && <p className="last-attempt">Último intento · {last.outcome === 'victory' ? 'Victoria' : 'Derrota'} · {coins} monedas</p>}
      </section>
      <section className="roster" aria-label="Equipo de campo">
        {roles.map((role) => <div className="roster-unit" key={role.id} data-unit={role.id}>
          <Portrait sprite={role.id} />
          <div><strong>{role.callSign}</strong><small>{role.description}</small></div>
        </div>)}
      </section>
    </div>
  </main>;
}
