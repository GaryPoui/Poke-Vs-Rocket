import { lookup } from '../core/content.ts';
import type { FieldRole, evolvedSpecies } from '../core/kanto-roster.ts';
import blastoise from '../../assets/pokemon/blastoise-firered-leafgreen.png?no-inline';
import bulbasaur from '../../assets/pokemon/bulbasaur-firered-leafgreen.png?no-inline';
import caterpie from '../../assets/pokemon/caterpie-firered-leafgreen.png?no-inline';
import eevee from '../../assets/pokemon/eevee-firered-leafgreen.png?no-inline';
import ivysaur from '../../assets/pokemon/ivysaur-firered-leafgreen.png?no-inline';
import lapras from '../../assets/pokemon/lapras-black-white.png?no-inline';
import pikachu from '../../assets/pokemon/pikachu-firered-leafgreen.png?no-inline';
import squirtle from '../../assets/pokemon/squirtle-firered-leafgreen.png?no-inline';
import venusaur from '../../assets/pokemon/venusaur-firered-leafgreen.png?no-inline';
import wartortle from '../../assets/pokemon/wartortle-firered-leafgreen.png?no-inline';
import zapdos from '../../assets/pokemon/zapdos-firered-leafgreen.png?no-inline';

type PokemonStage = FieldRole | keyof typeof evolvedSpecies;

interface PokemonArtwork {
  url: string;
  author: string;
  source: string;
  redistribution: 'approved';
  credit?: string;
  license?: string;
  frame?: { width: number; height: number; index: number };
  idle?: readonly number[];
}

function officialArtwork(species: string, url: string): PokemonArtwork {
  return {
    url,
    author: 'Nintendo / Game Freak',
    source: `https://pokemondb.net/sprites/${species}`,
    redistribution: 'approved',
  };
}

// Import each approved local PNG/WebP explicitly. Unregistered files are not referenced by the app.
export const pokemonArt: Readonly<Partial<Record<PokemonStage, PokemonArtwork>>> = {
  caterpie: officialArtwork('caterpie', caterpie),
  attacker: officialArtwork('bulbasaur', bulbasaur),
  'attacker-2': officialArtwork('ivysaur', ivysaur),
  'attacker-3': officialArtwork('venusaur', venusaur),
  tank: officialArtwork('squirtle', squirtle),
  'tank-2': officialArtwork('wartortle', wartortle),
  'tank-3': officialArtwork('blastoise', blastoise),
  pikachu: officialArtwork('pikachu', pikachu),
  eevee: officialArtwork('eevee', eevee),
  zapdos: officialArtwork('zapdos', zapdos),
  lapras: {
    ...officialArtwork('lapras', lapras),
    frame: { width: 68, height: 71, index: 0 },
    // One frame index per 50 ms combat tick. Repeated indices preserve the GIF timing.
    idle: [
      0, 0, 0, 1, 1, 2, 2, 3, 3, 3, 4, 4, 5, 5,
      6, 6, 6, 7, 7, 8, 8, 8, 8, 8, 9, 9, 10, 10,
      11, 11, 11, 12, 12, 13, 13, 6, 6, 6, 7, 7, 8, 8,
      8, 8, 8, 9, 9, 10, 10, 11, 11, 11, 12, 12, 13, 13,
      6, 6, 6, 7, 7, 8, 8, 8, 8, 8, 14, 14, 15, 15,
      16, 16, 16, 17, 17, 18, 18, 19, 19, 19, 20, 20, 8, 8,
    ],
  },
};

export function getPokemonArtwork(stage: string): PokemonArtwork | undefined {
  return lookup<PokemonArtwork | undefined>(pokemonArt, stage);
}
