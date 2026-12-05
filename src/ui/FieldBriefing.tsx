import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import type { BattleResult } from '../game/core/types.ts';
import { canPlay, missions } from '../game/core/missions.ts';
import type { Mission } from '../game/core/missions.ts';
import { canField, evolvedSpecies, roster } from '../game/core/kanto-roster.ts';
import { campaignEvolutionItems, canUseEvolution } from '../game/core/evolution.ts';
import { thunderStone } from '../game/core/oak-shop.ts';
import type { FieldPokemon, Striker } from '../game/core/kanto-roster.ts';
import { lookup } from '../game/core/content.ts';
import { CELL_WIDTH, TICKS_PER_SECOND } from '../game/core/types.ts';
import type { Catalog, DefenderArchetype, DefenderStage, EvolutionRoute, Rate } from '../game/core/types.ts';
import catalog from '../../content/first-battle.json' with { type: 'json' };
import { getPokemonArtwork } from '../game/rendering/pokemon-art.ts';
import { spriteCanvas } from '../game/rendering/sprites.ts';
import type { Sprite } from '../game/rendering/sprites.ts';
import { OakShop } from './OakShop.tsx';
import type { ShopProps } from './OakShop.tsx';
import { KantoRewards } from './KantoRewards.tsx';
import type { RewardsProps } from './KantoRewards.tsx';
import { canUseCloud } from '../cloud/capability.ts';

const PlayerAccount = lazy(() => import('./PlayerAccount.tsx'));
const dexEntries = Object.values(roster).sort((first, second) => Number(first.dex) - Number(second.dex));
const dexNumber = new Intl.NumberFormat('es-AR', { maximumFractionDigits: 2 });

type DexFilter = 'all' | 'available' | 'pending';

export function Portrait({ sprite }: { sprite: Sprite }) {
  const artwork = getPokemonArtwork(sprite);
  const [failedUrl, setFailedUrl] = useState<string>();
  const [frameSource, setFrameSource] = useState<{ sprite: Sprite; data: string }>();
  const marker = useMemo(() => spriteCanvas(sprite).toDataURL(), [sprite]);
  useEffect(() => {
    if (!artwork?.frame) return;
    const { width, height, index } = artwork.frame;
    const sheet = new Image();
    sheet.onload = () => {
      const columns = Math.floor(sheet.naturalWidth / width);
      const x = index % columns * width;
      const y = Math.floor(index / columns) * height;
      if (!columns || y + height > sheet.naturalHeight) return;
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      canvas.getContext('2d')?.drawImage(sheet, x, y, width, height, 0, 0, width, height);
      setFrameSource({ sprite, data: canvas.toDataURL() });
    };
    sheet.src = artwork.url;
    return () => { sheet.onload = null; };
  }, [artwork, sprite]);
  const source = artwork?.frame ? (frameSource?.sprite === sprite ? frameSource.data : marker)
    : artwork && artwork.url !== failedUrl ? artwork.url : marker;
  return <img className="portrait" src={source} alt="" draggable={false} width={42} height={39}
    onError={artwork && source === artwork.url ? () => setFailedUrl(artwork.url) : undefined} />;
}

function ArtworkCredit({ sprite }: { sprite: Sprite }) {
  const art = getPokemonArtwork(sprite);
  return art ? <small className="artwork-credit">
    Arte de <a href={art.source}>{art.credit ?? art.author}</a>
    {art.license && <> · <a href={art.license}>Licencia</a></>}
  </small> : null;
}

function TypeBadges({ types }: { types: string }) {
  return <span className="type-badges">
    {types.split(' · ').map((type) => <span key={type} data-type={type}>{type}</span>)}
  </span>;
}

function incomeText(income: Rate) {
  return `${income.amount} cada ${dexNumber.format(income.every / TICKS_PER_SECOND)} s`;
}

function FieldStats({ spec }: { spec: DefenderArchetype }) {
  return <dl className="dex-stats">
    <div><dt>PS</dt><dd>{spec.hp}</dd></div>
    <div><dt>Energía</dt><dd>{spec.cost}</dd></div>
    <div><dt>Recarga</dt><dd>{dexNumber.format(spec.cooldown / TICKS_PER_SECOND)} s</dd></div>
    {spec.attack && <>
      <div><dt>Daño</dt><dd>{spec.attack.damage}</dd></div>
      <div><dt>Alcance</dt><dd>{dexNumber.format(spec.attack.range / CELL_WIDTH)} casillas</dd></div>
    </>}
    {spec.income && <div><dt>Genera</dt><dd>{incomeText(spec.income)}</dd></div>}
  </dl>;
}

function EvolutionGuide({ pokemon, items }: { pokemon: FieldPokemon; items: readonly string[] }) {
  const definitions: Catalog = catalog;
  const base = definitions.defenders[pokemon.id];
  const stages = new Map<keyof typeof evolvedSpecies, { route: EvolutionRoute; stats: DefenderStage }>();
  for (let step = base?.evolution; step;) {
    const id = step.id as keyof typeof evolvedSpecies;
    const next = lookup(definitions.evolutions, id);
    if (!next || !Object.hasOwn(evolvedSpecies, id) || stages.has(id)) break;
    stages.set(id, { route: step, stats: next });
    step = next.evolution;
  }
  if (stages.size === 0) return null;
  return <details className="dex-evolution">
    <summary>Evoluciones de {pokemon.name}</summary>
    <ol aria-label={`Línea evolutiva de ${pokemon.name}`}>
      <li><Portrait sprite={pokemon.id} /><span><strong>{pokemon.name}</strong><small>Etapa inicial</small></span></li>
      {Array.from(stages, ([stage, { route, stats }]) =>
        <li key={stage}>
          <Portrait sprite={stage} />
          <span><strong>{evolvedSpecies[stage]}</strong><small>{route.cost} de energía · {route.minAge / TICKS_PER_SECOND} s en la etapa anterior · {stats.hp} PS</small>
            {route.requiresItem === thunderStone.id && <small>{canUseEvolution(route, items)
              ? `${thunderStone.name} disponible`
              : `Requiere ${thunderStone.name} · Ganá ${thunderStone.missionTitle}`}</small>}
            {stats.income && <small>Genera {incomeText(stats.income)}</small>}
            {stats.sleepOnHit && <small>Al recibir un golpe, duerme al rival {stats.sleepOnHit.duration / TICKS_PER_SECOND} s · Recarga {stats.sleepOnHit.cooldown / TICKS_PER_SECOND} s</small>}
            <ArtworkCredit sprite={stage} /></span>
        </li>
      )}
    </ol>
  </details>;
}

interface BriefingProps {
  fullscreenControl: ReactNode;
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
  sound: boolean;
  onSound: (() => void) | undefined;
  mission: Mission;
  wins: readonly string[];
  squad: readonly FieldPokemon[];
  onStriker: (striker: Striker) => void;
  select: (mission: Mission) => void;
}

export function FieldBriefing({
  portrait, start, last, shop, rewards, equipping, equippedBattery, onEquip, onRestore, startError,
  mission, wins, squad, onStriker, select,
  sound, onSound, fullscreenControl,
}: BriefingProps) {
  const pokedex = useRef<HTMLDialogElement>(null);
  const route = useRef<HTMLElement>(null);
  const missionHeading = useRef<HTMLHeadingElement>(null);
  const focusBriefing = useRef(false);
  const collected = dexEntries.filter((pokemon) => canField(pokemon.id, wins, rewards.eevee)).length;
  const completed = missions.filter(({ level }) => wins.includes(level.id)).length;
  const evolutionItems = campaignEvolutionItems(wins);
  const [offline, setOffline] = useState(() => !navigator.onLine);
  const [dexFilter, setDexFilter] = useState<DexFilter>('all');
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
    if (focusBriefing.current) {
      focusBriefing.current = false;
      revealBriefing();
    }
  }, [mission.level.id]);

  function revealBriefing() {
    missionHeading.current?.focus({ preventScroll: true });
    missionHeading.current?.closest('.game-screen')?.scrollTo(0, 0);
    window.scrollTo(0, 0);
  }
  return <main className={`landing ${mission.theme}`}>
    <div className="landing-inner">
      <header className="masthead">
        <span className="wordmark"><i aria-hidden="true" /> <b>POKE</b><span>VS</span><b>ROCKET</b></span>
        <div className="masthead-actions">
          <button type="button" className="pokedex-button dex-button" onClick={() => pokedex.current?.showModal()}>Pokédex</button>
          <OakShop {...shop} stoneUnlocked={evolutionItems.includes(thunderStone.id)} />
          <KantoRewards {...rewards} />
          {canUseCloud && <button className="pokedex-button" type="button" disabled={offline}
            onClick={() => setAccount(true)}>Cuenta</button>}
          {fullscreenControl}
        </div>
      </header>
      <section className="mission-hero" aria-labelledby="mission-title">
        <div className="hero-copy">
          <p className="eyebrow"><span aria-hidden="true" /> Kanto · Misión {mission.order}</p>
          <h1 id="mission-title" ref={missionHeading} tabIndex={-1}>{mission.level.title}</h1>
          <p className="brief">{mission.briefing}</p>
          <div className="hero-actions">
            <button className="primary" type="button" disabled={portrait || equipping} onClick={start}>
              <span aria-hidden="true">▶</span> Jugar como invitado
            </button>
            <span className="mission-detail">{mission.level.waves.length} oleadas <span aria-hidden="true">·</span> {mission.duration}</span>
            {onSound && <button className="sound-toggle" type="button" aria-pressed={sound} onClick={onSound}>Sonido</button>}
          </div>
          {portrait && <p className="rotate-hint" role="status">Girá el dispositivo para empezar.</p>}
          {shop.fieldBatteries > 0 && !mission.level.supplyEnergy && <label className="equipment-choice">
            <input type="checkbox" checked={equippedBattery} disabled={equipping}
              onChange={(event) => onEquip(event.target.checked)} />
            Equipar batería · 1 se consume al iniciar
          </label>}
          {startError && <p role="alert">{startError}</p>}
          {last && <p className="last-attempt">Último intento · {last.outcome === 'victory' ? 'Victoria' : 'Derrota'} · {shop.coins} monedas</p>}
        </div>
      </section>
      <div className="briefing-footer">
        <section className="campaign-map" aria-labelledby="route-title">
          <div className="section-bar">
            <h2 id="route-title">Ruta de Kanto</h2>
            <div className="route-progress">
              <p className="campaign-progress">{completed}/{missions.length} misiones completadas</p>
              <progress aria-label="Progreso de Kanto" value={completed} max={missions.length} />
            </div>
          </div>
          <nav ref={route} className="mission-route" aria-label="Misiones de Kanto">
            {missions.map((item: Mission) => {
              const available = canPlay(item, wins);
              const won = wins.includes(item.level.id);
              return <button type="button" key={item.level.id} disabled={!available}
                data-cleared={won} data-terrain={item.theme}
                aria-current={mission.level.id === item.level.id ? 'step' : undefined} onClick={() => {
                  if (mission.level.id === item.level.id) revealBriefing();
                  else {
                    focusBriefing.current = true;
                    select(item);
                  }
                }}>
                <span className="route-number">{item.order}</span>
                <span><strong>{item.level.title}</strong>
                  <small>{available ? (won ? 'Completada' : 'Disponible')
                    : `Requiere ganar la misión ${missions.find((prior) => prior.level.id === item.requires)?.order}`}</small></span>
              </button>;
            })}
          </nav>
        </section>
        <section className="field-team" aria-labelledby="team-title">
          <div className="section-bar">
            <h2 id="team-title">Equipo de campo</h2>
            {offlineReady && <small>{offline ? 'Sin conexión · Kanto disponible' : 'Kanto disponible sin conexión'}</small>}
          </div>
          <div className="roster">
            {squad.map((role) => <div className="roster-unit" key={role.id} data-unit={role.id}>
              <Portrait sprite={role.id} />
              <div><strong>{role.name}</strong><small>{role.role}</small><TypeBadges types={role.types} /></div>
            </div>)}
            {collected > squad.length && <button type="button" onClick={() => pokedex.current?.showModal()}>Cambiar atacante</button>}
          </div>
        </section>
      </div>
    </div>
    <dialog className="pokedex species-dex" ref={pokedex} aria-labelledby="pokedex-title">
      <header>
        <h2 id="pokedex-title"><i className="dex-light" aria-hidden="true" /> Pokédex de Kanto</h2>
        <form method="dialog"><button type="submit">Cerrar</button></form>
      </header>
      <div className="dex-progress">
        <p>{collected} de {dexEntries.length} Pokémon disponibles</p>
        <progress aria-label="Progreso de la Pokédex" value={collected} max={dexEntries.length} />
      </div>
      <label className="dex-filter">Mostrar
        <select value={dexFilter} onChange={(event) => setDexFilter(event.target.value as DexFilter)}>
          <option value="all">Todos</option>
          <option value="available">Disponibles</option>
          <option value="pending">Pendientes</option>
        </select>
      </label>
      {dexFilter === 'pending' && collected === dexEntries.length && <p className="dex-empty" role="status">Ya tenés todos los Pokémon disponibles de Kanto.</p>}
      <ul className="dex-entries">
        {dexEntries.map((pokemon) => {
          const available = canField(pokemon.id, wins, rewards.eevee);
          if ((dexFilter === 'pending' && available) || (dexFilter === 'available' && !available)) return null;
          const active = squad.some(({ id }) => id === pokemon.id);
          return <li key={pokemon.id} data-unlocked={available} data-unit={pokemon.id}>
            <div className="dex-portrait"><Portrait sprite={pokemon.id} /></div>
            <div>
              <strong>N.º {pokemon.dex} · {pokemon.name}</strong>
              <TypeBadges types={pokemon.types} />
              <p>{available || !('unlock' in pokemon) ? pokemon.description : pokemon.unlock}</p>
              <ArtworkCredit sprite={pokemon.id} />
              {available && <FieldStats spec={catalog.defenders[pokemon.id]} />}
              {available && <EvolutionGuide pokemon={pokemon} items={evolutionItems} />}
            </div>
            {active ? <span className="dex-active">En equipo</span> : null}
            {available && !active && pokemon.role === 'Atacante'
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
