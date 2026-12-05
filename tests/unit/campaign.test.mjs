import assert from 'node:assert/strict';
import { test } from 'vitest';
import { createMissionBattle } from '../../src/game/core/first-battle.ts';
import { canPlay, missions } from '../../src/game/core/missions.ts';
import catalog from '../../content/first-battle.json' with { type: 'json' };

const attackColumns = [4, 5, 3, 6, 2, 1, 0, 7];

function campaignReplay(mission) {
  const { level } = mission;
  const arrivals = level.waves.flatMap(({ spawns }) => spawns);
  const battle = createMissionBattle(level, `replay-${level.id}`, 18);
  let sequence = 0;
  let state = battle.snapshot();
  while (!state.result && state.tick < 4000) {
    const tick = state.tick + 1;
    const commands = [];
    const blocked = (lane, col) => level.blockedCells?.some((cell) => cell.lane === lane && cell.col === col);
    const free = (lane, col) => !blocked(lane, col) && !state.units.some((unit) => unit.lane === lane && unit.col === col);
    const defenders = (lane) => state.units.filter((unit) => unit.lane === lane && unit.archetypeId === 'attacker');
    const due = [...new Set([
      ...state.enemies.map(({ lane }) => lane),
      ...arrivals.filter(({ at }) => at >= tick && at <= tick + 320).map(({ lane }) => lane),
      ...state.enemies.filter(({ nextLane }) => nextLane !== undefined).map(({ nextLane }) => nextLane),
    ])];
    const shouldCover = due.find((lane) => defenders(lane).length === 0 && attackColumns.some((col) => free(lane, col)));
    const deploy = (archetypeId, lane, col) =>
      commands.push({ type: 'deploy', archetypeId, tick, seq: sequence++, lane, col });

    if (state.supplyEnergy && tick === 1) commands.push({ type: 'supply', tick, seq: sequence++ });

    if (tick % 10 === 1) {
      const generatorLane = [0, 4, 1, 3, 2].find((lane) => free(lane, 0));
      const readyToDeploy = tick >= (state.cooldowns.attacker ?? 0) && state.energy >= 60;
      const boss = state.enemies.find((enemy) => enemy.movesAt !== undefined);
      const block = boss && [6, 5, 4, 3, 2, 1, 0].find((col) => free(boss.lane, col)
        && (col + 0.5) * 1000 <= boss.x && boss.x - (col + 1) * 1000 <= 1200
        && defenders(boss.lane).some((unit) => unit.col < col));
      const evolve = boss && defenders(boss.lane).find((unit) => tick - unit.joinedAt >= 400
        && unit.stageId === 'attacker' && unit.col * 1000 + 500 <= boss.x);
      if (block !== undefined && state.energy >= 45 && tick >= (state.cooldowns.caterpie ?? 0)) {
        deploy('caterpie', boss.lane, block);
      } else if (evolve && state.energy >= 55) {
        commands.push({ type: 'evolve', unitId: evolve.id, routeId: 'attacker-2', tick, seq: sequence++ });
      } else if (!state.units.some((unit) => unit.archetypeId === 'pikachu') && tick < 220 && state.energy >= 45
        && generatorLane !== undefined) {
        deploy('pikachu', generatorLane, 0);
      } else if (shouldCover !== undefined && readyToDeploy) {
        deploy('attacker', shouldCover, attackColumns.find((col) => free(shouldCover, col)));
      } else if (shouldCover === undefined && readyToDeploy) {
        const pressure = (lane) => (
          state.enemies.filter((enemy) => enemy.lane === lane).reduce((sum, enemy) => sum + enemy.hp, 0)
          + arrivals.filter((spawn) => spawn.lane === lane && spawn.at >= tick && spawn.at <= tick + 420)
            .reduce((sum, spawn) => sum + catalog.enemies[spawn.enemy].hp, 0)
        ) / (1 + defenders(lane).length);
        const concentrated = due.filter((lane) => defenders(lane).length < 3
          && attackColumns.some((col) => free(lane, col))).sort((a, b) => pressure(b) - pressure(a))[0];
        if (concentrated !== undefined) deploy('attacker', concentrated, attackColumns.find((col) => free(concentrated, col)));
      }
    }

    const events = battle.step(commands);
    assert.ok(!events.some(({ type }) => type === 'rejected'), `${level.id}, tick ${tick}`);
    state = battle.snapshot();
  }
  return state;
}

test('Kanto 01–15 can be cleared in order with the starter team and mission supplies only', () => {
  const wins = [];
  assert.equal(missions.length, 15);
  for (const [index, mission] of missions.entries()) {
    assert.equal(mission.level.id, `kanto-${String(index + 1).padStart(2, '0')}`);
    assert.equal(canPlay(mission, wins), true);
    if (index > 0) assert.equal(canPlay(mission, wins.slice(0, -1)), false);
    const result = campaignReplay(mission);
    assert.equal(result.result?.outcome, 'victory',
      `${mission.level.id}, tick ${result.tick}, gates ${result.gates}, units ${result.units.length}, energy ${result.energy}`);
    assert.equal(result.result.firstWinCoins, mission.level.rewardCoins);
    wins.push(mission.level.id);
  }
});
