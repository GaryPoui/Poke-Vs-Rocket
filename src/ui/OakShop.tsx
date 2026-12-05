import { useRef } from 'react';
import { fieldBattery, thunderStone } from '../game/core/oak-shop.ts';
import type { InventorySummary } from '../game/core/oak-shop.ts';

export interface ShopProps extends InventorySummary {
  buying: boolean;
  notice: string;
  onPurchase: () => void;
}

export function OakShop({ coins, fieldBatteries, buying, notice, onPurchase, stoneUnlocked }: ShopProps & { stoneUnlocked: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  return <>
    <button className="pokedex-button" type="button" onClick={() => dialog.current?.showModal()}>Tienda de Oak</button>
    <dialog ref={dialog} className="pokedex shop" aria-labelledby="oak-title">
      <header>
        <h2 id="oak-title">Tienda del Profesor Oak</h2>
        <form method="dialog"><button type="submit">Cerrar</button></form>
      </header>
      <p className="shop-coins">{coins} monedas</p>
      <ul>
        <li>
          <span className="field-battery" aria-hidden="true">ϟ</span>
          <div>
            <strong>{fieldBattery.name}</strong>
            <p>Equipala antes de la misión para tener una reserva de {fieldBattery.energy} de energía.</p>
            <small>{fieldBatteries} en inventario</small>
          </div>
          <button type="button" disabled={buying || coins < fieldBattery.coins} onClick={onPurchase}>
            Comprar · {fieldBattery.coins} monedas
          </button>
        </li>
      </ul>
      <p className="permanent-item"><strong>{thunderStone.name}</strong>
        <small>{stoneUnlocked ? 'En inventario · Reutilizable para evolucionar a Eevee' : `Ganala en ${thunderStone.missionTitle}`}</small>
      </p>
      {notice && <p role="status">{notice}</p>}
    </dialog>
  </>;
}
