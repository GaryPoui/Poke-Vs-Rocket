export const TICKS_PER_SECOND = 20;
export const CELL_WIDTH = 1000;

export interface Rate {
  amount: number;
  every: number;
}

export interface Strike {
  damage: number;
  every: number;
}

export interface RangedStrike extends Strike {
  range: number;
  chillTicks?: number;
}

export interface DefenderStage {
  hp: number;
  attack?: RangedStrike;
  income?: Rate;
  sleepOnHit?: { duration: number; cooldown: number };
  evolution?: EvolutionRoute;
}

export interface EvolutionRoute {
  id: string;
  cost: number;
  minAge: number;
  requiresItem?: string;
}

export interface DefenderArchetype extends DefenderStage {
  cost: number;
  cooldown: number;
  maxActive?: number;
}

export interface EnemyArchetype {
  hp: number;
  speed: number;
  attack: Strike;
  patrol?: { lanes: readonly number[]; every: number; shieldTicks: number };
}

export interface Catalog {
  defenders: Readonly<Record<string, DefenderArchetype>>;
  evolutions: Readonly<Record<string, DefenderStage>>;
  enemies: Readonly<Record<string, EnemyArchetype>>;
}

export interface Spawn {
  at: number;
  lane: number;
  enemy: string;
}

export interface Wave {
  announceAt: number;
  spawns: readonly Spawn[];
}

export interface Level {
  id: string;
  title: string;
  version: number;
  lanes: number;
  columns: number;
  initialEnergy: number;
  passiveEnergy: Rate;
  rewardCoins: number;
  firstWinTokens?: number;
  encounter?: Spawn & { chance: number; duration: number };
  supplyEnergy?: number;
  blockedCells?: readonly { lane: number; col: number }[];
  waves: readonly Wave[];
}

export interface Unit {
  id: number;
  archetypeId: string;
  stageId: string;
  lane: number;
  col: number;
  hp: number;
  joinedAt: number;
  evolvedAt?: number;
  nextStrike: number;
  nextIncome: number;
  nextSleep?: number;
}

export interface Enemy {
  id: number;
  archetypeId: string;
  lane: number;
  x: number;
  hp: number;
  chilledUntil?: number;
  asleepUntil?: number;
  patrolDelay?: number;
  nextStrike: number;
  deployedAt: number;
  escapesAt?: number;
  shielded?: boolean;
  nextLane?: number;
  movesAt?: number;
}

export type Action =
  | { type: 'deploy'; archetypeId: string; lane: number; col: number }
  | { type: 'remove'; unitId: number }
  | { type: 'supply' }
  | { type: 'evolve'; unitId: number; routeId: string };

export type Command = Action & { tick: number; seq: number };

export type RejectReason =
  | 'invalid-order' | 'invalid-cell' | 'occupied' | 'blocked'
  | 'unknown-archetype' | 'insufficient-energy' | 'cooldown' | 'deployment-limit'
  | 'missing-unit' | 'no-evolution' | 'missing-evolution-item' | 'too-early' | 'no-supply';

export interface BattleResult {
  attemptId: string;
  levelId: string;
  contentVersion: number;
  outcome: 'victory' | 'defeat';
  tick: number;
  firstWinCoins: number;
  firstWinTokens?: number;
  encounterTokens?: number;
}

export type BattleEvent = { id: string } & (
  | { type: 'rejected'; seq: number; reason: RejectReason }
  | { type: 'deployed' | 'removed' | 'evolved'; unitId: number }
  | { type: 'wave'; index: number; lanes: readonly number[] }
  | { type: 'supply'; energy: number }
  | { type: 'income'; unitId: number; energy: number }
  | { type: 'sleep'; enemyId: number }
  | { type: 'patrol'; lane: number }
  | { type: 'encounter'; lane: number; enemy: string }
  | { type: 'encounter-defeated' | 'encounter-escaped' }
  | { type: 'hit'; sourceId: number; targetId: number; damage: number }
  | { type: 'gate'; lane: number; blocked: number }
  | { type: 'ended'; result: BattleResult }
);

export interface BattleSnapshot {
  levelId: string;
  attemptId: string;
  seed: number;
  tick: number;
  energy: number;
  supplyEnergy: number;
  evolutionItems: readonly string[];
  wave: number;
  waveCount: number;
  gates: boolean[];
  units: Unit[];
  enemies: Enemy[];
  cooldowns: Record<string, number>;
  result: BattleResult | null;
}
