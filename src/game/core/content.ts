import type { Catalog, DefenderStage, Level, Rate, Strike } from './types.ts';

export function lookup<T>(entries: Readonly<Record<string, T>>, id: string): T | undefined {
  return Object.hasOwn(entries, id) ? entries[id] : undefined;
}

function integer(value: number, label: string, min = 1, max = 1_000_000_000): void {
  if (!Number.isSafeInteger(value) || value < min || value > max) {
    throw new RangeError(`Invalid ${label}: ${value}`);
  }
}

function validateRate(rate: Rate, label: string): void {
  integer(rate.amount, `${label} amount`);
  integer(rate.every, `${label} interval`);
}

function validateStrike(strike: Strike, label: string): void {
  integer(strike.damage, `${label} damage`);
  integer(strike.every, `${label} interval`);
}

function validateStage(stage: DefenderStage, id: string): void {
  integer(stage.hp, `${id} HP`, 1, 1_000_000);
  if (stage.attack) {
    validateStrike(stage.attack, id);
    integer(stage.attack.range, `${id} range`);
  }
  if (stage.income) validateRate(stage.income, id);
}

export function validateLevel(level: Level, catalog: Catalog): void {
  integer(level.version, 'content version');
  integer(level.lanes, 'lane count', 1, 12);
  integer(level.columns, 'column count', 1, 24);
  integer(level.initialEnergy, 'initial energy', 0);
  integer(level.rewardCoins, 'victory coins', 0);
  validateRate(level.passiveEnergy, 'passive energy');

  for (const cell of level.blockedCells ?? []) {
    integer(cell.lane, 'blocked lane', 0, level.lanes - 1);
    integer(cell.col, 'blocked column', 0, level.columns - 1);
  }

  for (const [id, spec] of Object.entries(catalog.defenders)) {
    validateStage(spec, id);
    integer(spec.cost, `${id} cost`);
    integer(spec.cooldown, `${id} cooldown`);
    if (spec.evolution) {
      integer(spec.evolution.cost, `${id} evolution cost`);
      integer(spec.evolution.minAge, `${id} evolution wait`);
      if (spec.evolution.id === id || !lookup(catalog.evolutions, spec.evolution.id)) {
        throw new Error(`Invalid evolution for ${id}`);
      }
    }
  }
  for (const [id, spec] of Object.entries(catalog.evolutions)) validateStage(spec, id);
  for (const [id, spec] of Object.entries(catalog.enemies)) {
    integer(spec.hp, `${id} HP`);
    integer(spec.speed, `${id} speed`);
    validateStrike(spec.attack, id);
  }

  if (!level.id || !level.waves.length) throw new Error('A level needs an ID and waves');

  let lastSpawn = 0;
  for (const wave of level.waves) {
    integer(wave.announceAt, 'wave announcement', lastSpawn + 1);
    if (!wave.spawns.length) throw new Error('A wave needs spawns');
    lastSpawn = wave.announceAt;
    for (const spawn of wave.spawns) {
      integer(spawn.at, 'spawn tick', lastSpawn);
      integer(spawn.lane, 'spawn lane', 0, level.lanes - 1);
      if (!lookup(catalog.enemies, spawn.enemy)) throw new Error(`Unknown enemy ${spawn.enemy}`);
      lastSpawn = spawn.at;
    }
  }
}
