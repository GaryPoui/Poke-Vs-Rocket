export const fieldBattery = {
  name: 'Batería de campo',
  coins: 40,
  energy: 60,
} as const;

export interface InventorySummary {
  coins: number;
  fieldBatteries: number;
}

export type BatteryOperation = 'purchase' | 'equip';

export type BatteryStatus =
  | { outcome: 'completed'; summary: InventorySummary }
  | { outcome: 'insufficient-coins' | 'out-of-stock'; summary: InventorySummary };
