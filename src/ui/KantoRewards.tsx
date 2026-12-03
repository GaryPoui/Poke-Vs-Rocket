import { useRef } from 'react';
import { duplicateCoins, guaranteeAfter, kantoPrizes } from '../game/core/field-rewards.ts';
import type { RewardsSummary } from '../game/core/field-rewards.ts';

export interface RewardsProps extends RewardsSummary {
  drawing: boolean;
  notice: string;
  onDraw: () => void;
}

export function KantoRewards({ tokens, misses, drawing, notice, onDraw }: RewardsProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const guaranteed = misses >= guaranteeAfter - 1;
  return <>
    <button className="pokedex-button" type="button" onClick={() => dialog.current?.showModal()}>Fichas · {tokens}</button>
    <dialog ref={dialog} className="pokedex rewards" aria-labelledby="rewards-title">
      <header>
        <h2 id="rewards-title">Recompensas de Kanto</h2>
        <form method="dialog"><button type="submit">Cerrar</button></form>
      </header>
      <p>Usá fichas ganadas en Kanto. Un Eevee duplicado se convierte en {duplicateCoins} monedas.</p>
      <ul>
        {kantoPrizes.map(({ prize, label, weight }) => <li key={prize}>
          <span aria-hidden="true">◆</span><strong>{label}</strong>
          <span>{guaranteed ? (prize === 'eevee' ? 100 : 0) : weight / 100}%</span>
        </li>)}
      </ul>
      <p>{guaranteed ? 'Eevee garantizado en este sorteo.' : `Garantía de Eevee en hasta ${guaranteeAfter - misses} sorteos.`}</p>
      <button className="primary" type="button" disabled={tokens < 1 || drawing} onClick={onDraw}>Sortear · 1 ficha</button>
      {notice && <p role="status">{notice}</p>}
    </dialog>
  </>;
}
