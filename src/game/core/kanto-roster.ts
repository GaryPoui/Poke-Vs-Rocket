const starter = {
  pikachu: {
    id: 'pikachu', name: 'Pikachu', dex: '025', types: 'Eléctrico',
    role: 'Generador', description: 'Produce energía y aumenta su generación al evolucionar a Raichu.',
  },
  caterpie: {
    id: 'caterpie', name: 'Caterpie', dex: '010', types: 'Bicho',
    role: 'Tanque', description: 'Resiste golpes y se refuerza como Metapod. Butterfree puede dormir al rival que lo golpea.',
  },
  attacker: {
    id: 'attacker', name: 'Bulbasaur', dex: '001', types: 'Planta · Veneno',
    role: 'Atacante', description: 'Ataca por su carril y evoluciona en combate',
  },
  tank: {
    id: 'tank', name: 'Squirtle', dex: '007', types: 'Agua',
    role: 'Peleador', description: 'Golpea de cerca girando el caparazón.',
  },
} as const;

export const roster = {
  ...starter,
  eevee: {
    id: 'eevee', name: 'Eevee', dex: '133', types: 'Normal',
    role: 'Atacante', description: 'Defensa flexible con recarga más corta',
    unlock: 'Se suma al completar Kanto o mediante las fichas.',
  },
  lapras: {
    id: 'lapras', name: 'Lapras', dex: '131', types: 'Agua · Hielo',
    role: 'Atacante', description: 'Sus ataques de hielo ralentizan al rival un instante.',
    unlock: 'Se suma al ganar Tramo inundado.',
  },
  zapdos: {
    id: 'zapdos', name: 'Zapdos', dex: '145', types: 'Eléctrico · Volador',
    role: 'Atacante', description: 'Ataca a larga distancia, produce energía y solo admite uno activo a la vez.',
    unlock: 'Derrotá al jefe de La última frecuencia.',
  },
} as const;

export type FieldRole = keyof typeof roster;
export type FieldPokemon = typeof roster[FieldRole];
export type Striker = Extract<FieldPokemon, { role: 'Atacante' }>['id'];

export const evolvedSpecies = {
  'attacker-2': 'Ivysaur', 'attacker-3': 'Venusaur',
  'tank-2': 'Wartortle', 'tank-3': 'Blastoise',
  raichu: 'Raichu', metapod: 'Metapod', butterfree: 'Butterfree', jolteon: 'Jolteon',
} as const;

export function isEeveeUnlocked(wins: readonly string[], prizeUnlock = false): boolean {
  return prizeUnlock || wins.includes('kanto-15');
}

export function canField(id: FieldRole, wins: readonly string[], prizeUnlock = false): boolean {
  if (id === 'eevee') return isEeveeUnlocked(wins, prizeUnlock);
  if (id === 'lapras') return wins.includes('kanto-06');
  if (id === 'zapdos') return wins.includes('kanto-15');
  return true;
}

export function activeSquad(wins: readonly string[], preferred: Striker, prizeUnlock = false): readonly FieldPokemon[] {
  return [roster.pikachu, roster[canField(preferred, wins, prizeUnlock) ? preferred : 'attacker'], roster.caterpie, roster.tank];
}
