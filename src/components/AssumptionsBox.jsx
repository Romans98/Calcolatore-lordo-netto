const IPOTESI = [
  'Lavoratore dipendente privato, tempo indeterminato.',
  'Iscritto a previdenza obbligatoria dopo il 31/12/1995 (quindi soggetto al massimale contributivo INPS di 122.295 €).',
  'Addizionali regionale e comunale applicate con le aliquote 2026 della Regione e del Comune della città selezionata nel form (Milano, Roma o Bari).',
  'Nessun familiare a carico.',
  'Nessun altro reddito oltre alla RAL.',
  'Nessuna deduzione/detrazione personale aggiuntiva (mutuo, spese mediche, ecc.).',
  'La RAL coincide con l’imponibile previdenziale e, al netto dell’INPS, con il reddito complessivo IRPEF (non sempre vero nella realtà: fringe benefit, straordinari, welfare).',
  'Aliquota INPS standard 9,19% (dipendente privato “generico”; non universale per ogni categoria).',
  'Tutte le misure sul cuneo fiscale (bonus esente e ulteriore detrazione) sono calcolate sul reddito imponibile, non sulla RAL lorda.',
  'Nessun limite sul range della RAL in input.',
  'Arrotondamento al centesimo su ogni voce, con valori arrotondati usati nei passaggi successivi: scelta necessaria per coincidere al centesimo con gli esempi ufficiali della specifica (e coerente con un cedolino reale).',
  'Accetto solo RAL ≥ 0 e mensilità > 0 (valori negativi o non numerici mostrano un errore).',
];

export default function AssumptionsBox() {
  return (
    <details>
      <summary>Ipotesi e semplificazioni di questo calcolo</summary>
      <div className="content">
        <ul>
          {IPOTESI.map((i, idx) => <li key={idx}>{i}</li>)}
        </ul>
      </div>
    </details>
  );
}