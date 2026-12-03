import assert from 'node:assert/strict';
import { test } from 'vitest';
import { Battle } from '../../src/game/core/battle.ts';
import { createFirstBattle, createMissionBattle } from '../../src/game/core/first-battle.ts';
import { canPlay, missions } from '../../src/game/core/missions.ts';

const catalog = {
  defenders: {
    attacker: { hp: 20, cost: 10, cooldown: 2, attack: { damage: 3, every: 4, range: 900 },
      evolution: { id: 'attacker-2', cost: 5, minAge: 2 } },
    tank: { hp: 30, cost: 15, cooldown: 2 },
    generator: { hp: 10, cost: 5, cooldown: 1, income: { amount: 4, every: 2 } },
  },
  evolutions: { 'attacker-2': { hp: 30, attack: { damage: 4, every: 3, range: 900 } } },
  enemies: { scout: { hp: 10, speed: 1000, attack: { damage: 5, every: 2 } } },
};

function level(waves, options = {}) {
  return {
    id: 'test', title: 'Test level', version: 1, lanes: 5, columns: 2, initialEnergy: 40,
    passiveEnergy: { every: 100, amount: 1 }, rewardCoins: 60, waves, ...options,
  };
}

function deploy(tick, seq, col, archetypeId = 'attacker', lane = 0) {
  return { type: 'deploy', tick, seq, archetypeId, col, lane };
}

function run(battle, actions, limit) {
  const events = [];
  for (let tick = 1; tick <= limit; tick += 1) {
    events.push(...battle.step(actions.filter((action) => action.tick === tick)));
    if (events.at(-1)?.type === 'ended') break;
  }
  return { events, snapshot: battle.snapshot() };
}

const defense = [
  deploy(1, 0, 4, 'attacker', 2),
  deploy(1, 1, 0, 'generator', 4),
  { type: 'evolve', tick: 420, seq: 2, unitId: 1, routeId: 'attacker-2' },
  deploy(650, 3, 4, 'attacker', 1),
  deploy(790, 4, 4, 'attacker', 3),
  deploy(901, 5, 6, 'tank', 3),
];

test('Kanto 01 can be won deterministically with guaranteed roles and an evolution', () => {
  const first = run(createFirstBattle('victory', 42), defense, 3000);
  const replay = run(createFirstBattle('victory', 42), defense, 3000);
  assert.deepEqual(first, replay);
  assert.equal(first.snapshot.result.outcome, 'victory');
  assert.equal(first.snapshot.result.firstWinCoins, 60);
  assert.equal(first.events.filter(({ type }) => type === 'wave').length, 3);
  assert.equal(first.events.filter(({ type }) => type === 'evolved').length, 1);
  assert.equal(first.events.filter(({ type }) => type === 'rejected').length, 0);
});

test('Kanto 02 requires Kanto 01 and is winnable with the starting equipment', () => {
  const [outpost, bridge] = missions;
  assert.equal(canPlay(outpost, []), true);
  assert.equal(canPlay(bridge, []), false);
  assert.equal(canPlay(bridge, [outpost.level.id]), true);

  const commands = [
    deploy(1, 0, 4, 'attacker', 2),
    deploy(1, 1, 1, 'generator', 4),
    deploy(211, 2, 5, 'attacker', 4),
    deploy(531, 3, 5, 'attacker', 0),
    { type: 'evolve', tick: 731, seq: 4, unitId: 1, routeId: 'attacker-2' },
  ];
  const { events, snapshot } = run(createMissionBattle(bridge.level, 'bridge', 42), commands, 2000);
  assert.equal(snapshot.result.outcome, 'victory');
  assert.equal(snapshot.result.levelId, 'kanto-02');
  assert.equal(snapshot.result.firstWinCoins, 80);
  assert.ok(snapshot.gates.every(Boolean));
  assert.ok(!events.some(({ type }) => type === 'rejected'));
});

test('a second incursion defeats the guest when the gate has spent its charge', () => {
  const battle = createFirstBattle('defeat', 7);
  const result = run(battle, [], 1100);
  assert.deepEqual(result.events.filter(({ type }) => type === 'gate').map(({ lane }) => lane), [2]);
  assert.equal(result.snapshot.gates[2], false);
  assert.equal(result.snapshot.result.outcome, 'defeat');
  assert.equal(result.snapshot.result.firstWinCoins, 0);
  assert.deepEqual(battle.step(), []);
});

test('simultaneous crossings use one gate per lane and defeat takes precedence', () => {
  const wave = { announceAt: 1, spawns: [
    { at: 2, lane: 0, enemy: 'scout' }, { at: 2, lane: 0, enemy: 'scout' },
    { at: 4, lane: 0, enemy: 'scout' }, { at: 4, lane: 1, enemy: 'scout' },
  ] };
  const { events, snapshot } = run(new Battle(level([wave]), catalog, 'breach', 1), [], 8);
  assert.deepEqual(events.filter(({ type }) => type === 'gate').map(({ lane, blocked }) => [lane, blocked]), [[0, 2], [1, 1]]);
  assert.equal(snapshot.enemies.length, 0);
  assert.equal(snapshot.result.outcome, 'defeat');
});

test('deployment failures preserve energy and removing lets another defender occupy the slot', () => {
  const wave = { announceAt: 25, spawns: [{ at: 30, lane: 0, enemy: 'scout' }] };
  const setup = level([wave], { blockedCells: [{ lane: 0, col: 1 }] });
  const battle = new Battle(setup, catalog, 'actions', 1);
  const first = battle.step([
    deploy(1, 0, 0), deploy(1, 1, 0), deploy(1, 2, 1),
    deploy(1, 3, 0, 'attacker', 1), deploy(1, 4, 2),
    deploy(1, 5, 0, '__proto__'),
  ]);
  assert.deepEqual(first.filter(({ type }) => type === 'rejected').map(({ reason }) => reason),
    ['occupied', 'blocked', 'cooldown', 'invalid-cell', 'unknown-archetype']);
  assert.equal(battle.snapshot().energy, 30);

  battle.step([{ type: 'remove', tick: 2, seq: 6, unitId: 1 }, deploy(2, 7, 0, 'tank')]);
  assert.equal(battle.snapshot().units[0].archetypeId, 'tank');
  assert.equal(battle.snapshot().energy, 15);
});

test('evolution rejects early commands and preserves position and HP percentage after damage', () => {
  const wave = { announceAt: 1, spawns: [{ at: 2, lane: 0, enemy: 'scout' }] };
  const evolutionCatalog = structuredClone(catalog);
  evolutionCatalog.enemies.scout.attack.every = 3;
  const battle = new Battle(level([wave]), evolutionCatalog, 'evolution', 2);
  battle.step([deploy(1, 0, 0)]);
  const early = battle.step([{ type: 'evolve', tick: 2, seq: 1, unitId: 1, routeId: 'attacker-2' }]);
  assert.equal(early[0].reason, 'too-early');
  battle.step();
  const injured = battle.snapshot().units[0];
  assert.equal(injured.hp, 15);
  battle.step([{ type: 'evolve', tick: 4, seq: 2, unitId: 1, routeId: 'attacker-2' }]);

  const evolved = battle.snapshot().units[0];
  assert.equal(evolved.stageId, 'attacker-2');
  assert.equal(evolved.hp, 22);
  assert.equal(evolved.col, injured.col);
  assert.equal(evolved.lane, injured.lane);
  assert.equal(battle.snapshot().energy, 25);
});

test('passive and generator income pay on their configured ticks', () => {
  const wave = { announceAt: 20, spawns: [{ at: 30, lane: 0, enemy: 'scout' }] };
  const setup = level([wave], { passiveEnergy: { every: 3, amount: 2 } });
  const { snapshot } = run(new Battle(setup, catalog, 'energy', 2), [deploy(1, 0, 0, 'generator')], 3);
  assert.equal(snapshot.energy, 41);
});

test('rejects unknown enemy IDs and out-of-order wave timelines before starting', () => {
  const unknown = [{ announceAt: 1, spawns: [{ at: 2, lane: 0, enemy: 'missing' }] }];
  const invalid = [{ announceAt: 1, spawns: [{ at: 2, lane: 0, enemy: 'scout' }, { at: 1, lane: 0, enemy: 'scout' }] }];
  assert.throws(() => new Battle(level(unknown), catalog, 'unknown', 7), /Unknown enemy/);
  assert.throws(() => new Battle(level(invalid), catalog, 'invalid', 7), /Invalid spawn tick/);
});
