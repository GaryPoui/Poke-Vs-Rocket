import outpost from '../../../content/levels/kanto-01.json' with { type: 'json' };
import bridge from '../../../content/levels/kanto-02.json' with { type: 'json' };
import type { Level } from './types.ts';

export interface Mission {
  level: Level;
  order: string;
  theme: 'outpost' | 'bridge';
  briefing: string;
  hint: string;
  duration: string;
  requires?: string;
}

export const missions = [
  {
    level: outpost, order: '01', theme: 'outpost',
    briefing: 'El Equipo Rocket se acerca al puesto de investigación. Desplegá tu equipo y protegé las cinco compuertas.',
    hint: 'Elegí un defensor y tocá una casilla. El carril 3 recibe la primera incursión.',
    duration: '~2 min',
  },
  {
    level: bridge, order: '02', theme: 'bridge', requires: outpost.id,
    briefing: 'Rocket intenta tomar el cruce antes del anochecer. La pasarela central conecta ambas orillas, pero también hay incursiones por los flancos.',
    hint: 'Defendé el paso central y cubrí los flancos desde tierra firme.',
    duration: '~1½ min',
  },
] as const satisfies readonly Mission[];

export function canPlay(mission: Mission, wins: readonly string[]): boolean {
  return mission.requires === undefined || wins.includes(mission.requires);
}
