import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import type { BattleResult } from '../game/core/types.ts';
import { canPlay, missions } from '../game/core/missions.ts';
import type { Mission } from '../game/core/missions.ts';
import { canField, roster } from '../game/core/kanto-roster.ts';
import type { FieldPokemon, Striker } from '../game/core/kanto-roster.ts';
import { spriteCanvas } from '../game/rendering/sprites.ts';
import type { Sprite } from '../game/rendering/sprites.ts';
import { OakShop } from './OakShop.tsx';
import type { ShopProps } from './OakShop.tsx';
import { KantoRewards } from './KantoRewards.tsx';
import type { RewardsProps } from './KantoRewards.tsx';
import { canUseCloud } from '../cloud/capability.ts';

const PlayerAccount = lazy(() => import('./PlayerAccount.tsx'));

export function Portrait({ sprite }: { sprite: Sprite }) {
  const source = useMemo(() => spriteCanvas(sprite).toDataURL(), [sprite]);
  return <img className="portrait" src={source} alt="" draggable={false} width={42} height={39} />;
}

interface BriefingProps {
  portrait: boolean;
  start: () => void;
  last: BattleResult | null;
  shop: ShopProps;
  rewards: RewardsProps;
  equipping: boolean;
  equippedBattery: boolean;
  onEquip: (equipped: boolean) => void;
  onRestore: () => Promise<void>;
  startError: string;
  mission: Mission;
  wins: readonly string[];
  squad: readonly FieldPokemon[];
  onStriker: (striker: Striker) => void;
  select: (mission: Mission) => void;
}

export function FieldBriefing({
  portrait, start, last, shop, rewards, equipping, equippedBattery, onEquip, onRestore, startError,
  mission, wins, squad, onStriker, select,
}: BriefingProps) {
  const [first, ...rest] = mission.level.title.split(' ');
  const pokedex = useRef<HTMLDialogElement>(null);
  const route = useRef<HTMLElement>(null);
  const collected = Object.values(roster).filter((pokemon) => canField(pokemon.id, wins, rewards.eevee)).length;
  const completed = missions.filter(({ level }) => wins.includes(level.id)).length;
  const [offline, setOffline] = useState(() => !navigator.onLine);
  const [account, setAccount] = useState(false);
  const [offlineReady, setOfflineReady] = useState(() => Boolean(navigator.serviceWorker?.controller));
  useEffect(() => {
    const connection = () => setOffline(!navigator.onLine);
    const controller = () => setOfflineReady(Boolean(navigator.serviceWorker?.controller));
    window.addEventListener('online', connection);
    window.addEventListener('offline', connection);
    navigator.serviceWorker?.addEventListener('controllerchange', controller);
    controller();
    return () => {
      window.removeEventListener('online', connection);
      window.removeEventListener('offline', connection);
      navigator.serviceWorker?.removeEventListener('controllerchange', controller);
    };
  }, []);
  useEffect(() => {
    const nav = route.current;
    const selected = nav?.querySelector<HTMLButtonElement>('[aria-current="step"]');
    if (nav && selected) nav.scrollLeft += selected.getBoundingClientRect().left - nav.getBoundingClientRect().left;
  }, [mission.level.id]);
  return <main className={`landing ${mission.theme}`}>
    <div className="landing-inner">
      <header className="masthead">
        <span className="wordmark"><i aria-hidden="true" /> POKE<span> VS </span>ROCKET</span>
        <div className="masthead-actions">
          <span className="region"><span aria-hidden="true">◆</span> Región de Kanto</span>
          <button type="button" className="pokedex-button" onClick={() => pokedex.current?.showModal()}>Pokédex</button>
          <OakShop {...shop} />
          <KantoRewards {...rewards} />
          {canUseCloud && <button className="pokedex-button" type="button" disabled={offline}
            onClick={() => setAccount(true)}>Cuenta</button>}
        </div>
      </header>
      <section className="hero-copy">
        <p className="eyebrow"><span aria-hidden="true" /> KANTO · MISIÓN {mission.order}</p>
        <h1>{first}<br />{rest.join(' ')}<span>.</span></h1>
        <p className="brief">{mission.briefing}</p>
        <div className="hero-actions">
          <button className="primary" type="button" disabled={portrait || equipping} onClick={start}>
            <span aria-hidden="true">▶</span> Jugar como invitado
          </button>
          <span className="mission-detail">{mission.level.waves.length} oleadas <span aria-hidden="true">·</span> {mission.duration}</span>
        </div>
        {portrait && <p className="rotate-hint" role="status">Girá el dispositivo para empezar.</p>}
        {shop.fieldBatteries > 0 && !mission.level.supplyEnergy && <label className="equipment-choice">
          <input type="checkbox" checked={equippedBattery} disabled={equipping}
            onChange={(event) => onEquip(event.target.checked)} />
          Equipar batería · 1 se consume al iniciar
        </label>}
        {startError && <p role="alert">{startError}</p>}
        {last && <p className="last-attempt">Último intento · {last.outcome === 'victory' ? 'Victoria' : 'Derrota'} · {shop.coins} monedas</p>}
      </section>
      <div className="briefing-footer">
      <p className="campaign-progress">{completed}/{missions.length} misiones completadas</p>
      {offlineReady && <small>{offline ? 'Sin conexión · Kanto disponible' : 'Kanto disponible sin conexión'}</small>}
      <nav ref={route} className="mission-route" aria-label="Misiones de Kanto">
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
        {squad.map((role) => <div className="roster-unit" key={role.id} data-unit={role.id}>
          <Portrait sprite={role.id} />
          <div><strong>{role.name}</strong><small>{role.types} · {role.role}</small></div>
        </div>)}
        {collected > squad.length && <button type="button" onClick={() => pokedex.current?.showModal()}>Cambiar atacante</button>}
      </section>
      </div>
    </div>
    <dialog className="pokedex" ref={pokedex} aria-labelledby="pokedex-title">
      <header>
        <h2 id="pokedex-title">Pokédex de Kanto</h2>
        <form method="dialog"><button type="submit">Cerrar</button></form>
      </header>
      <p>{collected} de {Object.keys(roster).length} Pokémon disponibles</p>
      <ul>
        {Object.values(roster).map((pokemon) => {
          const available = canField(pokemon.id, wins, rewards.eevee);
          const active = squad.some(({ id }) => id === pokemon.id);
          return <li key={pokemon.id}>
            {available ? <Portrait sprite={pokemon.id} /> : <span className="portrait" aria-hidden="true">?</span>}
            <div>
              <strong>N.º {pokemon.dex} · {pokemon.name}</strong>
              <small>{pokemon.types} · {pokemon.role}</small>
              <p>{available ? pokemon.description : pokemon.id === 'eevee'
                ? 'Se suma al completar Kanto o mediante las fichas.' : 'Se suma al ganar Puente a contraluz.'}</p>
              {pokemon.id === 'attacker' && <small>Evolución en batalla: Ivysaur</small>}
            </div>
            {active ? <span className="dex-active">En equipo</span> : null}
            {available && !active && (pokemon.id === 'pikachu' || pokemon.id === 'attacker' || pokemon.id === 'eevee')
              ? <button type="button" onClick={() => { onStriker(pokemon.id); pokedex.current?.close(); }}>
                Elegir a {pokemon.name}
              </button> : null}
          </li>;
        })}
      </ul>
    </dialog>
    {account && <Suspense fallback={<p>Cargando cuenta…</p>}>
      <PlayerAccount close={() => setAccount(false)} onRestore={onRestore} />
    </Suspense>}
  </main>;
}
