export const fieldBattery = {
  name: 'Batería de campo',
  coins: 40,
  energy: 60,
} as const;

export const thunderStone = {
  id: 'thunder-stone',
  name: 'Piedra Trueno',
  missionId: 'kanto-10',
  missionTitle: 'Túnel de servicio',
} as const;

export interface InventorySummary {
  coins: number;
  fieldBatteries: number;
}

export type BatteryOperation = 'purchase' | 'equip';

export type BatteryStatus =
  | { outcome: 'completed'; summary: InventorySummary }
  | { outcome: 'insufficient-coins' | 'out-of-stock'; summary: InventorySummary };
