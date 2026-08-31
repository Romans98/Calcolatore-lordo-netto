export const round2 = (x) => Math.round((x + 1e-9) * 100) / 100;
export const fmt = (n) =>
  n.toLocaleString('it-IT', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €';

/* STEP 1 — CONTRIBUTI INPS (ipotesi: aliquota IVS 9,19% standard,
   soglia aggiuntiva 56.224 €, massimale 122.295 € — Circ. INPS 6/2026) */
const SOGLIA_INPS_ADD = 56224;
const MASSIMALE_INPS = 122295;
export function contributiINPS(ral) {
  if (ral <= SOGLIA_INPS_ADD) return ral * 0.0919;
  if (ral <= MASSIMALE_INPS) return SOGLIA_INPS_ADD * 0.0919 + (ral - SOGLIA_INPS_ADD) * 0.1019;
  return SOGLIA_INPS_ADD * 0.0919 + (MASSIMALE_INPS - SOGLIA_INPS_ADD) * 0.1019;
}

/* STEP 3 — IRPEF LORDA (scaglioni 2026: 23% / 33% / 43%) */
export function irpefLorda(R) {
  if (R <= 28000) return R * 0.23;
  if (R <= 50000) return 6440 + (R - 28000) * 0.33;
  return 13700 + (R - 50000) * 0.43;
}

/* STEP 4 — DETRAZIONE LAVORO DIPENDENTE (art. 13 TUIR, +65 se 25k<R≤35k) */
export function detrazioneLavoro(R) {
  let base;
  if (R <= 15000) base = 1955;
  else if (R <= 28000) base = 1910 + 1190 * (28000 - R) / 13000;
  else if (R <= 50000) base = 1910 * (50000 - R) / 22000;
  else base = 0;
  if (R > 25000 && R <= 35000) base += 65;
  return base;
}

/* STEP 5 — ULTERIORE DETRAZIONE CUNEO (su R, NON su RAL) */
export function ulterioreDetrazioneCuneo(R) {
  if (R <= 20000) return 0;
  if (R <= 32000) return 1000;
  if (R <= 40000) return 1000 * (40000 - R) / 8000;
  return 0;
}

/* STEP 7 — TRATTAMENTO INTEGRATIVO (ex Renzi) */
export function trattamentoIntegrativo(R, irpefLorda, detrazioneLavoro) {
  if (R <= 15000) return irpefLorda > detrazioneLavoro - 75 ? 1200 : 0;
  if (R <= 28000) return detrazioneLavoro > irpefLorda ? Math.min(1200, detrazioneLavoro - irpefLorda) : 0;
  return 0;
}

/* STEP 8 — BONUS CUNEO ESENTE (su R, NON su RAL; si somma al netto) */
export function bonusCuneoEsente(R) {
  if (R <= 8500) return R * 0.071;
  if (R <= 15000) return R * 0.053;
  if (R <= 20000) return R * 0.048;
  return 0;
}

/* ---------------------------------------------------------------------
   CONFIGURAZIONE CITTÀ — addizionali regionale e comunale 2026.
   Milano: verificata nella specifica (l.r. Lombardia 10/2003;
           delibera C.C. Milano 36/2013).
   Roma / Bari: aliquote da tabelle MEF "fiscalità locale" 2026;
           da ricontrollare sul portale MEF prima della consegna.
           L'esenzione comunale NON è franchigia: se superata,
           l'aliquota si applica su tutto R (per tutti e 3 i comuni).
   --------------------------------------------------------------------- */
export const CITTA = {
  milano: {
    label: 'Milano', 
    regione: 'Lombardia',
    scaglioniRegionali: [
      { finoA: 15000, aliquota: 0.0123 },
      { finoA: 28000, aliquota: 0.0158 },
      { finoA: 50000, aliquota: 0.0172 },
      { finoA: Infinity, aliquota: 0.0173 },
    ],
    aliquotaComunale: 0.008, esenzioneComunale: 23000,
  },
  roma: {
    label: 'Roma', 
    regione: 'Lazio',
    scaglioniRegionali: [
      { finoA: 15000, aliquota: 0.0173 },
      { finoA: 28000, aliquota: 0.0273 },
      { finoA: 50000, aliquota: 0.0293 },
      { finoA: Infinity, aliquota: 0.0333 },
    ],
    aliquotaComunale: 0.009, esenzioneComunale: 12000,
  },
  bari: {
    label: 'Bari', 
    regione: 'Puglia',
    scaglioniRegionali: [
      { finoA: 15000, aliquota: 0.0133 },
      { finoA: 28000, aliquota: 0.0213 },
      { finoA: 50000, aliquota: 0.0233 },
      { finoA: Infinity, aliquota: 0.0243 },
    ],
    aliquotaComunale: 0.008, esenzioneComunale: 10000,
  },
};

/* STEP 9 — ADDIZIONALE REGIONALE: progressiva per scaglioni, generica */
export function addizionaleRegionale(R, scaglioni) {
  let imposta = 0, precedente = 0;
  for (const s of scaglioni) {
    if (R <= precedente) break;
    imposta += (Math.min(R, s.finoA) - precedente) * s.aliquota;
    precedente = s.finoA;
  }
  return imposta;
}

/* STEP 10 — ADDIZIONALE COMUNALE */
export function addizionaleComunale(R, citta) {
  if (R <= citta.esenzioneComunale) return 0;
  return R * citta.aliquotaComunale;
}

/* CALCOLO COMPLETO — ipotesi: RAL = imponibile previdenziale e, al netto
   INPS, reddito complessivo IRPEF; arrotondamento al centesimo per voce. */
export function calcola(ral, mensilita, cittaKey = 'milano') {
  const citta = CITTA[cittaKey] || CITTA.milano;
  const inps = round2(contributiINPS(ral));
  const R = round2(ral - inps);
  const irpefL = round2(irpefLorda(R));
  const detrLav = round2(detrazioneLavoro(R));
  const ultDetr = round2(ulterioreDetrazioneCuneo(R));
  const irpefNet = round2(Math.max(0, irpefL - detrLav - ultDetr));
  const trattInt = round2(trattamentoIntegrativo(R, irpefL, detrLav));
  const bonusEs = round2(bonusCuneoEsente(R));
  const addReg = round2(addizionaleRegionale(R, citta.scaglioniRegionali));
  const addCom = round2(addizionaleComunale(R, citta));
  const nettoAnnuale = round2(ral - inps - irpefNet - addReg - addCom + trattInt + bonusEs);
  const nettoMensile = round2(nettoAnnuale / mensilita);
  return {
    inps, R, irpefL, detrLav, ultDetr, irpefNet, trattInt, bonusEs, addReg, addCom,
    nettoAnnuale, nettoMensile,
    cittaKey, label: citta.label, regione: citta.regione, esenzioneComunale: citta.esenzioneComunale,
  };
}