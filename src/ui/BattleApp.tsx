import { useEffect, useRef, useState } from 'react';
import type { KeyboardEvent, PointerEvent } from 'react';
import catalog from '../../content/first-battle.json' with { type: 'json' };
import level from '../../content/levels/kanto-01.json' with { type: 'json' };
import { createFirstBattle } from '../game/core/first-battle.ts';
import { TICKS_PER_SECOND } from '../game/core/types.ts';
import type { Action, BattleEvent, BattleResult, BattleSnapshot, Command, RejectReason } from '../game/core/types.ts';
import { openResultStore } from '../persistence/result-store.ts';

const roles = [
  { id: 'generator', name: 'Generador', icon: 'ϟ' },
  { id: 'attacker', name: 'Atacante', icon: '◈' },
  { id: 'tank', name: 'Tanque', icon: '⬒' },
] as const;
type Role = typeof roles[number]['id'];
const rejection: Record<RejectReason, string> = {
  'invalid-order': 'Acción vencida.',
  'invalid-cell': 'Elegí una casilla del tablero.',
  occupied: 'Esa casilla ya está ocupada.',
  blocked: 'Ese terreno está bloqueado.',
  'unknown-archetype': 'Ese defensor no está disponible.',
  'insufficient-energy': 'Falta energía.',
  cooldown: 'El defensor todavía está en recarga.',
  'missing-unit': 'La unidad ya no está en la casilla.',
  'no-evolution': 'Esa unidad no puede evolucionar.',
  'too-early': 'La unidad todavía no puede evolucionar.',
};

function message(events: readonly BattleEvent[]): string | undefined {
  for (const event of [...events].reverse()) {
    if (event.type === 'rejected') return rejection[event.reason];
    if (event.type === 'wave') return `Oleada ${event.index}. Amenazas por carril ${event.lanes.map((lane) => lane + 1).join(', ')}.`;
    if (event.type === 'gate') return `Compuerta del carril ${event.lane + 1} agotada.`;
    if (event.type === 'evolved') return 'Evolución completada.';
    if (event.type === 'removed') return 'Casilla liberada.';
  }
}

const orientation = '(orientation: portrait)';

export function BattleApp() {
  const canvas = useRef<HTMLDivElement>(null);
  const battle = useRef<ReturnType<typeof createFirstBattle> | null>(null);
  const live = useRef<BattleSnapshot | null>(null);
  const commands = useRef<Command[]>([]);
  const seq = useRef(0);
  const savePending = useRef(false);
  const drag = useRef<{ role: Role; x: number; y: number } | null>(null);

  const [state, setState] = useState<BattleSnapshot | null>(null);
  const [paused, setPaused] = useState(false);
  const [portrait, setPortrait] = useState(() => matchMedia(orientation).matches);
  const [selection, setSelection] = useState<Role | null>(null);
  const [unitId, setUnitId] = useState<number | null>(null);
  const [removal, setRemoval] = useState(false);
  const [notice, setNotice] = useState('Elegí un defensor y tocá una casilla.');
  const [saveState, setSaveState] = useState<'saving' | 'saved' | 'error' | null>(null);
  const [last, setLast] = useState<BattleResult | null>(null);
  const [coins, setCoins] = useState(0);
  const [focus, setFocus] = useState(0);
  const [sceneStatus, setSceneStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [sceneRetry, setSceneRetry] = useState(0);
  const hasBattle = state !== null;

  useEffect(() => {
    const media = matchMedia(orientation);
    const resize = () => setPortrait(media.matches);
    const visibility = () => { if (document.hidden) setPaused(true); };
    media.addEventListener('change', resize);
    document.addEventListener('visibilitychange', visibility);
    void openResultStore().then(async (store) => {
      try {
        const latest = await store.latest();
        setLast(latest?.receipt.result ?? null);
        setCoins(latest?.coins ?? 0);
      } finally {
        store.close();
      }
    }).catch(() => setNotice('El navegador no pudo abrir el guardado.'));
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
      const game = mountBattleView(parent, () => live.current, () => {
        if (active) setSceneStatus('ready');
      });
      dispose = () => game.destroy(true);
    }).catch(() => { if (active) setSceneStatus('error'); });
    return () => { active = false; dispose?.(); };
  }, [hasBattle, sceneRetry]);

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
        const snapshot = battle.current.snapshot();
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
  }, [paused, portrait, sceneStatus]);

  function start() {
    if (savePending.current || portrait) return;
    const seed = crypto.getRandomValues(new Uint32Array(1))[0] ?? 0;
    battle.current = createFirstBattle(crypto.randomUUID(), seed);
    live.current = battle.current.snapshot();
    commands.current = [];
    seq.current = 0;
    setState(live.current);
    setSelection(null);
    setUnitId(null);
    setRemoval(false);
    setSaveState(null);
    setPaused(false);
    setFocus(0);
    setNotice('Equipá una casilla antes de la primera incursión.');
    requestAnimationFrame(() => document.querySelector<HTMLButtonElement>('[data-role="attacker"]')?.focus());
  }

  const running = Boolean(state && !state.result && !paused && !portrait && sceneStatus === 'ready');
  const unit = state?.units.find(({ id }) => id === unitId);
  const evolution = unit?.archetypeId === 'attacker' && unit.stageId === 'attacker'
    ? catalog.defenders.attacker.evolution : null;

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

  return <main className="field-terminal">
    <header className="hud">
      <div className="title"><span>Kanto / Puesto 01</span><h1>Señal de auxilio</h1></div>
      <div className="stats">
        <span className="charge"><small>Energía</small><strong>{state?.energy ?? level.initialEnergy}</strong></span>
        <span><small>Oleada</small><strong>{state?.wave ?? 0} / {level.waves.length}</strong>
          <progress aria-label="Avance de oleadas" value={state?.wave ?? 0} max={level.waves.length} /></span>
        {state && !state.result && <button type="button" onClick={() => setPaused((value) => !value)}>{paused ? 'Continuar' : 'Pausa'}</button>}
      </div>
    </header>

    <div className="field" inert={!running}>
      <div ref={canvas} className="scene" aria-hidden="true" />
      <div className="gates" aria-label="Compuertas">
        {Array.from({ length: level.lanes }, (_, lane) => <span key={lane}
          className={state?.gates[lane] === false ? 'spent' : ''}
          aria-label={`Compuerta ${lane + 1} ${state?.gates[lane] === false ? 'agotada' : 'cargada'}`}>
          {state?.gates[lane] === false ? '×' : '◆'}
        </span>)}
      </div>
      <div className="cells" aria-label="Casillas del tablero">
        {Array.from({ length: level.lanes * level.columns }, (_, index) => {
          const lane = Math.floor(index / level.columns);
          const col = index % level.columns;
          const occupant = state?.units.find((candidate) => candidate.lane === lane && candidate.col === col);
          return <button key={index} type="button" data-lane={lane} data-column={col}
            aria-label={`Carril ${lane + 1}, casilla ${col + 1}${occupant ? ' ocupada' : ''}`}
            aria-pressed={Boolean(occupant && occupant.id === unitId)}
            tabIndex={index === focus ? 0 : -1}
            onClick={() => cell(lane, col)} onKeyDown={(event) => arrows(event, lane, col)} />;
        })}
      </div>
    </div>

    {!state && <section className="intro">
      <p className="brand">Poke Vs Rocket</p>
      <h2>Defendé el puesto</h2>
      <p>Desplegá un equipo y contené tres oleadas. Cada carril tiene una compuerta de pulso de un solo uso.</p>
      <button type="button" disabled={portrait} onClick={start}>Jugar como invitado</button>
      {portrait && <p role="status">Girá el dispositivo para empezar.</p>}
      {last && <p>Último intento · {last.outcome === 'victory' ? 'Victoria' : 'Derrota'} · {coins} monedas</p>}
    </section>}

    {state && !state.result && <footer className="controls">
      <div className="roles" aria-label="Defensores">
        {roles.map((role) => {
          const remaining = Math.max(0, (state.cooldowns[role.id] ?? 0) - state.tick);
          return <button key={role.id} type="button" data-role={role.id}
            aria-pressed={selection === role.id} disabled={!running}
            onClick={() => { setSelection(role.id); setUnitId(null); setRemoval(false); }}
            onPointerDown={(event) => {
              if (event.button !== 0) return;
              drag.current = { role: role.id, x: event.clientX, y: event.clientY };
              event.currentTarget.setPointerCapture(event.pointerId);
            }}
            onPointerCancel={() => { drag.current = null; }}
            onPointerUp={release}>
            <b aria-hidden="true">{role.icon}</b>
            <span>{role.name}<small>{remaining ? `${Math.ceil(remaining / TICKS_PER_SECOND)} s` : `${catalog.defenders[role.id].cost} energía`}</small></span>
          </button>;
        })}
      </div>
      {unit && running && <div className="unit-actions">
        {evolution && <button type="button" onClick={() => queue({ type: 'evolve', unitId: unit.id, routeId: evolution.id })}>
          Evolucionar · {evolution.cost}
        </button>}
        <button type="button" onClick={() => setRemoval(!removal)}>{removal ? 'Cancelar' : 'Retirar'}</button>
        {removal && <button type="button" onClick={() => { queue({ type: 'remove', unitId: unit.id }); setUnitId(null); setRemoval(false); }}>Confirmar retirada</button>}
      </div>}
      <p role="status">{portrait ? 'Girá el dispositivo para continuar.'
        : paused ? 'Partida en pausa.'
        : sceneStatus === 'loading' ? 'Cargando campo de batalla…'
        : sceneStatus === 'error' ? 'No se pudo cargar el campo de batalla.' : notice}</p>
      {sceneStatus === 'error' && <button type="button" onClick={() => {
        setSceneStatus('loading');
        setSceneRetry((value) => value + 1);
      }}>Reintentar carga</button>}
    </footer>}

    {state?.result && <section className="intro result">
      <h2>{state.result.outcome === 'victory' ? 'Puesto asegurado' : 'Puesto perdido'}</h2>
      {saveState === 'saving' && <p role="status">Guardando resultado…</p>}
      {saveState === 'saved' && <p role="status">Resultado guardado · {coins} monedas</p>}
      {saveState === 'error' && <><p role="alert">El resultado sigue disponible. Reintentá el guardado.</p>
        <button type="button" onClick={() => { if (state.result) void save(state.result); }}>Reintentar guardado</button></>}
      <button type="button" disabled={portrait || saveState !== 'saved'} onClick={start}>Volver a jugar</button>
    </section>}
  </main>;
}
