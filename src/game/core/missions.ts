import outpost from '../../../content/levels/kanto-01.json' with { type: 'json' };
import bridge from '../../../content/levels/kanto-02.json' with { type: 'json' };
import nursery from '../../../content/levels/kanto-03.json' with { type: 'json' };
import relay from '../../../content/levels/kanto-04.json' with { type: 'json' };
import { lateKanto } from '../../../content/levels/kanto-05-15.ts';
import type { Level } from './types.ts';

export interface Mission {
  level: Level;
  order: string;
  theme: 'outpost' | 'bridge' | 'nursery' | 'relay';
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
  {
    level: nursery, order: '03', theme: 'nursery', requires: bridge.id,
    briefing: 'Protegé el semillero de Kanto. Los bancales dejan poco espacio en el centro y Rocket prepara una segunda entrada por los extremos.',
    hint: 'Usá los claros entre bancales. Reforzá los extremos antes de la última oleada.',
    duration: '~1½ min',
  },
  {
    level: relay, order: '04', theme: 'relay', requires: nursery.id,
    briefing: 'El Armazón Rocket custodia el repetidor. Lee sus cambios de carril, aprovechá cuando baje el blindaje y usá la reserva del vivero si hace falta.',
    hint: 'Prepará los carriles centrales. Tenés una reserva de 60 de energía por intento.',
    duration: '~1½ min',
  },
  ...lateKanto,
] as const satisfies readonly Mission[];

export function canPlay(mission: Mission, wins: readonly string[]): boolean {
  return mission.requires === undefined || wins.includes(mission.requires);
}
