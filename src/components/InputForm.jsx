import { useState } from 'react';

export default function InputForm({ onCalcola }) {
  const [ralInput, setRalInput] = useState('35000');
  const [mensInput, setMensInput] = useState('13');
  const [cittaInput, setCittaInput] = useState('milano');
  const [error, setError] = useState('');

  const handleClick = () => {
    const ral = parseFloat(ralInput);
    const mens = parseFloat(mensInput);
    if (isNaN(ral) || ral < 0) { setError('Inserisci una RAL valida (numero ≥ 0).'); return; }
    if (isNaN(mens) || mens <= 0) { setError('Inserisci un numero di mensilità valido (> 0).'); return; }
    setError('');
    onCalcola(ral, mens, cittaInput);
  };

  const handleKeyDown = (e) => { if (e.key === 'Enter') handleClick(); };

  return (
    <div className="card">
      <div className="input-row">
        <div className="field">
          <label htmlFor="ral">Retribuzione Annua Lorda (RAL) in €</label>
          <input type="number" id="ral" step="1000" min="0" value={ralInput}
            onChange={(e) => setRalInput(e.target.value)}
            onKeyDown={handleKeyDown} placeholder="es. 35000" />
        </div>
        <div className="field" style={{ maxWidth: '160px' }}>
          <label htmlFor="citta">Città</label>
          <select id="citta" value={cittaInput} onChange={(e) => setCittaInput(e.target.value)}>
            <option value="milano">Milano</option>
            <option value="roma">Roma</option>
            <option value="bari">Bari</option>
          </select>
        </div>
        <div className="field" style={{ maxWidth: '140px' }}>
          <label htmlFor="mensilita">Mensilità</label>
          <select id="mensilita" value={mensInput} onChange={(e) => setMensInput(e.target.value)}>
            <option value="12">12</option>
            <option value="13">13</option>
            <option value="14">14</option>
          </select>
        </div>
        <button type="button" onClick={handleClick}>Calcola</button>
      </div>
      {error && <div className="error">{error}</div>}
    </div>
  );
}