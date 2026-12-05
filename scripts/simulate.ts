import { createFirstBattle } from '../src/game/core/first-battle.ts';
import type { Command } from '../src/game/core/types.ts';

const defense: readonly Command[] = [
  { type: 'deploy', tick: 1, seq: 0, archetypeId: 'attacker', lane: 2, col: 4 },
  { type: 'deploy', tick: 1, seq: 1, archetypeId: 'pikachu', lane: 4, col: 0 },
  { type: 'evolve', tick: 420, seq: 2, unitId: 1, routeId: 'attacker-2' },
  { type: 'deploy', tick: 650, seq: 3, archetypeId: 'attacker', lane: 1, col: 4 },
  { type: 'deploy', tick: 790, seq: 4, archetypeId: 'attacker', lane: 3, col: 4 },
  { type: 'deploy', tick: 901, seq: 5, archetypeId: 'caterpie', lane: 3, col: 6 },
];

for (const [name, commands] of [['defense', defense], ['idle', []]] as const) {
  const battle = createFirstBattle(name, 42);
  for (let tick = 1; tick <= 3000; tick += 1) {
    const events = battle.step(commands.filter((command) => command.tick === tick));
    for (const event of events) {
      if (event.type === 'ended' || event.type === 'rejected' || event.type === 'gate') console.log(name, event);
    }
    if (events.some((event) => event.type === 'ended')) break;
  }
}
