const starter = {
  generator: {
    id: 'generator', name: 'Caterpie', dex: '010', types: 'Bicho',
    role: 'Generador', description: 'Produce energía',
  },
  attacker: {
    id: 'attacker', name: 'Bulbasaur', dex: '001', types: 'Planta · Veneno',
    role: 'Atacante', description: 'Ataca por su carril y evoluciona en combate',
  },
  tank: {
    id: 'tank', name: 'Squirtle', dex: '007', types: 'Agua',
    role: 'Tanque', description: 'Bloquea el avance rival',
  },
} as const;

export const roster = {
  ...starter,
  pikachu: {
    id: 'pikachu', name: 'Pikachu', dex: '025', types: 'Eléctrico',
    role: 'Atacante', description: 'Ataca más rápido, con menos alcance',
  },
} as const;

export type FieldRole = keyof typeof roster;
export type Striker = 'attacker' | 'pikachu';
export type FieldPokemon = typeof roster[FieldRole];

export function isPikachuUnlocked(wins: readonly string[]): boolean {
  return wins.includes('kanto-02');
}

export function activeSquad(wins: readonly string[], preferred: Striker): readonly FieldPokemon[] {
  return [roster.generator, roster[preferred === 'pikachu' && isPikachuUnlocked(wins) ? 'pikachu' : 'attacker'], roster.tank];
}
