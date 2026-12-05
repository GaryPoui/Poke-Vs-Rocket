import { TICKS_PER_SECOND } from '../../src/game/core/types.ts';
import type { Level } from '../../src/game/core/types.ts';

type Enemy = 'scout' | 'runner' | 'guard' | 'saboteur' | 'command-rig';
type Incursion = readonly [second: number, lane: number, enemy: Enemy];
type Wave = readonly [announcement: number, ...arrivals: Incursion[]];

interface MissionRecipe {
  title: string;
  theme: 'outpost' | 'bridge' | 'nursery' | 'relay';
  energy: number;
  coins: number;
  briefing: string;
  hint: string;
  blocked?: readonly (readonly [lane: number, column: number])[];
  encounter?: readonly [second: number, lane: number, enemy: 'messenger' | 'courier' | 'interferer'];
  firstWinTokens?: number;
  waves: readonly Wave[];
}

const river = [1, 2, 4, 5].flatMap((lane) => [3, 4, 5].map((column) => [lane, column] as const));

const segment: readonly MissionRecipe[] = [
  {
    title: 'Ruta de grava', theme: 'outpost', energy: 210, coins: 135,
    briefing: 'Una patrulla acorazada baja por la ruta. Las plataformas de carga dejan huecos en la defensa.',
    hint: 'Concentrá dos atacantes en el carril central antes de que llegue la armadura.',
    blocked: [[2, 4], [3, 6], [4, 4]],
    waves: [
      [5, [8, 3, 'guard'], [15, 3, 'scout']],
      [23, [26, 2, 'runner'], [31, 3, 'guard'], [36, 4, 'runner']],
      [46, [49, 2, 'scout'], [52, 3, 'guard'], [56, 4, 'guard'], [62, 3, 'guard']],
    ],
  },
  {
    title: 'Tramo inundado', theme: 'bridge', energy: 220, coins: 140,
    briefing: 'La crecida cubrió cuatro carriles. El paso central sigue abierto y las orillas son seguras para desplegar.',
    hint: 'Usá tierra firme en las orillas para frenar a los corredores.',
    blocked: river,
    waves: [
      [5, [8, 1, 'runner'], [12, 5, 'runner'], [16, 3, 'guard']],
      [25, [28, 5, 'scout'], [31, 1, 'scout'], [34, 3, 'scout']],
      [46, [49, 1, 'guard'], [52, 5, 'guard'], [55, 3, 'runner'], [61, 1, 'runner']],
    ],
  },
  {
    title: 'Cruce nocturno', theme: 'relay', energy: 230, coins: 145,
    encounter: [38, 4, 'messenger'], firstWinTokens: 1,
    briefing: 'Rocket avanza de noche y cambia el ritmo entre incursiones rápidas y grupos lentos.',
    hint: 'Los avisos de la derecha te indican qué carril se activa antes.',
    blocked: [[1, 6], [2, 4], [4, 4], [5, 6]],
    waves: [
      [4, [7, 2, 'runner'], [9, 4, 'runner'], [17, 2, 'scout']],
      [24, [27, 4, 'guard'], [32, 3, 'saboteur'], [36, 3, 'scout']],
      [45, [48, 1, 'runner'], [49, 5, 'runner'], [53, 3, 'guard'], [56, 4, 'saboteur'], [61, 2, 'guard']],
    ],
  },
  {
    title: 'Depósito sitiado', theme: 'nursery', energy: 240, coins: 150,
    briefing: 'Las cajas protegen el centro por ahora. Los caminos exteriores quedan expuestos a ataques simultáneos.',
    hint: 'Prepará ambos extremos desde el inicio. La segunda oleada llega por dentro.',
    blocked: [[2, 5], [3, 3], [3, 4], [3, 5], [4, 5]],
    waves: [
      [5, [8, 1, 'guard'], [8, 5, 'guard'], [15, 5, 'runner']],
      [24, [27, 2, 'scout'], [30, 4, 'runner'], [39, 1, 'saboteur']],
      [48, [51, 5, 'guard'], [54, 1, 'guard'], [55, 4, 'guard'], [60, 2, 'saboteur'], [65, 5, 'runner']],
    ],
  },
  {
    title: 'Canal de carga', theme: 'bridge', energy: 250, coins: 155,
    encounter: [42, 3, 'courier'],
    briefing: 'Un convoy cruza el canal. El primer corredor distrae mientras la carga blindada entra por el puente.',
    hint: 'Cuidá el centro, pero reservá energía para el flanco que se anuncia después.',
    blocked: river,
    waves: [
      [4, [7, 5, 'runner'], [11, 3, 'guard'], [16, 3, 'guard']],
      [26, [29, 1, 'saboteur'], [33, 5, 'guard'], [39, 1, 'runner']],
      [47, [50, 3, 'guard'], [52, 3, 'guard'], [55, 5, 'saboteur'], [61, 1, 'guard'], [64, 3, 'runner']],
    ],
  },
  {
    title: 'Túnel de servicio', theme: 'relay', energy: 245, coins: 160,
    briefing: 'Las barreras del corredor de mantenimiento limitan las posiciones. Los saboteadores causan daño rápido al trabar una unidad.',
    hint: 'Colocá atacantes por detrás de tus bloqueadores.',
    blocked: [[1, 5], [2, 6], [3, 4], [3, 5], [4, 6], [5, 5]],
    waves: [
      [5, [8, 2, 'saboteur'], [12, 4, 'saboteur'], [18, 3, 'scout']],
      [27, [30, 2, 'guard'], [34, 4, 'guard'], [39, 3, 'runner']],
      [47, [50, 3, 'guard'], [52, 2, 'saboteur'], [52, 4, 'saboteur'], [60, 3, 'guard'], [65, 4, 'runner']],
    ],
  },
  {
    title: 'Cota del viento', theme: 'outpost', energy: 250, coins: 165,
    briefing: 'En la subida del mirador, los corredores aprovechan las rutas despejadas mientras el centro marcha lento.',
    hint: 'Cubrir un solo extremo deja el camino libre en el otro.',
    blocked: [[1, 4], [2, 6], [4, 6], [5, 4]],
    waves: [
      [4, [7, 1, 'runner'], [9, 5, 'runner'], [15, 1, 'runner'], [16, 5, 'runner']],
      [25, [28, 3, 'guard'], [32, 2, 'runner'], [36, 4, 'runner']],
      [46, [49, 1, 'guard'], [49, 5, 'guard'], [55, 2, 'runner'], [58, 4, 'saboteur'], [63, 3, 'guard']],
    ],
  },
  {
    title: 'Señales falsas', theme: 'relay', energy: 245, coins: 170,
    encounter: [40, 2, 'interferer'],
    briefing: 'Las incursiones por turnos intentan arrastrar todos tus recursos a un solo carril. La última señal ya no viene sola.',
    hint: 'Atendé el carril anunciado y guardá energía para responder a dos amenazas juntas.',
    blocked: [[2, 4], [3, 6], [4, 4]],
    waves: [
      [5, [8, 3, 'scout'], [14, 1, 'saboteur'], [18, 4, 'runner']],
      [27, [30, 4, 'guard'], [35, 2, 'saboteur'], [38, 5, 'scout']],
      [47, [50, 1, 'guard'], [50, 2, 'runner'], [50, 3, 'saboteur'], [55, 5, 'guard'], [60, 3, 'guard']],
    ],
  },
  {
    title: 'El patio interior', theme: 'nursery', energy: 265, coins: 175,
    briefing: 'Defendé las dos alas del patio entre depósitos. El espacio central es limitado para un frente largo.',
    hint: 'Fortalecé los carriles 2 y 4 antes de que empiecen los ataques en paralelo.',
    blocked: [[2, 6], [3, 3], [3, 5], [4, 6]],
    waves: [
      [4, [7, 2, 'guard'], [7, 4, 'guard'], [16, 2, 'runner']],
      [24, [27, 4, 'saboteur'], [29, 3, 'guard'], [34, 2, 'guard'], [38, 4, 'scout']],
      [47, [50, 2, 'guard'], [50, 4, 'guard'], [54, 3, 'saboteur'], [57, 2, 'runner'], [60, 4, 'runner'], [65, 3, 'guard']],
    ],
  },
  {
    title: 'Punto de enlace', theme: 'relay', energy: 270, coins: 180,
    briefing: 'Rocket combina corredores, armaduras y saboteadores para abrir paso a su último vehículo.',
    hint: 'Las cinco rutas se activarán. Conservá defensas en las anteriores cuando avance la oleada.',
    blocked: [[1, 5], [3, 6], [5, 5]],
    waves: [
      [4, [7, 2, 'runner'], [11, 3, 'guard'], [15, 4, 'saboteur']],
      [23, [26, 1, 'guard'], [28, 5, 'guard'], [32, 3, 'saboteur'], [39, 2, 'guard']],
      [48, [51, 5, 'runner'], [52, 1, 'runner'], [54, 2, 'saboteur'], [56, 3, 'guard'], [58, 4, 'guard'], [66, 3, 'guard']],
    ],
  },
  {
    title: 'La última frecuencia', theme: 'relay', energy: 360, coins: 250,
    briefing: 'El Equipo Rocket intenta escapar con el control de las antenas. Un armazón de mando recorre los carriles centrales con una escolta.',
    hint: 'Mantené fuego en los tres carriles centrales y frená los flancos antes de que aparezca el jefe.',
    blocked: [[1, 4], [2, 6], [3, 7], [4, 6], [5, 4]],
    waves: [
      [4, [7, 2, 'guard'], [10, 4, 'guard'], [14, 3, 'saboteur'], [18, 2, 'runner']],
      [25, [28, 1, 'runner'], [29, 5, 'runner'], [34, 2, 'guard'], [36, 4, 'guard'], [42, 3, 'guard']],
      [50, [53, 3, 'command-rig'], [55, 5, 'saboteur'], [58, 1, 'saboteur'], [61, 2, 'scout'], [66, 4, 'scout']],
    ],
  },
];

export const lateKanto = segment.map((mission, index) => {
  const order = String(index + 5).padStart(2, '0');
  const level: Level = {
    id: `kanto-${order}`,
    title: mission.title,
    version: 3,
    lanes: 5,
    columns: 8,
    initialEnergy: mission.energy,
    passiveEnergy: { amount: 15, every: 100 },
    rewardCoins: mission.coins,
    ...(mission.firstWinTokens === undefined ? {} : { firstWinTokens: mission.firstWinTokens }),
    ...(mission.encounter ? { encounter: {
      at: mission.encounter[0] * TICKS_PER_SECOND, lane: mission.encounter[1] - 1,
      enemy: mission.encounter[2], chance: 800, duration: 180,
    } } : {}),
    blockedCells: (mission.blocked ?? []).map(([lane, col]) => ({ lane: lane - 1, col: col - 1 })),
    waves: mission.waves.map(([announcement, ...arrivals]) => ({
      announceAt: announcement * TICKS_PER_SECOND,
      spawns: arrivals.map(([second, lane, enemy]) => ({ at: second * TICKS_PER_SECOND, lane: lane - 1, enemy })),
    })),
  };
  return {
    level, order, theme: mission.theme, briefing: mission.briefing, hint: mission.hint,
    requires: `kanto-${String(index + 4).padStart(2, '0')}`,
    duration: '~1½ min',
  };
});
