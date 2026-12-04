import { lookup } from '../core/content.ts';
import type { FieldRole, evolvedSpecies } from '../core/kanto-roster.ts';
import laprasIdle from '../../assets/pokemon/lapras-spectrumstars-idle.png?no-inline';

type PokemonStage = FieldRole | keyof typeof evolvedSpecies;

interface PokemonArtwork {
  url: string;
  author: string;
  source: string;
  redistribution: 'approved';
  credit?: string;
  license?: string;
  frame?: { width: number; height: number; index: number };
  idle?: { cycleTicks: number; frames: readonly { index: number; endTick: number }[] };
}

// Import each approved local PNG/WebP explicitly. Unregistered files are not referenced by the app.
export const pokemonArt: Readonly<Partial<Record<PokemonStage, PokemonArtwork>>> = {
  lapras: {
    url: laprasIdle,
    author: 'SpectrumStars',
    source: 'https://github.com/PMDCollab/SpriteCollab/tree/11d476bd8ee1feac936aea967c7f8ef9752b2e23/sprite/0131/0002',
    license: 'https://creativecommons.org/licenses/by-nc/4.0/',
    redistribution: 'approved',
    frame: { width: 48, height: 56, index: 8 },
    // The right-facing row starts at frame 8. Convert PMD frame durations to battle ticks.
    idle: {
      cycleTicks: 27,
      frames: [
        { index: 8, endTick: 13 },
        { index: 9, endTick: 17 },
        { index: 10, endTick: 23 },
        { index: 11, endTick: 27 },
      ],
    },
  },
};

export function getPokemonArtwork(stage: string): PokemonArtwork | undefined {
  return lookup<PokemonArtwork | undefined>(pokemonArt, stage);
}
