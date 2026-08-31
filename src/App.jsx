import { useState } from 'react';
import InputForm from './components/InputForm';
import SummaryCards from './components/SummaryCards';
import Stepper from './components/Stepper';
import AssumptionsBox from './components/AssumptionsBox';
import { calcola } from './logic/calcolo';

export default function App() {
  const [esito, setEsito] = useState(null);

  const handleCalcola = (ral, mensilita, citta) => {
    setEsito({ ...calcola(ral, mensilita, citta), ral, mensilita });
  };

  return (
    <div className="container">
      <h1>Calcolatore RAL → Stipendio Netto</h1>
      <p className="subtitle">
        Prototipo 2026 · dipendente privato, tempo indeterminato.
        Le addizionali seguono la città selezionata (Milano, Roma o Bari).
        Stima indicativa, non sostituisce una busta paga reale.
      </p>
      <InputForm onCalcola={handleCalcola} />
      {esito && (
        <>
          <SummaryCards esito={esito} />
          <Stepper esito={esito} />
        </>
      )}
      <AssumptionsBox />
    </div>
  );
}