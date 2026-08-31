import { fmt } from '../logic/calcolo';

// type: 'trattenuta' (rosso) | 'bonus' (verde) | 'passaggio' (viola) | 'info' (neutro)
function Step({ n, title, desc, amount, value, type, isTotal }) {
  const stepClass = isTotal ? 'step total' : 'step' + (type === 'passaggio' ? ' passaggio' : '');
  const amountClass = isTotal ? 'amount' : 'amount ' + (value === 0 ? 'zero' : type);
  return (
    <li className={stepClass}>
      <div className="dot">{isTotal ? '✓' : n}</div>
      <div className="body">
        <div className="title">{title}</div>
        <div className="desc">{desc}</div>
      </div>
      <div className={amountClass}>{amount}</div>
    </li>
  );
}

export default function Stepper({ esito }) {
  const {
    ral, mensilita, inps, R, irpefL, detrLav, ultDetr, irpefNet,
    trattInt, bonusEs, addReg, addCom, nettoAnnuale, nettoMensile,
  } = esito;

  const passi = [
    {
      title: 'Stipendio lordo annuo (RAL)',
      desc: 'È il tuo stipendio lordo di un anno, prima di tasse e contributi. “RAL” sta per Retribuzione Annua Lorda.',
      amount: fmt(ral), value: ral, type: 'info',
    },
    {
      title: 'Contributi INPS',
      desc: 'Il datore trattiene il 9,19% del lordo per la tua futura pensione e le tutele INPS (malattia, maternità, ecc.).',
      amount: '− ' + fmt(inps), value: inps, type: 'trattenuta',
    },
    {
      title: 'Imponibile fiscale',
      desc: 'È la cifra su cui pagherai le tasse: lordo meno contributi. Da qui in poi tutto si calcola su questo valore.',
      amount: fmt(R), value: R, type: 'passaggio',
    },
    {
      title: 'IRPEF lorda',
      desc: 'La tassa sul reddito delle persone fisiche, calcolata a scaglioni (23%, 33%, 43%): chi guadagna di più paga una percentuale maggiore sulla parte eccedente.',
      amount: '− ' + fmt(irpefL), value: irpefL, type: 'passaggio',
    },
    {
      title: 'Detrazione per lavoro dipendente',
      desc: 'Uno sconto sulle tasse che spetta a chi lavora come dipendente. Riduce l’IRPEF.',
      amount: '+ ' + fmt(detrLav), value: detrLav, type: 'passaggio',
    },
    {
      title: 'Ulteriore detrazione (cuneo fiscale)',
      desc: ultDetr > 0
        ? 'Un aiuto extra sull’IRPEF per i redditi tra 20.000 e 40.000 €.'
        : 'Un aiuto extra per i redditi tra 20.000 e 40.000 €: qui non spetta (reddito fuori fascia).',
      amount: ultDetr > 0 ? '+ ' + fmt(ultDetr) : fmt(0), value: ultDetr, type: 'passaggio',
    },
    {
      title: 'IRPEF netta',
      desc: 'Le tasse sul reddito dopo gli sconti (detrazioni). È quanto paghi davvero allo Stato.',
      amount: '− ' + fmt(irpefNet), value: irpefNet, type: 'trattenuta',
    },
    {
      title: `Addizionale regionale (${esito.regione})`,
      desc: 'Una quota aggiuntiva di tasse che va alla Regione in cui vivi. Ogni Regione ha i suoi scaglioni.',
      amount: '− ' + fmt(addReg), value: addReg, type: 'trattenuta',
    },
    {
      title: `Addizionale comunale (${esito.label})`,
      desc: addCom > 0
        ? `Una quota aggiuntiva di tasse che va al Comune di ${esito.label}.`
        : `Sotto i ${esito.esenzioneComunale.toLocaleString('it-IT')} € di imponibile non è dovuta.`,
      amount: addCom > 0 ? '− ' + fmt(addCom) : fmt(0), value: addCom, type: 'trattenuta',
    },
    {
      title: 'Trattamento integrativo',
      desc: trattInt > 0
        ? 'Un bonus (fino a 100 €/mese) per i redditi bassi: qui ti spetta e si aggiunge al netto.'
        : 'Un bonus per i redditi bassi: in questo caso non spetta.',
      amount: trattInt > 0 ? '+ ' + fmt(trattInt) : fmt(0), value: trattInt, type: 'bonus',
    },
    {
      title: 'Bonus cuneo esente',
      desc: bonusEs > 0
        ? 'Una somma esentasse aggiunta al netto per redditi fino a 20.000 €.'
        : 'Una somma esentasse per redditi fino a 20.000 €: qui non spetta.',
      amount: bonusEs > 0 ? '+ ' + fmt(bonusEs) : fmt(0), value: bonusEs, type: 'bonus',
    },
  ];

  return (
    <div className="card">
      <h2>Come si passa dal lordo al netto</h2>
      <ul className="steps">
        {passi.map((p, i) => <Step key={i} n={i + 1} {...p} />)}
        <Step isTotal title="Netto annuale" desc="Quello che ti resta in un anno dopo tutte le trattenute, inclusi i bonus." amount={fmt(nettoAnnuale)} value={nettoAnnuale} />
        <Step isTotal title="Netto medio mensile" desc={`Netto annuale diviso per le ${mensilita} mensilità che hai scelto.`} amount={fmt(nettoMensile)} value={nettoMensile} />
      </ul>
      <p className="note">
        Le voci in <span className="rosso">rosso</span> sono trattenute reali, quelle in <span className="verde">verde</span> sono
        somme che ricevi in più. Le voci in <span className="viola">viola</span> (su sfondo lilla) sono passaggi di calcolo:
        spiegano come si arriva all’IRPEF netta, ma non vanno sommate a parte, altrimenti la conteresti due volte.
      </p>
    </div>
  );
}