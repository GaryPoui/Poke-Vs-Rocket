import { lookup, validateLevel } from './content.ts';
import { canUseEvolution, defenderStage, evolutionWait, evolveUnit } from './evolution.ts';
import { encounterRoll } from './field-rewards.ts';
import { CELL_WIDTH } from './types.ts';
import type {
  BattleEvent, BattleResult, BattleSnapshot, Catalog, Command, DefenderStage,
  Enemy, Level, RejectReason, Unit,
} from './types.ts';

type WithEventId<T> = T extends BattleEvent ? Omit<T, 'id'> : never;
type EventData = WithEventId<BattleEvent>;

function center(unit: Unit): number {
  return unit.col * CELL_WIDTH + CELL_WIDTH / 2;
}

export class Battle {
  readonly #level: Level;
  readonly #catalog: Catalog;
  readonly #attemptId: string;
  readonly #seed: number;
  readonly #gates: boolean[];
  readonly #cooldowns = new Map<string, number>();
  readonly #evolutionItems: readonly string[];
  #units: Unit[] = [];
  #enemies: Enemy[] = [];
  #events: BattleEvent[] = [];
  #tick = 0;
  #sequence = -1;
  #nextId = 1;
  #announced = 0;
  #spawnWave = 0;
  #spawnIndex = 0;
  #energy: number;
  #supplyEnergy: number;
  #encounterTokens = 0;
  #result: BattleResult | null = null;

  constructor(level: Level, catalog: Catalog, attemptId: string, seed: number, evolutionItems: readonly string[] = []) {
    if (!attemptId || !Number.isInteger(seed) || seed < 0 || seed > 0xffff_ffff) {
      throw new RangeError('A battle requires an attempt ID and an unsigned 32-bit seed');
    }
    validateLevel(level, catalog);
    this.#level = structuredClone(level);
    this.#catalog = structuredClone(catalog);
    this.#attemptId = attemptId;
    this.#seed = seed;
    this.#evolutionItems = [...evolutionItems];
    this.#gates = Array.from({ length: level.lanes }, () => true);
    this.#energy = level.initialEnergy;
    this.#supplyEnergy = level.supplyEnergy ?? 0;
  }

  snapshot(): BattleSnapshot {
    return {
      levelId: this.#level.id,
      attemptId: this.#attemptId,
      seed: this.#seed,
      tick: this.#tick,
      energy: this.#energy,
      supplyEnergy: this.#supplyEnergy,
      evolutionItems: [...this.#evolutionItems],
      wave: this.#announced,
      waveCount: this.#level.waves.length,
      gates: [...this.#gates],
      units: this.#units.map((unit) => ({ ...unit })),
      enemies: this.#enemies.map((enemy) => ({ ...enemy })),
      cooldowns: Object.fromEntries(this.#cooldowns),
      result: this.#result && { ...this.#result },
    };
  }

  step(commands: readonly Command[] = []): readonly BattleEvent[] {
    if (this.#result) return [];
    this.#tick += 1;
    this.#events = [];

    for (const command of [...commands].sort((a, b) => a.seq - b.seq)) {
      const reason = this.#apply(command);
      if (reason) this.#emit({ type: 'rejected', seq: command.seq, reason });
    }

    this.#earnEnergy();
    this.#spawn();
    this.#updateEncounter();
    this.#updatePatrol();
    this.#attack();
    this.#advanceEnemies();
    this.#resolveGates();

    if (!this.#result && this.#spawnWave === this.#level.waves.length && !this.#enemies.length) {
      this.#finish('victory');
    }
    return this.#events;
  }

  #emit(event: EventData): void {
    this.#events.push({
      ...event,
      id: `${this.#attemptId}:${this.#tick}:${this.#events.length}`,
    });
  }

  #apply(command: Command): RejectReason | undefined {
    if (command.tick !== this.#tick || !Number.isSafeInteger(command.seq) || command.seq <= this.#sequence) {
      return 'invalid-order';
    }
    this.#sequence = command.seq;

    if (command.type === 'deploy') return this.#deploy(command);
    if (command.type === 'supply') {
      if (!this.#supplyEnergy) return 'no-supply';
      this.#energy += this.#supplyEnergy;
      this.#emit({ type: 'supply', energy: this.#supplyEnergy });
      this.#supplyEnergy = 0;
      return;
    }
    const unit = this.#units.find(({ id }) => id === command.unitId);
    if (!unit) return 'missing-unit';

    if (command.type === 'remove') {
      this.#units = this.#units.filter(({ id }) => id !== unit.id);
      this.#emit({ type: 'removed', unitId: unit.id });
      return;
    }
    return this.#evolve(unit, command.routeId);
  }

  #deploy(command: Extract<Command, { type: 'deploy' }>): RejectReason | undefined {
    const { lane, col, archetypeId } = command;
    const archetype = lookup(this.#catalog.defenders, archetypeId);
    if (!archetype) return 'unknown-archetype';
    if (!Number.isInteger(lane) || lane < 0 || lane >= this.#level.lanes
      || !Number.isInteger(col) || col < 0 || col >= this.#level.columns) return 'invalid-cell';
    if (this.#level.blockedCells?.some((cell) => cell.lane === lane && cell.col === col)) return 'blocked';
    if (this.#units.some((unit) => unit.lane === lane && unit.col === col)) return 'occupied';
    if (archetype.maxActive !== undefined
      && this.#units.filter((unit) => unit.archetypeId === archetypeId).length >= archetype.maxActive) return 'deployment-limit';
    if (this.#tick < (this.#cooldowns.get(archetypeId) ?? 0)) return 'cooldown';
    if (this.#energy < archetype.cost) return 'insufficient-energy';

    this.#energy -= archetype.cost;
    this.#cooldowns.set(archetypeId, this.#tick + archetype.cooldown);
    const unit: Unit = {
      id: this.#nextId++, archetypeId, stageId: archetypeId, lane, col,
      hp: archetype.hp, joinedAt: this.#tick, nextStrike: this.#tick,
      nextIncome: this.#tick + (archetype.income?.every ?? 0),
    };
    this.#units.push(unit);
    this.#emit({ type: 'deployed', unitId: unit.id });
  }

  #stage(unit: Unit): DefenderStage {
    const stage = defenderStage(this.#catalog, unit);
    if (!stage) throw new Error(`Missing stage ${unit.stageId}`);
    return stage;
  }

  #evolve(unit: Unit, routeId: string): RejectReason | undefined {
    const current = this.#stage(unit);
    const route = current.evolution;
    const next = lookup(this.#catalog.evolutions, routeId);
    if (!route || !next || route.id !== routeId) {
      return 'no-evolution';
    }
    if (!canUseEvolution(route, this.#evolutionItems)) return 'missing-evolution-item';
    if (evolutionWait(unit, route, this.#tick)) return 'too-early';
    if (this.#energy < route.cost) return 'insufficient-energy';

    this.#energy -= route.cost;
    evolveUnit(unit, current, next, routeId, this.#tick);
    if (next.income && current.income?.every !== next.income.every) unit.nextIncome = this.#tick + next.income.every;
    this.#emit({ type: 'evolved', unitId: unit.id });
  }

  #earnEnergy(): void {
    const { passiveEnergy } = this.#level;
    if (this.#tick % passiveEnergy.every === 0) this.#energy += passiveEnergy.amount;

    for (const unit of this.#units) {
      const income = this.#stage(unit).income;
      if (income && this.#tick >= unit.nextIncome) {
        this.#energy += income.amount;
        unit.nextIncome = this.#tick + income.every;
        this.#emit({ type: 'income', unitId: unit.id, energy: income.amount });
      }
    }
  }

  #spawn(): void {
    const announced = this.#level.waves[this.#announced];
    if (announced?.announceAt === this.#tick) {
      this.#announced += 1;
      this.#emit({ type: 'wave', index: this.#announced, lanes: [...new Set(announced.spawns.map((spawn) => spawn.lane))] });
    }

    const wave = this.#level.waves[this.#spawnWave];
    if (!wave) return;
    let spawn = wave.spawns[this.#spawnIndex];
    while (spawn?.at === this.#tick) {
      const spec = lookup(this.#catalog.enemies, spawn.enemy);
      if (!spec) throw new Error(`Missing enemy ${spawn.enemy}`);
      this.#enemies.push({
        id: this.#nextId++, archetypeId: spawn.enemy, lane: spawn.lane,
        x: this.#level.columns * CELL_WIDTH, hp: spec.hp, nextStrike: this.#tick, deployedAt: this.#tick,
      });
      this.#spawnIndex += 1;
      spawn = wave.spawns[this.#spawnIndex];
    }
    if (this.#spawnIndex === wave.spawns.length) {
      this.#spawnWave += 1;
      this.#spawnIndex = 0;
    }
  }

  #updatePatrol(): void {
    for (const enemy of this.#enemies) {
      const patrol = lookup(this.#catalog.enemies, enemy.archetypeId)?.patrol;
      if (!patrol) continue;
      if (this.#tick < (enemy.asleepUntil ?? 0)) {
        enemy.patrolDelay = (enemy.patrolDelay ?? 0) + 1;
        if (enemy.movesAt !== undefined) enemy.movesAt += 1;
        continue;
      }
      const age = this.#tick - enemy.deployedAt - (enemy.patrolDelay ?? 0);
      const elapsed = age % patrol.every;
      const index = Math.floor(age / patrol.every) % patrol.lanes.length;
      enemy.lane = patrol.lanes[index] ?? enemy.lane;
      enemy.shielded = elapsed < patrol.shieldTicks;
      enemy.nextLane = patrol.lanes[(index + 1) % patrol.lanes.length] ?? enemy.lane;
      enemy.movesAt = this.#tick + patrol.every - elapsed;
      if (elapsed === patrol.every - 35) this.#emit({ type: 'patrol', lane: enemy.nextLane });
    }
  }

  #updateEncounter(): void {
    const plan = this.#level.encounter;
    if (plan?.at === this.#tick && encounterRoll(this.#seed) < plan.chance) {
      const spec = lookup(this.#catalog.enemies, plan.enemy);
      if (!spec) throw new Error('Missing encounter enemy');
      this.#enemies.push({
        id: this.#nextId++, archetypeId: plan.enemy, lane: plan.lane,
        x: this.#level.columns * CELL_WIDTH, hp: spec.hp,
        nextStrike: this.#tick, deployedAt: this.#tick, escapesAt: this.#tick + plan.duration,
      });
      this.#emit({ type: 'encounter', lane: plan.lane, enemy: plan.enemy });
    }
    this.#enemies = this.#enemies.filter((enemy) => {
      if (enemy.escapesAt !== this.#tick) return true;
      this.#emit({ type: 'encounter-escaped' });
      return false;
    });
  }

  #attack(): void {
    for (const unit of this.#units) {
      const strike = this.#stage(unit).attack;
      if (!strike || this.#tick < unit.nextStrike) continue;

      const x = center(unit);
      let target: Enemy | undefined;
      for (const enemy of this.#enemies) {
        if (enemy.lane === unit.lane && enemy.hp > 0 && enemy.x >= x
          && enemy.x - x <= strike.range && (!target || enemy.x < target.x)) target = enemy;
      }
      if (!target) continue;

      this.#hit(unit.id, target, target.shielded ? Math.max(1, Math.floor(strike.damage / 4)) : strike.damage);
      if (strike.chillTicks && !target.shielded && target.hp > 0) {
        target.chilledUntil = Math.max(target.chilledUntil ?? 0, this.#tick + strike.chillTicks);
      }
      if (target.escapesAt !== undefined && target.hp === 0) {
        this.#encounterTokens += 1;
        this.#emit({ type: 'encounter-defeated' });
      }
      unit.nextStrike = this.#tick + strike.every;
    }
    this.#enemies = this.#enemies.filter(({ hp }) => hp > 0);
  }

  #advanceEnemies(): void {
    for (const enemy of this.#enemies) {
      if (this.#tick < (enemy.asleepUntil ?? 0)) continue;
      const spec = lookup(this.#catalog.enemies, enemy.archetypeId);
      if (!spec) throw new Error(`Missing enemy ${enemy.archetypeId}`);

      const speed = this.#tick < (enemy.chilledUntil ?? 0) ? Math.max(1, Math.floor(spec.speed * 7 / 10)) : spec.speed;
      const next = enemy.x - speed;
      let blocker: Unit | undefined;
      for (const unit of this.#units) {
        if (unit.hp > 0 && unit.lane === enemy.lane && center(unit) <= enemy.x
          && (unit.col + 1) * CELL_WIDTH >= next && (!blocker || unit.col > blocker.col)) blocker = unit;
      }
      if (blocker) {
        enemy.x = Math.min(enemy.x, (blocker.col + 1) * CELL_WIDTH);
        if (this.#tick >= enemy.nextStrike) {
          this.#hit(enemy.id, blocker, spec.attack.damage);
          enemy.nextStrike = this.#tick + spec.attack.every;
          const sleep = this.#stage(blocker).sleepOnHit;
          if (sleep && blocker.hp > 0 && this.#tick >= (blocker.nextSleep ?? 0)) {
            blocker.nextSleep = this.#tick + sleep.cooldown;
            enemy.asleepUntil = this.#tick + sleep.duration;
            this.#emit({ type: 'sleep', enemyId: enemy.id });
          }
        }
      } else {
        enemy.x = next;
      }
    }
    this.#units = this.#units.filter(({ hp }) => hp > 0);
  }

  #hit(sourceId: number, target: Unit | Enemy, damage: number): void {
    target.hp = Math.max(0, target.hp - damage);
    this.#emit({ type: 'hit', sourceId, targetId: target.id, damage });
  }

  #resolveGates(): void {
    const crossings = new Map<number, number>();
    for (const enemy of this.#enemies) {
      if (enemy.x > 0) continue;
      if (enemy.escapesAt !== undefined) this.#emit({ type: 'encounter-escaped' });
      else crossings.set(enemy.lane, (crossings.get(enemy.lane) ?? 0) + 1);
    }

    let breached = false;
    for (const [lane, blocked] of crossings) {
      if (this.#gates[lane]) {
        this.#gates[lane] = false;
        for (const enemy of this.#enemies) {
          if (enemy.lane === lane && enemy.x <= 0 && enemy.movesAt !== undefined) {
            enemy.x = CELL_WIDTH * Math.min(3, this.#level.columns);
          }
        }
        this.#emit({ type: 'gate', lane, blocked });
      } else {
        breached = true;
      }
    }
    this.#enemies = this.#enemies.filter(({ x }) => x > 0);
    if (breached) this.#finish('defeat');
  }

  #finish(outcome: BattleResult['outcome']): void {
    this.#result = {
      attemptId: this.#attemptId,
      levelId: this.#level.id,
      contentVersion: this.#level.version,
      outcome,
      tick: this.#tick,
      firstWinCoins: outcome === 'victory' ? this.#level.rewardCoins : 0,
      firstWinTokens: outcome === 'victory' ? this.#level.firstWinTokens ?? 0 : 0,
      encounterTokens: this.#encounterTokens,
    };
    this.#emit({ type: 'ended', result: { ...this.#result } });
  }
}
