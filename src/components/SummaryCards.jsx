import { round2, fmt } from '../logic/calcolo';

export default function SummaryCards({ esito }) {
  const { inps, irpefNet, addReg, addCom, trattInt, bonusEs, nettoAnnuale, nettoMensile, mensilita } = esito;

  // Il totale trattenuto somma solo le trattenute reali (INPS, IRPEF netta,
  // addizionali). Le voci viola (IRPEF lorda, detrazioni) sono passaggi di
  // calcolo e NON vanno conteggiate, altrimenti si farebbe doppio conteggio.
  const totaleTrattenuto = round2(inps + irpefNet + addReg + addCom);
  const totaleBonus = round2(trattInt + bonusEs);

  return (
    <div className="card">
      <div className="summary">
        <div className="box main">
          <div className="lbl">Netto annuale</div>
          <div className="val">{fmt(nettoAnnuale)}</div>
        </div>
        <div className="box main">
          <div className="lbl">Netto mensile ({mensilita})</div>
          <div className="val">{fmt(nettoMensile)}</div>
        </div>
        <div className="box">
          <div className="lbl">Totale trattenuto</div>
          <div className="val" style={{ color: 'var(--rosso)' }}>{fmt(totaleTrattenuto)}</div>
        </div>
        <div className="box">
          <div className="lbl">Totale bonus</div>
          <div className="val" style={{ color: 'var(--verde)' }}>{fmt(totaleBonus)}</div>
        </div>
      </div>
    </div>
  );
}