import assert from 'node:assert/strict';
import { test } from 'vitest';
import { Battle } from '../../src/game/core/battle.ts';
import { createFirstBattle, createMissionBattle } from '../../src/game/core/first-battle.ts';
import { canPlay, missions } from '../../src/game/core/missions.ts';
import { encounterRoll, pickPrize } from '../../src/game/core/field-rewards.ts';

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
  deploy(1, 1, 0, 'pikachu', 4),
  { type: 'evolve', tick: 420, seq: 2, unitId: 1, routeId: 'attacker-2' },
  deploy(650, 3, 4, 'attacker', 1),
  deploy(790, 4, 4, 'attacker', 3),
  deploy(901, 5, 6, 'caterpie', 3),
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
    deploy(1, 1, 1, 'pikachu', 4),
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

test('the starting team always has Pikachu and only the chosen ranged attacker', () => {
  const mission = missions[0].level;
  const starter = createMissionBattle(mission, 'starting-team', 0);
  assert.equal(starter.step([deploy(1, 0, 4, 'pikachu', 2)])[0].type, 'deployed');
  const available = createMissionBattle(mission, 'eevee-team', 0, [], 'eevee', true);
  assert.equal(available.step([deploy(1, 0, 4, 'eevee', 2)])[0].type, 'deployed');
  assert.equal(available.step([deploy(2, 1, 3, 'attacker', 2)])[0].reason, 'unknown-archetype');
});

test('Zapdos requires the last boss victory and only one can be active', () => {
  const stage = { ...missions[0].level, initialEnergy: 300 };
  const blocked = createMissionBattle(stage, 'boss-pending', 0, ['kanto-14'], 'zapdos', true);
  assert.equal(blocked.step([deploy(1, 0, 4, 'zapdos', 2)])[0].reason, 'unknown-archetype');

  const available = createMissionBattle(stage, 'boss-cleared', 0, ['kanto-15'], 'zapdos');
  const results = available.step([deploy(1, 0, 4, 'zapdos', 2), deploy(1, 1, 4, 'zapdos', 1)]);
  assert.equal(results[0].type, 'deployed');
  assert.equal(results[1].reason, 'deployment-limit');
  assert.equal(available.snapshot().energy, 190);
});

test('Lapras unlocks at the flooded route and chill wears off at its tick boundary', () => {
  const stage = { ...missions[0].level, initialEnergy: 300 };
  const locked = createMissionBattle(stage, 'lapras-locked', 0, ['kanto-05'], 'lapras');
  assert.equal(locked.step([deploy(1, 0, 4, 'lapras', 2)])[0].reason, 'unknown-archetype');
  const unlocked = createMissionBattle(stage, 'lapras-unlocked', 0, ['kanto-06'], 'lapras');
  assert.equal(unlocked.step([deploy(1, 0, 4, 'lapras', 2)])[0].type, 'deployed');
  assert.equal(unlocked.snapshot().energy, 220);

  const fixture = structuredClone(catalog);
  fixture.defenders.attacker.attack = { damage: 1, every: 100, range: 3000, chillTicks: 3 };
  fixture.enemies.scout.speed = 100;
  const patrol = level([{ announceAt: 1, spawns: [{ at: 2, lane: 0, enemy: 'scout' }] }]);
  const battle = new Battle(patrol, fixture, 'chill-duration', 0);
  battle.step([deploy(1, 0, 0)]);
  for (const [tick, x] of [[2, 1930], [3, 1860], [4, 1790], [5, 1690]]) {
    battle.step();
    const snapshot = battle.snapshot();
    assert.equal(snapshot.tick, tick);
    assert.equal(snapshot.enemies[0].x, x);
    assert.equal(snapshot.enemies[0].chilledUntil, 5);
  }

  fixture.enemies.scout.patrol = { lanes: [0, 1], every: 40, shieldTicks: 10 };
  const isolated = new Battle(patrol, fixture, 'shielded-target', 0);
  isolated.step([deploy(1, 0, 0)]);
  isolated.step();
  const protectedTarget = isolated.snapshot().enemies[0];
  assert.equal(protectedTarget.shielded, true);
  assert.equal(protectedTarget.chilledUntil, undefined);
  assert.equal(protectedTarget.x, 1900);
});

test('special encounters award only on defeat and never spend a gate', () => {
  const setup = level([{ announceAt: 25, spawns: [{ at: 30, lane: 1, enemy: 'scout' }] }], {
    encounter: { at: 2, lane: 0, enemy: 'scout', chance: 10_000, duration: 10 },
  });
  const encounterCatalog = structuredClone(catalog);
  encounterCatalog.enemies.scout.hp = 3;
  const pursued = run(new Battle(setup, encounterCatalog, 'pursue', 1), [deploy(1, 0, 1)], 40);
  const ignored = run(new Battle(setup, encounterCatalog, 'ignore', 1), [], 40);
  assert.equal(pursued.snapshot.result.encounterTokens, 1);
  assert.equal(ignored.snapshot.result.encounterTokens, 0);
  assert.equal(ignored.snapshot.gates[0], true);
  assert.ok(ignored.events.some((event) => event.type === 'encounter-escaped'));
});

test('prizes have the advertised weights and the tenth attempt guarantees Eevee', () => {
  const totals = { coins: 0, battery: 0, eevee: 0 };
  let encounters = 0;
  for (let i = 0; i < 10_000; i += 1) {
    totals[pickPrize(i, 0)] += 1;
    if (encounterRoll(i) < 800) encounters += 1;
  }
  assert.deepEqual(totals, { coins: 7000, battery: 2300, eevee: 700 });
  assert.equal(pickPrize(0, 9), 'eevee');
  assert.ok(encounters > 690 && encounters < 910);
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

test('Kanto 03 and 04 have winning deployments with the starting equipment', () => {
  const [, bridge, nursery, relay] = missions;
  assert.ok(canPlay(nursery, [bridge.level.id]));
  assert.equal(canPlay(relay, [bridge.level.id]), false);
  assert.ok(canPlay(relay, [nursery.level.id]));
  const nurseryDefense = [
    deploy(1, 0, 4, 'attacker', 2), deploy(1, 1, 0, 'pikachu', 0),
    deploy(210, 2, 4, 'attacker', 1), deploy(410, 3, 4, 'attacker', 3),
    deploy(710, 4, 6, 'attacker', 0), deploy(915, 5, 6, 'attacker', 4),
    { type: 'evolve', tick: 1201, seq: 6, unitId: 1, routeId: 'attacker-2' },
  ];
  const relayDefense = [
    deploy(1, 0, 4, 'attacker', 2), deploy(1, 1, 0, 'pikachu', 4),
    { type: 'supply', tick: 1, seq: 2 },
    deploy(120, 3, 4, 'attacker', 1), deploy(250, 4, 4, 'attacker', 3),
    { type: 'evolve', tick: 420, seq: 5, unitId: 1, routeId: 'attacker-2' },
    deploy(640, 6, 5, 'attacker', 2), deploy(870, 7, 5, 'attacker', 1),
  ];
  for (const [mission, commands] of [[nursery, nurseryDefense], [relay, relayDefense]]) {
    const { events, snapshot } = run(createMissionBattle(mission.level, mission.level.id, 42), commands, 2000);
    assert.equal(snapshot.result.outcome, 'victory', mission.level.id);
    assert.ok(!events.some(({ type }) => type === 'rejected'), mission.level.id);
    if (mission === relay) {
      assert.ok(events.some(({ type }) => type === 'patrol'));
      assert.equal(events.filter(({ type }) => type === 'supply').length, 1);
    }
  }
});

test('relay reserve is spent once and the boss announces and changes lanes', () => {
  const relay = missions[3];
  const commands = [
    { type: 'supply', tick: 1, seq: 0 }, { type: 'supply', tick: 1, seq: 1 },
    deploy(1, 2, 4, 'attacker', 2), deploy(120, 3, 4, 'attacker', 1),
    deploy(250, 4, 4, 'attacker', 3),
  ];
  const { events, snapshot } = run(createMissionBattle(relay.level, 'supply', 1), commands, 1060);
  const boss = snapshot.enemies.find(({ archetypeId }) => archetypeId === 'relay-boss');
  assert.equal(snapshot.supplyEnergy, 0);
  assert.equal(events.filter(({ type }) => type === 'supply').length, 1);
  assert.equal(events.find(({ type }) => type === 'rejected').reason, 'no-supply');
  assert.equal(events.find(({ type }) => type === 'patrol').lane, 1);
  assert.equal(boss.lane, 1);
  assert.equal(boss.shielded, true);
});

test('a gate pushes a boss back and a new breach with no charge is a defeat', () => {
  const setup = level([{ announceAt: 1, spawns: [{ at: 2, lane: 0, enemy: 'boss' }] }]);
  const bossCatalog = structuredClone(catalog);
  bossCatalog.enemies.boss = {
    hp: 20, speed: 1000, attack: { damage: 1, every: 1 },
    patrol: { lanes: [0, 1], every: 60, shieldTicks: 20 },
  };
  const battle = new Battle(setup, bossCatalog, 'boss-gate', 0);
  const first = run(battle, [], 3);
  assert.equal(first.snapshot.enemies[0].x, 2000);
  assert.equal(first.snapshot.gates[0], false);
  assert.equal(first.snapshot.result, null);
  battle.step();
  battle.step();
  assert.equal(battle.snapshot().result.outcome, 'defeat');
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

test('Venusaur requires the Ivysaur stage, its own timer and the configured energy cost', () => {
  const mission = level([{ announceAt: 2000, spawns: [{ at: 2020, lane: 0, enemy: 'scout' }] }], {
    initialEnergy: 250, passiveEnergy: { every: 2000, amount: 1 },
  });
  const battle = createMissionBattle(mission, 'three-stages', 0);
  const evolve = (tick, seq, routeId) => ({ type: 'evolve', tick, seq, unitId: 1, routeId });
  battle.step([deploy(1, 0, 0)]);
  assert.equal(battle.step([evolve(2, 1, 'attacker-3')])[0].reason, 'no-evolution');
  for (let tick = 3; tick <= 400; tick += 1) battle.step();
  assert.equal(battle.step([evolve(401, 2, 'attacker-2')])[0].type, 'evolved');
  assert.equal(battle.step([evolve(402, 3, 'attacker-3')])[0].reason, 'too-early');
  assert.equal(battle.snapshot().energy, 135);
  for (let tick = 403; tick <= 840; tick += 1) battle.step();
  assert.equal(battle.step([evolve(841, 4, 'attacker-3')])[0].type, 'evolved');
  const state = battle.snapshot();
  assert.equal(state.energy, 40);
  assert.equal(state.units[0].stageId, 'attacker-3');
  assert.equal(state.units[0].col, 0);
  assert.equal(state.units[0].hp, 118);
  const restarted = createMissionBattle(mission, 'fresh-stages', 0);
  restarted.step([deploy(1, 0, 0)]);
  assert.equal(restarted.snapshot().units[0].stageId, 'attacker');
});

test('an evolution catalog rejects cycles and missing stages', () => {
  const setup = level([{ announceAt: 20, spawns: [{ at: 21, lane: 0, enemy: 'scout' }] }]);
  const invalid = structuredClone(catalog);
  invalid.evolutions['attacker-2'].evolution = { id: 'missing', cost: 5, minAge: 2 };
  assert.throws(() => new Battle(setup, invalid, 'missing-stage', 0), /Invalid evolution/);
  invalid.evolutions['attacker-2'].evolution.id = 'attacker-2';
  assert.throws(() => new Battle(setup, invalid, 'cycle-stage', 0), /Invalid evolution/);
});

test('Blastoise retains the blocking position and only strikes enemies within its lane and range', () => {
  const mission = level([{ announceAt: 700, spawns: [
    { at: 720, lane: 0, enemy: 'scout' },
    { at: 720, lane: 1, enemy: 'scout' },
  ] }], { lanes: 2, columns: 8, initialEnergy: 250, passiveEnergy: { every: 2000, amount: 1 } });
  const battle = createMissionBattle(mission, 'tank-evolutions', 0);
  const evolve = (tick, seq, routeId) => ({ type: 'evolve', tick, seq, unitId: 1, routeId });
  const { events } = run(battle, [
    deploy(1, 0, 4, 'tank', 0),
    evolve(2, 1, 'tank-3'),
    evolve(280, 2, 'tank-2'),
    evolve(281, 3, 'tank-2'),
    evolve(680, 4, 'tank-3'),
    evolve(681, 5, 'tank-3'),
  ], 811);
  assert.deepEqual(events.filter(({ type }) => type === 'rejected').map(({ reason }) => reason),
    ['no-evolution', 'too-early', 'too-early']);
  assert.equal(events.some(({ type, sourceId }) => type === 'hit' && sourceId === 1), false);
  assert.equal(battle.snapshot().enemies[0].x, 5700);
  const firstHit = battle.step().find(({ type, sourceId }) => type === 'hit' && sourceId === 1);
  assert.equal(firstHit.damage, 25);
  const { events: laterEvents, snapshot } = run(battle, [], 74);
  assert.equal(snapshot.units[0].stageId, 'tank-3');
  assert.equal(snapshot.units[0].archetypeId, 'tank');
  assert.equal(snapshot.units[0].col, 4);
  assert.equal(snapshot.energy, 55);
  const hits = laterEvents.filter(({ type, sourceId }) => type === 'hit' && sourceId === 1);
  assert.deepEqual(hits.map(({ damage }) => damage), [25, 25]);
  const inLane = snapshot.enemies.find(({ lane }) => lane === 0);
  const otherLane = snapshot.enemies.find(({ lane }) => lane === 1);
  assert.equal(inLane, undefined);
  assert.equal(otherLane.hp, 60);
});

test('Squirtle already attacks on deployment but only within close range', () => {
  const mission = level([{ announceAt: 1, spawns: [
    { at: 2, lane: 0, enemy: 'scout' }, { at: 2, lane: 1, enemy: 'scout' },
  ] }], { initialEnergy: 50 });
  const battle = createMissionBattle(mission, 'shell-strike', 0);
  const { events, snapshot } = run(battle, [deploy(1, 0, 0, 'tank')], 25);
  assert.equal(events.some(({ type }) => type === 'hit'), false);
  assert.equal(snapshot.enemies[0].x, 1400);
  const hit = battle.step().find(({ type }) => type === 'hit');
  assert.equal(hit.damage, 14);
  assert.equal(hit.targetId, snapshot.enemies[0].id);
  assert.equal(battle.snapshot().enemies[1].hp, 60);
});

test('passive and generator income pay on their configured ticks', () => {
  const wave = { announceAt: 20, spawns: [{ at: 30, lane: 0, enemy: 'scout' }] };
  const setup = level([wave], { passiveEnergy: { every: 3, amount: 2 } });
  const { snapshot } = run(new Battle(setup, catalog, 'energy', 2), [deploy(1, 0, 0, 'generator')], 3);
  assert.equal(snapshot.energy, 41);
});

test('Raichu increases Pikachu income and starts the faster cycle on evolution', () => {
  const mission = level([{ announceAt: 800, spawns: [{ at: 820, lane: 1, enemy: 'scout' }] }], {
    initialEnergy: 150, passiveEnergy: { every: 900, amount: 1 },
  });
  const battle = createMissionBattle(mission, 'electric-income', 0);
  const { events, snapshot } = run(battle, [
    deploy(1, 0, 0, 'pikachu'),
    { type: 'evolve', tick: 281, seq: 1, unitId: 1, routeId: 'raichu' },
  ], 521);
  assert.deepEqual(events.filter(({ type }) => type === 'income').map(({ id, energy }) => [id.split(':')[1], energy]),
    [['141', 12], ['401', 24], ['521', 24]]);
  assert.equal(snapshot.units[0].stageId, 'raichu');
  assert.equal(snapshot.energy, 100);
});

test('the Túnel reward unlocks Jolteon and can be reused within an attempt', () => {
  const mission = level([{ announceAt: 950, spawns: [{ at: 980, lane: 2, enemy: 'scout' }] }], {
    initialEnergy: 300, passiveEnergy: { every: 1000, amount: 1 },
  });
  const evolve = (tick, seq, unitId) => ({ type: 'evolve', tick, seq, unitId, routeId: 'jolteon' });
  const locked = createMissionBattle(mission, 'stone-locked', 0, ['kanto-09'], 'eevee', true);
  const blocked = run(locked, [deploy(1, 0, 0, 'eevee'), evolve(361, 1, 1)], 361);
  assert.equal(blocked.events.at(-1)?.reason, 'missing-evolution-item');
  assert.equal(blocked.snapshot.energy, 245);
  assert.equal(blocked.snapshot.units[0].stageId, 'eevee');

  const available = createMissionBattle(mission, 'stone-earned', 0, ['kanto-10'], 'eevee', true);
  const { events, snapshot } = run(available, [
    deploy(1, 0, 0, 'eevee'), deploy(81, 1, 1, 'eevee'), evolve(360, 2, 1), evolve(361, 3, 1), evolve(441, 4, 2),
  ], 581);
  assert.deepEqual(events.filter(({ type }) => type === 'rejected').map(({ reason }) => reason), ['too-early']);
  assert.deepEqual(snapshot.units.map(({ stageId }) => stageId), ['jolteon', 'jolteon']);
  assert.deepEqual(events.filter(({ type }) => type === 'income').map(({ unitId, energy }) => [unitId, energy]),
    [[1, 16], [2, 16]]);
  assert.equal(snapshot.energy, 42);
});

test('Butterfree sleeps its attacker after damage and respects its own cooldown', () => {
  const mission = level([{ announceAt: 699, spawns: [{ at: 700, lane: 0, enemy: 'scout' }] }], {
    columns: 8, initialEnergy: 200, passiveEnergy: { every: 1000, amount: 1 },
  });
  const battle = createMissionBattle(mission, 'butterfree', 0);
  const { events, snapshot } = run(battle, [
    deploy(1, 0, 7, 'caterpie'),
    { type: 'evolve', tick: 281, seq: 1, unitId: 1, routeId: 'metapod' },
    { type: 'evolve', tick: 641, seq: 2, unitId: 1, routeId: 'butterfree' },
  ], 700);
  assert.equal(snapshot.units[0].stageId, 'butterfree');
  assert.equal(snapshot.units[0].hp, 245 - 9);
  assert.deepEqual(events.slice(-2).map(({ type }) => type), ['hit', 'sleep']);
  assert.equal(snapshot.enemies[0].asleepUntil, 740);
  assert.equal(snapshot.units[0].nextSleep, 900);
  const nap = run(battle, [], 39);
  assert.equal(nap.events.length, 0);
  assert.equal(nap.snapshot.enemies[0].x, snapshot.enemies[0].x);
  assert.deepEqual(battle.step().map(({ type }) => type), ['hit']);
  assert.equal(battle.snapshot().tick, 740);
  const cooldown = run(battle, [], 159);
  assert.equal(cooldown.events.filter(({ type }) => type === 'hit').length, 7);
  assert.equal(cooldown.events.filter(({ type }) => type === 'sleep').length, 0);
  assert.deepEqual(battle.step().map(({ type }) => type), ['hit', 'sleep']);
  assert.equal(battle.snapshot().enemies[0].asleepUntil, 940);
});

test('a sleeping Rocket boss delays its patrol without repeating its warning', () => {
  const mission = level([{ announceAt: 699, spawns: [{ at: 700, lane: 2, enemy: 'relay-boss' }] }], {
    columns: 8, initialEnergy: 200, passiveEnergy: { every: 1000, amount: 1 },
  });
  const battle = createMissionBattle(mission, 'sleeping-patrol', 0);
  const { events, snapshot } = run(battle, [
    deploy(1, 0, 7, 'caterpie', 2),
    { type: 'evolve', tick: 281, seq: 1, unitId: 1, routeId: 'metapod' },
    { type: 'evolve', tick: 641, seq: 2, unitId: 1, routeId: 'butterfree' },
  ], 838);
  assert.equal(snapshot.enemies[0].lane, 2);
  assert.equal(snapshot.enemies[0].movesAt, 839);
  assert.deepEqual(events.filter(({ type }) => type === 'patrol').map(({ lane }) => lane), [1]);
  battle.step();
  assert.equal(battle.snapshot().enemies[0].lane, 1);
});

test('rejects unknown enemy IDs and out-of-order wave timelines before starting', () => {
  const unknown = [{ announceAt: 1, spawns: [{ at: 2, lane: 0, enemy: 'missing' }] }];
  const invalid = [{ announceAt: 1, spawns: [{ at: 2, lane: 0, enemy: 'scout' }, { at: 1, lane: 0, enemy: 'scout' }] }];
  assert.throws(() => new Battle(level(unknown), catalog, 'unknown', 7), /Unknown enemy/);
  assert.throws(() => new Battle(level(invalid), catalog, 'invalid', 7), /Invalid spawn tick/);
});
