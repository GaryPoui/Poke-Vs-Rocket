import { useEffect, useRef, useState } from 'react';
import type { KeyboardEvent, PointerEvent, ReactNode } from 'react';
import catalog from '../../content/first-battle.json' with { type: 'json' };
import { createMissionBattle } from '../game/core/first-battle.ts';
import { lookup } from '../game/core/content.ts';
import { canUseEvolution, defenderStage, evolutionWait } from '../game/core/evolution.ts';
import { canPlay, missions } from '../game/core/missions.ts';
import type { Mission } from '../game/core/missions.ts';
import { activeSquad, evolvedSpecies, roster } from '../game/core/kanto-roster.ts';
import type { FieldRole, Striker } from '../game/core/kanto-roster.ts';
import { fieldBattery, thunderStone } from '../game/core/oak-shop.ts';
import { duplicateCoins, kantoPrizes } from '../game/core/field-rewards.ts';
import type { RewardsSummary } from '../game/core/field-rewards.ts';
import { CELL_WIDTH, TICKS_PER_SECOND } from '../game/core/types.ts';
import type { Action, BattleEvent, BattleResult, BattleSnapshot, Command, RejectReason, Unit } from '../game/core/types.ts';
import { collectFeedback } from '../game/rendering/field-feedback.ts';
import type { Feedback } from '../game/rendering/field-feedback.ts';
import { openResultStore } from '../persistence/result-store.ts';
import { FieldBriefing, Portrait } from './FieldBriefing.tsx';
import { useBattleAudio } from './useBattleAudio.ts';

const rejection: Record<RejectReason, string> = {
  'invalid-order': 'Acción vencida.',
  'invalid-cell': 'Elegí una casilla del tablero.',
  occupied: 'Esa casilla ya está ocupada.',
  blocked: 'Ese terreno está bloqueado.',
  'unknown-archetype': 'Ese defensor no está disponible.',
  'insufficient-energy': 'Falta energía.',
  cooldown: 'El defensor todavía está en recarga.',
  'deployment-limit': 'Ya alcanzaste el límite de este defensor en el tablero.',
  'missing-unit': 'La unidad ya no está en la casilla.',
  'no-evolution': 'Esa unidad no puede evolucionar.',
  'missing-evolution-item': 'Falta el objeto para esta evolución.',
  'too-early': 'La unidad todavía no puede evolucionar.',
  'no-supply': 'La reserva ya se usó en este intento.',
};
const resultNames = {
  outpost: ['Puesto asegurado', 'Puesto perdido'],
  bridge: ['Puente asegurado', 'Puente perdido'],
  nursery: ['Vivero asegurado', 'Vivero perdido'],
  relay: ['Repetidor recuperado', 'Repetidor perdido'],
} as const;

function message(events: readonly BattleEvent[]): string | undefined {
  for (const event of [...events].reverse()) {
    if (event.type === 'rejected') return rejection[event.reason];
    if (event.type === 'wave') return `Oleada ${event.index}. Amenazas por carril ${event.lanes.map((lane) => lane + 1).join(', ')}.`;
    if (event.type === 'gate') return `Compuerta del carril ${event.lane + 1} agotada.`;
    if (event.type === 'evolved') return 'Evolución completada.';
    if (event.type === 'sleep') return 'Butterfree durmió al atacante.';
    if (event.type === 'removed') return 'Casilla liberada.';
    if (event.type === 'supply') return `Reserva usada. +${event.energy} de energía.`;
    if (event.type === 'patrol') return `El jefe se dirige al carril ${event.lane + 1}.`;
    if (event.type === 'encounter') return `Operativo poco frecuente en el carril ${event.lane + 1}.`;
    if (event.type === 'encounter-defeated') return 'Operativo detenido. Ganaste 1 ficha.';
    if (event.type === 'encounter-escaped') return 'El operativo escapó. La defensa continúa.';
  }
}

const orientation = '(orientation: portrait)';
const rangeFormat = new Intl.NumberFormat('es-AR', { maximumFractionDigits: 1 });

function speciesName(unit: Unit) {
  return lookup(evolvedSpecies, unit.stageId) ?? lookup(roster, unit.archetypeId)?.name;
}

export function BattleApp() {
  const screen = useRef<HTMLDivElement>(null);
  const [fullScreen, setFullScreen] = useState(false);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    const update = () => setFullScreen(Boolean(screen.current && document.fullscreenElement === screen.current));
    document.addEventListener('fullscreenchange', update);
    return () => document.removeEventListener('fullscreenchange', update);
  }, []);

  async function toggleFullscreen() {
    const element = screen.current;
    if (!element) return;
    if (document.fullscreenElement === element) await document.exitFullscreen().catch(() => undefined);
    else if (expanded) setExpanded(false);
    else if (document.fullscreenEnabled && element.requestFullscreen) {
      try {
        await element.requestFullscreen();
      } catch {
        setExpanded(true);
      }
    } else setExpanded(true);
  }

  const label = fullScreen ? 'Salir de pantalla completa' : expanded ? 'Salir de vista ampliada' : 'Pantalla completa';
  const control = <button className="fullscreen-toggle" type="button" aria-label={label} title={label}
    aria-pressed={fullScreen || expanded} onClick={() => void toggleFullscreen()}>
    <span aria-hidden="true">{fullScreen || expanded ? '×' : '⛶'}</span>
  </button>;

  return <div ref={screen} className="game-screen" data-expanded={expanded} onKeyDown={(event) => {
    if (expanded && event.key === 'Escape' && !event.currentTarget.querySelector('dialog[open]')) setExpanded(false);
  }}><BattleContent fullscreenControl={control} /></div>;
}

function BattleContent({ fullscreenControl }: { fullscreenControl: ReactNode }) {
  const { audio, sound, soundAvailable, toggleSound, unlock } = useBattleAudio();
  const canvas = useRef<HTMLDivElement>(null);
  const battle = useRef<ReturnType<typeof createMissionBattle> | null>(null);
  const live = useRef<BattleSnapshot | null>(null);
  const feedback = useRef<Feedback[]>([]);
  const commands = useRef<Command[]>([]);
  const seq = useRef(0);
  const savePending = useRef(false);
  const gearPending = useRef(false);
  const exitDialog = useRef<HTMLDialogElement>(null);
  const batteryUsed = useRef(false);
  const purchaseId = useRef<string | null>(null);
  const drawRequest = useRef<{ id: string; roll: number } | null>(null);
  const drag = useRef<{ role: FieldRole; x: number; y: number } | null>(null);

  const [state, setState] = useState<BattleSnapshot | null>(null);
  const [mission, setMission] = useState<Mission>(missions[0]);
  const [wins, setWins] = useState<readonly string[]>([]);
  const [striker, setStriker] = useState<Striker>('attacker');
  const [paused, setPaused] = useState(false);
  const [portrait, setPortrait] = useState(() => matchMedia(orientation).matches);
  const [selection, setSelection] = useState<FieldRole | null>(null);
  const [unitId, setUnitId] = useState<number | null>(null);
  const [removal, setRemoval] = useState(false);
  const [notice, setNotice] = useState('Elegí un defensor y tocá una casilla.');
  const [saveState, setSaveState] = useState<'saving' | 'saved' | 'error' | null>(null);
  const [last, setLast] = useState<BattleResult | null>(null);
  const [coins, setCoins] = useState(0);
  const [fieldBatteries, setFieldBatteries] = useState(0);
  const [buying, setBuying] = useState(false);
  const [shopNotice, setShopNotice] = useState('');
  const [rewards, setRewards] = useState<RewardsSummary>({ tokens: 0, misses: 0, eevee: false });
  const [drawing, setDrawing] = useState(false);
  const [rewardNotice, setRewardNotice] = useState('');
  const [equipping, setEquipping] = useState(false);
  const [equippedBattery, setEquippedBattery] = useState(false);
  const [startError, setStartError] = useState('');
  const [focus, setFocus] = useState(0);
  const [sceneStatus, setSceneStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [sceneRetry, setSceneRetry] = useState(0);
  const hasBattle = state !== null;
  const { level } = mission;
  const squad = activeSquad(wins, striker, rewards.eevee);

  async function refreshProfile() {
    const store = await openResultStore();
    try {
      const latest = await store.profile();
      setLast(latest.receipt?.result ?? null);
      setCoins(latest.coins);
      setFieldBatteries(latest.fieldBatteries);
      setRewards(latest.rewards);
      setWins(latest.wonLevels);
    } finally {
      store.close();
    }
  }

  useEffect(() => {
    const media = matchMedia(orientation);
    const resize = () => setPortrait(media.matches);
    const visibility = () => { if (document.hidden) setPaused(true); };
    media.addEventListener('change', resize);
    document.addEventListener('visibilitychange', visibility);
    void refreshProfile().catch(() => setNotice('El navegador no pudo abrir el guardado.'));
    return () => {
      media.removeEventListener('change', resize);
      document.removeEventListener('visibilitychange', visibility);
    };
  }, []);

  useEffect(() => {
    const parent = canvas.current;
    if (!parent || !hasBattle) return;
    let active = true;
    let dispose: (() => void) | undefined;
    void import('../game/rendering/battle-view.ts').then(({ mountBattleView }) => {
      if (!active) return;
      dispose = mountBattleView(parent, mission, () => live.current, () => feedback.current, () => {
        if (active) setSceneStatus('ready');
      });
    }).catch(() => { if (active) setSceneStatus('error'); });
    return () => { active = false; dispose?.(); };
  }, [hasBattle, mission, sceneRetry]);

  async function save(result: BattleResult) {
    if (savePending.current) return;
    savePending.current = true;
    setSaveState('saving');
    try {
      const store = await openResultStore();
      try {
        const status = await store.save(result);
        setLast(status.receipt.result);
        setCoins(status.coins);
        setFieldBatteries(status.fieldBatteries);
        setRewards(status.rewards);
        setWins(status.wonLevels);
        setSaveState('saved');
      } finally {
        store.close();
      }
    } catch {
      setSaveState('error');
    } finally {
      savePending.current = false;
    }
  }

  useEffect(() => {
    audio.current?.setAudible(sound && hasBattle && !paused && !portrait);
  }, [audio, sound, hasBattle, paused, portrait]);

  useEffect(() => {
    if (paused || portrait || sceneStatus !== 'ready') return;
    let animation = 0;
    let previous = performance.now();
    let elapsed = 0;
    const tickLength = 1000 / TICKS_PER_SECOND;
    function frame(now: number) {
      elapsed += Math.min(200, Math.max(0, now - previous));
      previous = now;
      while (elapsed >= tickLength && battle.current && !live.current?.result && !document.hidden) {
        elapsed -= tickLength;
        const events = battle.current.step(commands.current.splice(0));
        if (sound) audio.current?.play(events);
        const snapshot = battle.current.snapshot();
        feedback.current = feedback.current
          .filter((effect) => snapshot.tick - effect.tick < 15)
          .concat(collectFeedback(events, snapshot, live.current, level));
        live.current = snapshot;
        setState(snapshot);
        const update = message(events);
        if (update) setNotice(update);
        if (snapshot.result) void save(snapshot.result);
      }
      if (elapsed >= tickLength) elapsed %= tickLength;
      animation = requestAnimationFrame(frame);
    }
    animation = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(animation);
  }, [audio, level, paused, portrait, sceneStatus, sound]);

  async function buyBattery() {
    if (gearPending.current) return;
    gearPending.current = true;
    setBuying(true);
    purchaseId.current ??= crypto.randomUUID();
    try {
      const store = await openResultStore();
      try {
        const status = await store.battery('purchase', purchaseId.current);
        setCoins(status.summary.coins);
        setFieldBatteries(status.summary.fieldBatteries);
        setShopNotice(status.outcome === 'completed' ? 'Batería comprada.' : 'No alcanzan las monedas.');
        purchaseId.current = null;
      } finally {
        store.close();
      }
    } catch {
      setShopNotice('No se pudo confirmar la compra. Podés reintentar.');
    } finally {
      gearPending.current = false;
      setBuying(false);
    }
  }

  async function drawPrize() {
    if (gearPending.current) return;
    gearPending.current = true;
    setDrawing(true);
    drawRequest.current ??= {
      id: crypto.randomUUID(),
      roll: Math.floor((crypto.getRandomValues(new Uint32Array(1))[0] ?? 0) * 10_000 / 0x1_0000_0000),
    };
    try {
      const store = await openResultStore();
      try {
        const { id, roll } = drawRequest.current;
        const status = await store.draw(id, roll);
        setCoins(status.inventory.coins);
        setFieldBatteries(status.inventory.fieldBatteries);
        setRewards(status.rewards);
        setRewardNotice(status.outcome === 'no-tokens' ? 'Te quedaste sin fichas.'
          : status.duplicate ? `Eevee duplicado · ${duplicateCoins} monedas`
          : `Premio: ${kantoPrizes.find(({ prize }) => prize === status.prize)?.label}`);
        drawRequest.current = null;
      } finally {
        store.close();
      }
    } catch {
      setRewardNotice('No se pudo confirmar el sorteo. Podés reintentar.');
    } finally {
      gearPending.current = false;
      setDrawing(false);
    }
  }

  async function start() {
    if (savePending.current || gearPending.current || portrait || !canPlay(mission, wins)) return;
    if (sound) unlock();
    setStartError('');
    const seed = crypto.getRandomValues(new Uint32Array(1))[0] ?? 0;
    const attemptId = crypto.randomUUID();
    const useBattery = !state && equippedBattery && !level.supplyEnergy;
    const attemptLevel = useBattery ? { ...level, supplyEnergy: fieldBattery.energy } : level;
    const next = createMissionBattle(attemptLevel, attemptId, seed, wins, striker, rewards.eevee);
    if (useBattery) {
      gearPending.current = true;
      setEquipping(true);
      try {
        const store = await openResultStore();
        try {
          const status = await store.battery('equip', attemptId);
          setCoins(status.summary.coins);
          setFieldBatteries(status.summary.fieldBatteries);
          if (status.outcome !== 'completed') {
            setEquippedBattery(false);
            setStartError('Ya no hay baterías en el inventario.');
            return;
          }
        } finally {
          store.close();
        }
      } catch {
        setStartError('No se pudo equipar la batería. Reintentá para empezar.');
        return;
      } finally {
        gearPending.current = false;
        setEquipping(false);
      }
    }
    setEquippedBattery(false);
    batteryUsed.current = useBattery;
    battle.current = next;
    live.current = battle.current.snapshot();
    feedback.current = [];
    commands.current = [];
    seq.current = 0;
    setState(live.current);
    setSelection(null);
    setUnitId(null);
    setRemoval(false);
    setSaveState(null);
    setPaused(false);
    setFocus(0);
    setNotice(mission.hint);
    requestAnimationFrame(() => document.querySelector<HTMLButtonElement>('[data-striker="true"]')?.focus());
  }

  function returnToCampaign(advance: boolean) {
    battle.current = null;
    live.current = null;
    commands.current = [];
    drag.current = null;
    setState(null);
    setSceneStatus('loading');
    const next = advance && missions.find((candidate) => candidate.order > mission.order && canPlay(candidate, wins));
    if (next) setMission(next);
    requestAnimationFrame(() => document.getElementById('mission-title')?.focus());
  }

  const running = Boolean(state && !state.result && !paused && !portrait && sceneStatus === 'ready');
  const unit = state?.units.find(({ id }) => id === unitId);
  const selectedStage = unit && defenderStage(catalog, unit);
  const evolution = selectedStage?.evolution;
  const canEvolve = state && evolution && canUseEvolution(evolution, state.evolutionItems);
  const range = selectedStage?.attack?.range;
  const evolutionTarget = evolution && lookup(evolvedSpecies, evolution.id);
  const evolutionSeconds = unit && evolution && state ? Math.ceil(evolutionWait(unit, evolution, state.tick) / TICKS_PER_SECOND) : 0;
  const sleepSeconds = unit && selectedStage?.sleepOnHit && state
    ? Math.max(0, Math.ceil(((unit.nextSleep ?? 0) - state.tick) / TICKS_PER_SECOND))
    : null;
  const wave = state ? level.waves[state.wave] : undefined;
  const seconds = wave && state ? Math.ceil((wave.announceAt - state.tick) / TICKS_PER_SECOND) : null;
  const openGates = state?.gates.filter(Boolean).length ?? 0;

  function queue(action: Action) {
    if (!running || !live.current) return;
    commands.current.push({ ...action, seq: seq.current++, tick: live.current.tick + 1 });
  }

  function cell(lane: number, col: number, role = selection) {
    if (!running) return;
    setFocus(lane * level.columns + col);
    const occupant = live.current?.units.find((candidate) => candidate.lane === lane && candidate.col === col);
    setRemoval(false);
    if (occupant) {
      setUnitId(occupant.id);
      setSelection(null);
      const stage = defenderStage(catalog, occupant);
      if (stage) {
        const reach = stage.attack ? ` · Alcance ${rangeFormat.format(stage.attack.range / CELL_WIDTH)} casillas` : '';
        const income = stage.income ? ` · Genera ${stage.income.amount} cada ${rangeFormat.format(stage.income.every / TICKS_PER_SECOND)} s` : '';
        setNotice(`${speciesName(occupant) ?? 'Defensor'} · ${occupant.hp}/${stage.hp} PS${reach}${income}`);
      }
    } else if (role) {
      queue({ type: 'deploy', lane, col, archetypeId: role });
    } else {
      setNotice('Elegí un defensor primero.');
    }
  }

  function arrows(event: KeyboardEvent<HTMLButtonElement>, lane: number, col: number) {
    const delta: Record<string, [number, number]> = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] };
    const direction = delta[event.key];
    if (!direction) return;
    event.preventDefault();
    const row = Math.max(0, Math.min(level.lanes - 1, lane + direction[0]));
    const column = Math.max(0, Math.min(level.columns - 1, col + direction[1]));
    setFocus(row * level.columns + column);
    document.querySelector<HTMLButtonElement>(`[data-lane="${row}"][data-column="${column}"]`)?.focus();
  }

  function release(event: PointerEvent<HTMLButtonElement>) {
    const target = drag.current;
    drag.current = null;
    if (!target || Math.hypot(target.x - event.clientX, target.y - event.clientY) < 8) return;
    const targetCell = document.elementFromPoint(event.clientX, event.clientY)?.closest<HTMLButtonElement>('[data-lane][data-column]');
    if (targetCell) {
      cell(Number(targetCell.dataset.lane), Number(targetCell.dataset.column), target.role);
    }
  }

  if (!state) return <FieldBriefing portrait={portrait} start={() => void start()} last={last}
    fullscreenControl={fullscreenControl}
    shop={{ coins, fieldBatteries, buying, notice: shopNotice, onPurchase: () => void buyBattery() }}
    rewards={{ ...rewards, drawing, notice: rewardNotice, onDraw: () => void drawPrize() }}
    equipping={equipping} equippedBattery={equippedBattery} onEquip={setEquippedBattery} startError={startError}
    onRestore={refreshProfile}
    sound={sound} onSound={soundAvailable ? toggleSound : undefined}
    mission={mission} wins={wins} squad={squad}
    onStriker={(value) => { if (!gearPending.current) setStriker(value); }}
    select={(value) => { if (!gearPending.current) setMission(value); }} />;

  const boss = state.enemies.find((enemy) => enemy.movesAt !== undefined);
  const bossName = boss?.archetypeId === 'command-rig' ? 'Comando Rocket' : 'Armazón Rocket';
  const finalWon = mission.order === missions.at(-1)?.order && state.result?.outcome === 'victory';
  const warningLane = boss?.movesAt !== undefined && boss.movesAt - state.tick <= 35 ? boss.nextLane : undefined;
  const blockedLabel = mission.theme === 'bridge' ? 'agua' : mission.theme === 'nursery' ? 'bancal' : 'bloqueada';
  const produced = feedback.current.reduce((total, effect) => effect.type === 'income' ? total + effect.energy : total, 0);
  return <main className="field-terminal" data-terrain={mission.theme}>
    <div className="mission-desk">
    <header className="hud">
      <div className="title"><span>KANTO · MISIÓN {mission.order}</span><h1>{level.title}</h1></div>
      <div className="stats">
        <span className="charge"><small>Energía</small><strong><i aria-hidden="true">ϟ</i> {state.energy}</strong>
          {produced > 0 && <b className="income" aria-hidden="true">+{produced}</b>}
        </span>
        {boss ? <span className="boss-state" aria-label={`Estado del ${bossName}`}>
          <small>{bossName} · {boss.hp} PS</small>
          <b>{boss.shielded ? 'Blindado' : 'Expuesto'}</b>
        </span> : <span className="gate-count"><small>Compuertas</small><strong>{openGates}/{level.lanes}</strong></span>}
        <span className="round"><small>Oleada {state.wave}/{level.waves.length}</small>
          <progress aria-label="Avance de oleadas" value={state.wave} max={level.waves.length} />
          <span>{seconds !== null ? `Próxima en ${seconds} s` : 'Última defensa'}</span></span>
        {fullscreenControl}
        {!state.result && <button type="button" onClick={() => {
          if (paused && sound) unlock();
          setPaused(!paused);
        }}>{paused ? 'Continuar' : 'Pausa'}</button>}
      </div>
    </header>

    <div className="field" inert={!running}>
      <div ref={canvas} className="scene" aria-hidden="true" />
      <div className="gates" aria-label="Compuertas">
        {Array.from({ length: level.lanes }, (_, lane) => <span key={lane}
          className={state?.gates[lane] === false ? 'spent' : ''}
          aria-label={`Compuerta ${lane + 1} ${state?.gates[lane] === false ? 'agotada' : 'cargada'}`}>
          <b aria-hidden="true">{state.gates[lane] === false ? '×' : lane + 1}</b>
        </span>)}
      </div>
      <div className="approaches" aria-hidden="true">
        {state.gates.map((_, lane) => {
          const incoming = lane === warningLane || state.enemies.some((enemy) => enemy.lane === lane && enemy.escapesAt !== undefined)
            || level.waves.some(({ announceAt, spawns }) => announceAt <= state.tick
            && spawns.some((spawn) => spawn.lane === lane && spawn.at > state.tick && spawn.at <= state.tick + 60));
          return <span className={incoming ? 'incoming' : ''} key={lane}>{incoming ? '!' : '‹'}</span>;
        })}
      </div>
      <div className="cells" aria-label="Casillas del tablero">
        {running && unit && range !== undefined && <span aria-hidden="true" className="range-guide" style={{
          insetInlineStart: `${(unit.col + 0.5) / level.columns * 100}%`,
          top: `${(unit.lane + 0.5) / level.lanes * 100}%`,
          width: `${Math.min(range / CELL_WIDTH, level.columns - unit.col - 0.5) / level.columns * 100}%`,
        }} />}
        {Array.from({ length: level.lanes * level.columns }, (_, index) => {
          const lane = Math.floor(index / level.columns);
          const col = index % level.columns;
          const occupant = state?.units.find((candidate) => candidate.lane === lane && candidate.col === col);
          const species = occupant && speciesName(occupant);
          const blocked = level.blockedCells?.some((tile) => tile.lane === lane && tile.col === col);
          return <button key={index} type="button" data-lane={lane} data-column={col}
            aria-label={`Carril ${lane + 1}, casilla ${col + 1}${occupant ? ' ocupada' : blocked ? ` ${blockedLabel}` : ''}`}
            aria-pressed={Boolean(occupant && occupant.id === unitId)}
            title={species}
            data-available={Boolean(selection && !occupant && !blocked)}
            tabIndex={index === focus ? 0 : -1}
            onClick={() => cell(lane, col)} onKeyDown={(event) => arrows(event, lane, col)} />;
        })}
      </div>
    </div>

    {!state.result && <footer className="controls">
      {paused && <div className="pause-tools">
        {soundAvailable && <button className="sound-toggle" type="button" aria-pressed={sound} onClick={toggleSound}>Sonido</button>}
        <button type="button" onClick={() => exitDialog.current?.showModal()}>Salir de la misión</button>
      </div>}
      <div className="controls-line">
      <div className="roles" aria-label="Defensores">
        {squad.map((role) => {
          const remaining = Math.max(0, (state.cooldowns[role.id] ?? 0) - state.tick);
          const price = catalog.defenders[role.id].cost;
          return <button key={role.id} type="button" data-role={role.id}
            data-striker={role.role === 'Atacante'}
            data-cooling={remaining > 0}
            aria-label={`${role.name} · ${role.role} · ${remaining ? `${Math.ceil(remaining / TICKS_PER_SECOND)} segundos de recarga` : `${price} de energía`}`}
            aria-pressed={selection === role.id} disabled={!running}
            onClick={() => { setSelection(role.id); setUnitId(null); setRemoval(false); }}
            onPointerDown={(event) => {
              if (event.button !== 0) return;
              drag.current = { role: role.id, x: event.clientX, y: event.clientY };
              event.currentTarget.setPointerCapture(event.pointerId);
            }}
            onPointerCancel={() => { drag.current = null; }}
            onPointerUp={release}>
            <Portrait sprite={role.id} />
            <span><strong>{role.name}</strong><small>{role.role}</small></span>
            <em>{remaining ? `${Math.ceil(remaining / TICKS_PER_SECOND)}s` : `ϟ${price}`}</em>
          </button>;
        })}
      </div>
      {running && (unit || state.supplyEnergy > 0) && <div className="unit-actions">
        {state.supplyEnergy > 0 && !removal && <button className="resupply" type="button" onClick={() => queue({ type: 'supply' })}>
          Reserva +{state.supplyEnergy}
        </button>}
        {unit && evolution && evolutionTarget && canEvolve && !removal && <button className="evolve-action" type="button"
          onClick={() => queue({ type: 'evolve', unitId: unit.id, routeId: evolution.id })}>
          Evolucionar a {evolutionTarget} · {evolution.cost}
          {evolutionSeconds > 0 && <small>{evolutionSeconds} s de espera</small>}
        </button>}
        {evolution?.requiresItem === thunderStone.id && !canEvolve && !removal &&
          <small className="evolution-requirement">Requiere {thunderStone.name}</small>}
        {unit && <button type="button" onClick={() => setRemoval(!removal)}>{removal ? 'Cancelar' : 'Retirar'}</button>}
        {unit && removal && <button type="button" onClick={() => { queue({ type: 'remove', unitId: unit.id }); setUnitId(null); setRemoval(false); }}>Confirmar retirada</button>}
      </div>}
      </div>
      <div className="combat-status">
        <p role="status">{portrait ? 'Girá el dispositivo para continuar.'
          : paused ? 'Partida en pausa.'
          : sceneStatus === 'loading' ? 'Cargando campo de batalla…'
          : sceneStatus === 'error' ? 'No se pudo cargar el campo de batalla.' : notice}</p>
        {sleepSeconds !== null && <span className="sleep-cooldown" data-ready={sleepSeconds === 0}>
          {sleepSeconds === 0 ? 'Sueño listo' : `Sueño en ${sleepSeconds} s`}
        </span>}
      </div>
      {sceneStatus === 'error' && <button type="button" onClick={() => {
        setSceneStatus('loading');
        setSceneRetry((value) => value + 1);
      }}>Reintentar carga</button>}
    </footer>}

    {paused && !state.result && <dialog className="pokedex exit-dialog" ref={exitDialog} aria-labelledby="exit-title">
      <h2 id="exit-title">Salir de la misión</h2>
      <p>Perderás esta partida. Tu progreso anterior seguirá guardado.</p>
      {batteryUsed.current && <p>La batería equipada se consumió al iniciar.</p>}
      <div>
        <form method="dialog"><button type="submit" autoFocus>Cancelar</button></form>
        <button type="button" onClick={() => returnToCampaign(false)}>Confirmar salida</button>
      </div>
    </dialog>}

    {state.result && <section className={`result ${state.result.outcome}`}>
      <div className="result-panel">
      <span className="result-icon" aria-hidden="true">{state.result.outcome === 'victory' ? '◆' : '×'}</span>
      <h2>{finalWon ? 'Kanto recuperado' : Number(mission.order) <= 4
        ? resultNames[mission.theme][state.result.outcome === 'victory' ? 0 : 1]
        : state.result.outcome === 'victory' ? 'Misión cumplida' : 'Defensa superada'}</h2>
      <p>{finalWon ? 'Las quince misiones de Kanto quedaron bajo control. El Equipo Rocket perdió su última frecuencia.'
        : state.result.outcome === 'victory' ? 'Las rutas volvieron a quedar bajo control.' : 'El Equipo Rocket atravesó una compuerta agotada.'}</p>
      {finalWon && saveState === 'saved' && <p>La Pokédex habilitó a Zapdos para tu equipo de campo.</p>}
      {level.id === thunderStone.missionId && state.result.outcome === 'victory' && saveState === 'saved' &&
        <p>{thunderStone.name} disponible. Usala para evolucionar a Eevee en combate.</p>}
      {level.id === 'kanto-06' && state.result.outcome === 'victory' && saveState === 'saved' && <p>La Pokédex habilitó a Lapras para tu equipo de campo.</p>}
      {saveState === 'saving' && <p role="status">Guardando resultado…</p>}
      {saveState === 'saved' && <p role="status">Resultado guardado · {coins} monedas</p>}
      {saveState === 'error' && <><p role="alert">El resultado sigue disponible. Reintentá el guardado.</p>
        <button type="button" onClick={() => { if (state.result) void save(state.result); }}>Reintentar guardado</button></>}
      <button className="primary" type="button" disabled={portrait || saveState !== 'saved'} onClick={() => void start()}>Volver a jugar</button>
      <button type="button" disabled={saveState !== 'saved'} onClick={() => returnToCampaign(true)}>Volver a Kanto</button>
      </div>
    </section>}
    </div>
  </main>;
}
