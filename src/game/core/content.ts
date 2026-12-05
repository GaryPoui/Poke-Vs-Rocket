import type { Catalog, DefenderStage, Level, Rate, Strike } from './types.ts';
import { thunderStone } from './oak-shop.ts';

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
    if (stage.attack.chillTicks !== undefined) integer(stage.attack.chillTicks, `${id} chill duration`);
  }
  if (stage.income) validateRate(stage.income, id);
  if (stage.sleepOnHit) {
    integer(stage.sleepOnHit.duration, `${id} sleep duration`);
    integer(stage.sleepOnHit.cooldown, `${id} sleep cooldown`, stage.sleepOnHit.duration + 1);
  }
}

function validateEvolution(id: string, stage: DefenderStage, stages: Catalog['evolutions']): void {
  const seen = new Set([id]);
  for (let route = stage.evolution; route;) {
    integer(route.cost, `${id} evolution cost`);
    integer(route.minAge, `${id} evolution wait`);
    if (route.requiresItem !== undefined && route.requiresItem !== thunderStone.id) {
      throw new Error(`Unknown evolution item for ${id}: ${route.requiresItem}`);
    }
    const target = lookup(stages, route.id);
    if (!target || seen.has(route.id)) throw new Error(`Invalid evolution for ${id}`);
    seen.add(route.id);
    route = target.evolution;
  }
}

export function validateLevel(level: Level, catalog: Catalog): void {
  integer(level.version, 'content version');
  integer(level.lanes, 'lane count', 1, 12);
  integer(level.columns, 'column count', 1, 24);
  integer(level.initialEnergy, 'initial energy', 0);
  integer(level.rewardCoins, 'victory coins', 0);
  integer(level.firstWinTokens ?? 0, 'first win tokens', 0, 1);
  integer(level.supplyEnergy ?? 0, 'supply energy', 0);
  validateRate(level.passiveEnergy, 'passive energy');

  for (const cell of level.blockedCells ?? []) {
    integer(cell.lane, 'blocked lane', 0, level.lanes - 1);
    integer(cell.col, 'blocked column', 0, level.columns - 1);
  }

  for (const [id, spec] of Object.entries(catalog.defenders)) {
    validateStage(spec, id);
    integer(spec.cost, `${id} cost`);
    integer(spec.cooldown, `${id} cooldown`);
    if (spec.maxActive !== undefined) integer(spec.maxActive, `${id} maximum active units`, 1);
    validateEvolution(id, spec, catalog.evolutions);
  }
  for (const [id, spec] of Object.entries(catalog.evolutions)) {
    validateStage(spec, id);
    validateEvolution(id, spec, catalog.evolutions);
  }
  for (const [id, spec] of Object.entries(catalog.enemies)) {
    integer(spec.hp, `${id} HP`);
    integer(spec.speed, `${id} speed`);
    validateStrike(spec.attack, id);
    if (spec.patrol) {
      integer(spec.patrol.every, `${id} patrol interval`, 40);
      integer(spec.patrol.shieldTicks, `${id} shield duration`, 1, spec.patrol.every - 1);
      if (new Set(spec.patrol.lanes).size < 2) throw new Error(`Patrol needs distinct lanes for ${id}`);
    }
  }

  if (!level.id || !level.waves.length) throw new Error('A level needs an ID and waves');
  if (level.encounter) {
    const { at, lane, enemy, chance, duration } = level.encounter;
    integer(at, 'encounter tick');
    integer(lane, 'encounter lane', 0, level.lanes - 1);
    integer(chance, 'encounter chance', 1, 10_000);
    integer(duration, 'encounter duration');
    const spec = lookup(catalog.enemies, enemy);
    if (!spec || spec.patrol) throw new Error('Invalid encounter enemy');
  }

  let lastSpawn = 0;
  let patrolCount = 0;
  for (const wave of level.waves) {
    integer(wave.announceAt, 'wave announcement', lastSpawn + 1);
    if (!wave.spawns.length) throw new Error('A wave needs spawns');
    lastSpawn = wave.announceAt;
    for (const spawn of wave.spawns) {
      integer(spawn.at, 'spawn tick', lastSpawn);
      integer(spawn.lane, 'spawn lane', 0, level.lanes - 1);
      const enemy = lookup(catalog.enemies, spawn.enemy);
      if (!enemy) throw new Error(`Unknown enemy ${spawn.enemy}`);
      if (enemy.patrol) {
        if (++patrolCount > 1) throw new Error('A level can contain only one patrol boss');
        if (enemy.patrol.lanes[0] !== spawn.lane) throw new Error('Patrol must start at the spawn lane');
        for (const lane of enemy.patrol.lanes) integer(lane, 'patrol lane', 0, level.lanes - 1);
      }
      lastSpawn = spawn.at;
    }
  }
  if (level.encounter && level.encounter.at + level.encounter.duration > lastSpawn) {
    throw new Error('Encounter must finish before the last campaign spawn');
  }
}
