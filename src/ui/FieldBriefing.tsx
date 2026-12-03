import { useMemo } from 'react';
import type { BattleResult } from '../game/core/types.ts';
import { canPlay, missions } from '../game/core/missions.ts';
import type { Mission } from '../game/core/missions.ts';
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
  mission: Mission;
  wins: readonly string[];
  select: (mission: Mission) => void;
}

export function FieldBriefing({ portrait, start, last, coins, mission, wins, select }: BriefingProps) {
  const [first, ...rest] = mission.level.title.split(' ');
  return <main className={`landing ${mission.theme}`}>
    <div className="landing-inner">
      <header className="masthead">
        <span className="wordmark"><i aria-hidden="true" /> POKE<span> VS </span>ROCKET</span>
        <span className="region"><span aria-hidden="true">◆</span> Región de Kanto</span>
      </header>
      <section className="hero-copy">
        <p className="eyebrow"><span aria-hidden="true" /> KANTO · MISIÓN {mission.order}</p>
        <h1>{first}<br />{rest.join(' ')}<span>.</span></h1>
        <p className="brief">{mission.briefing}</p>
        <div className="hero-actions">
          <button className="primary" type="button" disabled={portrait} onClick={start}>
            <span aria-hidden="true">▶</span> Jugar como invitado
          </button>
          <span className="mission-detail">{mission.level.waves.length} oleadas <span aria-hidden="true">·</span> {mission.duration}</span>
        </div>
        {portrait && <p className="rotate-hint" role="status">Girá el dispositivo para empezar.</p>}
        {last && <p className="last-attempt">Último intento · {last.outcome === 'victory' ? 'Victoria' : 'Derrota'} · {coins} monedas</p>}
      </section>
      <div className="briefing-footer">
      <nav className="mission-route" aria-label="Misiones de Kanto">
        {missions.map((item: Mission) => {
          const available = canPlay(item, wins);
          const won = wins.includes(item.level.id);
          return <button type="button" key={item.level.id} disabled={!available}
            aria-current={mission.level.id === item.level.id ? 'step' : undefined} onClick={() => select(item)}>
            <span className="route-number">{item.order}</span>
            <span><strong>{item.level.title}</strong>
              <small>{available ? (won ? 'Completada' : 'Disponible')
                : `Requiere ganar la misión ${missions.find((prior) => prior.level.id === item.requires)?.order}`}</small></span>
          </button>;
        })}
      </nav>
      <section className="roster" aria-label="Equipo de campo">
        {roles.map((role) => <div className="roster-unit" key={role.id} data-unit={role.id}>
          <Portrait sprite={role.id} />
          <div><strong>{role.callSign}</strong><small>{role.description}</small></div>
        </div>)}
      </section>
      </div>
    </div>
  </main>;
}
