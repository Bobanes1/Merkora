/**
 * Pure-TS Economics & Accounting Lab Engines:
 *  A) Double-entry bookkeeping, T-accounts, Balance Sheet Scale & Profit-vs-Cash (ENG-STEM-03)
 *  B) Microeconomics Supply/Demand Equilibrium, Tax Incidence, Price Controls & Welfare/DWL (ENG-STEM-07)
 * 100 % offline, zero DOM/React dependencies.
 */

/* ============================================================================
   A) DOPPELTE BUCHFÜHRUNG & BILANZ-WAAGE (LEDGER ENGINE)
   ============================================================================ */

export type AccountCategory = 'aktiva' | 'passiva' | 'aufwand' | 'ertrag';

export type AccountId =
  | 'bank'
  | 'kasse'
  | 'maschinen'
  | 'forderungen'
  | 'waren'
  | 'eigenkapital'
  | 'verbindlichkeiten'
  | 'darlehen'
  | 'umsatz'
  | 'materialaufwand'
  | 'abschreibung'
  | 'personalaufwand';

export type AccountDef = {
  id: string;
  label: string;
  category: AccountCategory;
  isCash?: boolean;
  description: string;
};

export type BookingEntry = {
  id: string;
  debit: string;
  credit: string;
  amount: number;
  description?: string;
};

export type TAccountRow = {
  counterAccount: string;
  counterLabel: string;
  amount: number;
  description?: string;
};

export type TAccountView = {
  id: string;
  label: string;
  category: AccountCategory;
  isCash?: boolean;
  opening: number;
  debitEntries: TAccountRow[];
  creditEntries: TAccountRow[];
  debitTotal: number;
  creditTotal: number;
  balance: number;
  balanceSide: 'soll' | 'haben';
};

export type LedgerState = {
  accounts: Record<string, AccountDef>;
  openingBalances: Record<string, number>;
  balances: Record<string, number>;
  bookings: BookingEntry[];
};

export type BilanzChangeType =
  | 'initial'
  | 'aktivtausch'
  | 'passivtausch'
  | 'aktiv-passiv-mehrung'
  | 'aktiv-passiv-minderung'
  | 'erfolgswirksam';

export type LedgerSummary = {
  aktivaTotal: number;
  passivaTotal: number;
  fremdkapital: number;
  eigenkapitalStart: number;
  eigenkapitalEnde: number;
  ertragTotal: number;
  aufwandTotal: number;
  profit: number;
  cash: number;
  cashStart: number;
  cashDelta: number;
  diff: number;
  balanced: boolean;
  tiltDeg: number;
  bilanzChangeType: BilanzChangeType;
  tAccounts: TAccountView[];
  lastInsight: string;
};

export type LedgerCase = {
  id: string;
  title: string;
  prompt: string;
  expectedDebit: string;
  expectedCredit: string;
  expectedAmount: number;
  hint?: string;
  explanation: string;
};

export const STANDARD_ACCOUNTS: Record<AccountId, AccountDef> = {
  // Aktiva (Vermögen)
  bank: {
    id: 'bank',
    label: 'Bank',
    category: 'aktiva',
    isCash: true,
    description: 'Guthaben auf dem Geschäftskonto (liquide Mittel / Cash).',
  },
  kasse: {
    id: 'kasse',
    label: 'Kasse',
    category: 'aktiva',
    isCash: true,
    description: 'Bargeldbestand (liquide Mittel / Cash).',
  },
  maschinen: {
    id: 'maschinen',
    label: 'Maschinen',
    category: 'aktiva',
    description: 'Anlagevermögen — wird planmäßig abgeschrieben.',
  },
  forderungen: {
    id: 'forderungen',
    label: 'Forderungen',
    category: 'aktiva',
    description: 'Offene Kundenrechnungen (noch kein Cash-Eingang!).',
  },
  waren: {
    id: 'waren',
    label: 'Waren',
    category: 'aktiva',
    description: 'Vorräte / Handelswaren im Lager.',
  },
  // Passiva (Kapital)
  eigenkapital: {
    id: 'eigenkapital',
    label: 'Eigenkapital',
    category: 'passiva',
    description: 'Mittel der Eigentümer; nimmt Gewinn/Verlust aus der GuV auf.',
  },
  verbindlichkeiten: {
    id: 'verbindlichkeiten',
    label: 'Verbindlichkeiten',
    category: 'passiva',
    description: 'Offene Lieferantenrechnungen (kurzfristiges Fremdkapital).',
  },
  darlehen: {
    id: 'darlehen',
    label: 'Darlehen',
    category: 'passiva',
    description: 'Bankkredite (langfristiges Fremdkapital).',
  },
  // Ertrag & Aufwand (GuV)
  umsatz: {
    id: 'umsatz',
    label: 'Umsatz',
    category: 'ertrag',
    description: 'Erlöse aus Verkäufen (Ertragskonto → steigert Gewinn).',
  },
  materialaufwand: {
    id: 'materialaufwand',
    label: 'Materialaufwand',
    category: 'aufwand',
    description: 'Verbrauch von Rohstoffen/Waren (Aufwand → senkt Gewinn).',
  },
  abschreibung: {
    id: 'abschreibung',
    label: 'Abschreibung',
    category: 'aufwand',
    description: 'Wertverlust von Anlagen (senkt Gewinn, aber NICHT den Cash!).',
  },
  personalaufwand: {
    id: 'personalaufwand',
    label: 'Personalaufwand',
    category: 'aufwand',
    description: 'Löhne und Gehälter (Aufwand → senkt Gewinn).',
  },
};

export const DEFAULT_LEDGER_BALANCES: Record<AccountId, number> = {
  bank: 25000,
  kasse: 5000,
  maschinen: 50000,
  forderungen: 5000,
  waren: 15000,
  eigenkapital: 60000,
  verbindlichkeiten: 10000,
  darlehen: 30000,
  umsatz: 0,
  materialaufwand: 0,
  abschreibung: 0,
  personalaufwand: 0,
};

export const DEFAULT_LEDGER_CASES: LedgerCase[] = [
  {
    id: 'abschreibung',
    title: '1. Abschreibung einer Maschine',
    prompt: 'Eine Maschine verliert planmäßig 2.000 € an Wert. Buche die Abschreibung.',
    expectedDebit: 'abschreibung',
    expectedCredit: 'maschinen',
    expectedAmount: 2000,
    hint: 'Aufwand im Soll, Anlagekonto (Aktiva) im Haben.',
    explanation: 'Abschreibung an Maschinen (2.000 €): Gewinn sinkt um 2.000 €, doch der Cashbestand bleibt unverändert!',
  },
  {
    id: 'verkauf-ziel',
    title: '2. Warenverkauf auf Ziel',
    prompt: 'Du verkaufst Waren auf Rechnung (Zahlungsziel 30 Tage) für 4.000 €.',
    expectedDebit: 'forderungen',
    expectedCredit: 'umsatz',
    expectedAmount: 4000,
    hint: 'Der Kunde zahlt erst später → Forderungen steigen im Soll, Umsatz im Haben.',
    explanation: 'Forderungen an Umsatz (4.000 €): Gewinn steigt sofort um 4.000 €, obwohl noch kein Euro auf dem Bankkonto ist!',
  },
  {
    id: 'kundenzahlung',
    title: '3. Kunde begleicht Rechnung',
    prompt: 'Der Kunde überweist die offenen 4.000 € auf dein Bankkonto.',
    expectedDebit: 'bank',
    expectedCredit: 'forderungen',
    expectedAmount: 4000,
    hint: 'Aktivtausch: Bank steigt im Soll, Forderungen sinken im Haben.',
    explanation: 'Bank an Forderungen (4.000 €): Reiner Aktivtausch — Cash steigt um 4.000 €, aber der Gewinn ändert sich nicht mehr.',
  },
  {
    id: 'wareneinkauf-ziel',
    title: '4. Wareneinkauf auf Ziel',
    prompt: 'Du kaufst Handelswaren für 3.000 € auf Rechnung beim Lieferanten.',
    expectedDebit: 'waren',
    expectedCredit: 'verbindlichkeiten',
    expectedAmount: 3000,
    hint: 'Aktiv-Passiv-Mehrung: Waren im Soll, Verbindlichkeiten im Haben.',
    explanation: 'Waren an Verbindlichkeiten (3.000 €): Bilanzsumme verlängert sich auf beiden Seiten um 3.000 €.',
  },
  {
    id: 'gehaelter',
    title: '5. Gehaltszahlung per Bank',
    prompt: 'Die monatlichen Gehälter von 3.500 € werden vom Bankkonto überwiesen.',
    expectedDebit: 'personalaufwand',
    expectedCredit: 'bank',
    expectedAmount: 3500,
    hint: 'Personalaufwand im Soll, Bankabgang im Haben.',
    explanation: 'Personalaufwand an Bank (3.500 €): Hier sinken sowohl Gewinn (GuV) als auch Cash um 3.500 €.',
  },
  {
    id: 'barabhebung',
    title: '6. Barabhebung für die Kasse',
    prompt: 'Du hebst 1.000 € vom Bankkonto ab und legst das Bargeld in die Kasse.',
    expectedDebit: 'kasse',
    expectedCredit: 'bank',
    expectedAmount: 1000,
    hint: 'Kasse nimmt zu (Soll), Bank nimmt ab (Haben).',
    explanation: 'Kasse an Bank (1.000 €): Aktivtausch zwischen zwei Cash-Konten — weder Gewinn noch Gesamt-Cash ändern sich.',
  },
];

function isDebitNormal(cat: AccountCategory): boolean {
  return cat === 'aktiva' || cat === 'aufwand';
}

export function createLedgerState(initialBalances?: Partial<Record<string, number>>): LedgerState {
  const accounts: Record<string, AccountDef> = { ...STANDARD_ACCOUNTS };
  const openingBalances: Record<string, number> = { ...DEFAULT_LEDGER_BALANCES };
  if (initialBalances) {
    // If custom initial balances are passed, start from 0 for unspecified balance accounts unless partial override makes sense
    const hasExplicitBalanceAccounts = Object.keys(initialBalances).length > 0;
    if (hasExplicitBalanceAccounts) {
      for (const [k, v] of Object.entries(initialBalances)) {
        if (typeof v !== 'number' || !Number.isFinite(v)) continue;
        openingBalances[k] = v;
        if (!accounts[k]) {
          accounts[k] = {
            id: k,
            label: k.charAt(0).toUpperCase() + k.slice(1),
            category: 'aktiva',
            description: 'Benutzerdefiniertes Konto.',
          };
        }
      }
    }
  }
  return {
    accounts,
    openingBalances: { ...openingBalances },
    balances: { ...openingBalances },
    bookings: [],
  };
}

function classifyBooking(debitAcc: AccountDef, creditAcc: AccountDef): BilanzChangeType {
  if (
    debitAcc.category === 'aufwand' ||
    debitAcc.category === 'ertrag' ||
    creditAcc.category === 'aufwand' ||
    creditAcc.category === 'ertrag'
  ) {
    return 'erfolgswirksam';
  }
  if (debitAcc.category === 'aktiva' && creditAcc.category === 'aktiva') return 'aktivtausch';
  if (debitAcc.category === 'passiva' && creditAcc.category === 'passiva') return 'passivtausch';
  if (debitAcc.category === 'aktiva' && creditAcc.category === 'passiva') return 'aktiv-passiv-mehrung';
  return 'aktiv-passiv-minderung';
}

function buildBookingInsight(booking: BookingEntry, debitAcc: AccountDef, creditAcc: AccountDef, changeType: BilanzChangeType): string {
  const amt = `${booking.amount.toLocaleString('de-DE')} €`;
  const cashDebit = Boolean(debitAcc.isCash);
  const cashCredit = Boolean(creditAcc.isCash);
  const profitImpact =
    (creditAcc.category === 'ertrag' ? booking.amount : 0) -
    (debitAcc.category === 'ertrag' ? booking.amount : 0) -
    (debitAcc.category === 'aufwand' ? booking.amount : 0) +
    (creditAcc.category === 'aufwand' ? booking.amount : 0);
  const cashImpact = (cashDebit ? booking.amount : 0) - (cashCredit ? booking.amount : 0);

  if (debitAcc.id === 'abschreibung' && cashImpact === 0) {
    return `Klassiker: Abschreibung (${amt}) senkt den Gewinn (GuV −${amt}), aber Cash (Bank + Kasse) bleibt unverändert!`;
  }
  if (profitImpact > 0 && cashImpact === 0) {
    return `Erfolgswirksam ohne Cashflow: Gewinn steigt um +${amt}, doch Cash (Bank + Kasse) bleibt unverändert.`;
  }
  if (profitImpact < 0 && cashImpact === 0) {
    return `Aufwand ohne Cash-Abfluss: Gewinn sinkt um −${amt}, Cash bleibt unverändert.`;
  }
  if (profitImpact === 0 && cashImpact !== 0) {
    const dir = cashImpact > 0 ? `+${amt}` : `−${amt}`;
    return `Erfolgsneutraler Cashflow (${changeType}): Cash ändert sich um ${dir}, der Gewinn (GuV) bleibt unverändert.`;
  }
  if (profitImpact !== 0 && cashImpact !== 0) {
    const pDir = profitImpact > 0 ? `+${amt}` : `−${amt}`;
    const cDir = cashImpact > 0 ? `+${amt}` : `−${amt}`;
    return `Erfolgs- & cashwirksam: Gewinn ${pDir} und Cash ${cDir} — die Bilanz-Waage bleibt im Gleichgewicht.`;
  }
  return `${debitAcc.label} an ${creditAcc.label} (${amt}): ${changeType} — Gewinn und Cash bleiben unverändert.`;
}

export function summarizeLedger(state: LedgerState): LedgerSummary {
  const accList = Object.values(state.accounts);

  // Build T-accounts
  const tAccounts: TAccountView[] = accList.map((acc) => {
    const opening = state.openingBalances[acc.id] ?? 0;
    const debitEntries: TAccountRow[] = [];
    const creditEntries: TAccountRow[] = [];
    for (const b of state.bookings) {
      if (b.debit === acc.id) {
        debitEntries.push({
          counterAccount: b.credit,
          counterLabel: state.accounts[b.credit]?.label ?? b.credit,
          amount: b.amount,
          description: b.description,
        });
      }
      if (b.credit === acc.id) {
        creditEntries.push({
          counterAccount: b.debit,
          counterLabel: state.accounts[b.debit]?.label ?? b.debit,
          amount: b.amount,
          description: b.description,
        });
      }
    }
    const debitNormal = isDebitNormal(acc.category);
    const debitSum = (debitNormal ? opening : 0) + debitEntries.reduce((s, r) => s + r.amount, 0);
    const creditSum = (!debitNormal ? opening : 0) + creditEntries.reduce((s, r) => s + r.amount, 0);
    const balance = debitNormal ? debitSum - creditSum : creditSum - debitSum;
    const balanceSide: 'soll' | 'haben' = debitSum >= creditSum ? 'soll' : 'haben';

    return {
      id: acc.id,
      label: acc.label,
      category: acc.category,
      isCash: acc.isCash,
      opening,
      debitEntries,
      creditEntries,
      debitTotal: debitSum,
      creditTotal: creditSum,
      balance,
      balanceSide,
    };
  });

  let aktivaTotal = 0;
  let eigenkapitalStart = 0;
  let fremdkapital = 0;
  let ertragTotal = 0;
  let aufwandTotal = 0;
  let cash = 0;
  let cashStart = 0;

  for (const acc of accList) {
    const bal = state.balances[acc.id] ?? 0;
    const open = state.openingBalances[acc.id] ?? 0;
    if (acc.category === 'aktiva') aktivaTotal += bal;
    if (acc.category === 'passiva') {
      if (acc.id === 'eigenkapital') eigenkapitalStart += bal;
      else fremdkapital += bal;
    }
    if (acc.category === 'ertrag') ertragTotal += bal;
    if (acc.category === 'aufwand') aufwandTotal += bal;
    if (acc.isCash) {
      cash += bal;
      cashStart += open;
    }
  }

  const profit = ertragTotal - aufwandTotal;
  const eigenkapitalEnde = eigenkapitalStart + profit;
  const passivaTotal = eigenkapitalEnde + fremdkapital;
  const diff = aktivaTotal - passivaTotal;
  const balanced = Math.abs(diff) < 0.01;
  const scale = Math.max(1000, Math.abs(aktivaTotal), Math.abs(passivaTotal));
  // Positive diff (Aktiva > Passiva) tilts beam down on left (negative angle)
  const tiltDeg = balanced ? 0 : Math.max(-14, Math.min(14, (-diff / scale) * 45));

  const last = state.bookings[state.bookings.length - 1];
  let bilanzChangeType: BilanzChangeType = 'initial';
  let lastInsight = 'Eröffnungsbilanz im Gleichgewicht (Aktiva = Passiva). Wähle einen Buchungssatz oder Geschäftsfall!';
  if (last) {
    const dAcc = state.accounts[last.debit];
    const cAcc = state.accounts[last.credit];
    if (dAcc && cAcc) {
      bilanzChangeType = classifyBooking(dAcc, cAcc);
      lastInsight = buildBookingInsight(last, dAcc, cAcc, bilanzChangeType);
    }
  } else if (!balanced) {
    lastInsight = `Achtung: Bilanz-Ungleichgewicht von ${Math.abs(diff).toLocaleString('de-DE')} €!`;
  }

  return {
    aktivaTotal,
    passivaTotal,
    fremdkapital,
    eigenkapitalStart,
    eigenkapitalEnde,
    ertragTotal,
    aufwandTotal,
    profit,
    cash,
    cashStart,
    cashDelta: cash - cashStart,
    diff,
    balanced,
    tiltDeg,
    bilanzChangeType,
    tAccounts,
    lastInsight,
  };
}

export function applyBooking(
  state: LedgerState,
  input: { debit: string; credit: string; amount: number; description?: string },
): { state: LedgerState; summary: LedgerSummary; error?: string } {
  const { debit, credit, amount, description } = input;
  if (!Number.isFinite(amount) || amount <= 0) {
    return { state, summary: summarizeLedger(state), error: 'Bitte einen Betrag größer als 0 € eingeben.' };
  }
  if (debit === credit) {
    return { state, summary: summarizeLedger(state), error: 'Soll- und Haben-Konto müssen unterschiedlich sein.' };
  }
  const debitAcc = state.accounts[debit];
  const creditAcc = state.accounts[credit];
  if (!debitAcc || !creditAcc) {
    return { state, summary: summarizeLedger(state), error: 'Unbekanntes Konto ausgewählt.' };
  }

  const nextBalances = { ...state.balances };
  const debitDelta = isDebitNormal(debitAcc.category) ? amount : -amount;
  const creditDelta = isDebitNormal(creditAcc.category) ? -amount : amount;
  nextBalances[debit] = (nextBalances[debit] ?? 0) + debitDelta;
  nextBalances[credit] = (nextBalances[credit] ?? 0) + creditDelta;

  const entry: BookingEntry = {
    id: `b-${state.bookings.length + 1}-${Date.now()}`,
    debit,
    credit,
    amount,
    description,
  };

  const nextState: LedgerState = {
    ...state,
    balances: nextBalances,
    bookings: [...state.bookings, entry],
  };

  return { state: nextState, summary: summarizeLedger(nextState) };
}

export function checkLedgerCase(
  booking: { debit: string; credit: string; amount: number },
  target: LedgerCase,
): { ok: boolean; feedback: string } {
  const debitOk = booking.debit === target.expectedDebit;
  const creditOk = booking.credit === target.expectedCredit;
  const amountOk = Math.abs(booking.amount - target.expectedAmount) < 0.01;
  if (debitOk && creditOk && amountOk) {
    return { ok: true, feedback: `Richtig gebucht! ${target.explanation}` };
  }
  if (booking.debit === target.expectedCredit && booking.credit === target.expectedDebit) {
    return { ok: false, feedback: 'Soll und Haben sind vertauscht! Prüfe, welches Konto auf der Soll-Seite zunimmt.' };
  }
  const issues: string[] = [];
  if (!debitOk) issues.push('Soll-Konto prüfen');
  if (!creditOk) issues.push('Haben-Konto prüfen');
  if (!amountOk) issues.push(`Betrag prüfen (erwartet: ${target.expectedAmount.toLocaleString('de-DE')} €)`);
  return { ok: false, feedback: `Noch nicht ganz: ${issues.join(' · ')}.` };
}

/* ============================================================================
   B) VWL-MARKT-, STEUER- & WOHLFAHRTS-LABOR (MARKET ENGINE)
   ============================================================================ */

export type MarketParams = {
  /** Demand P_D(Q) = a - b*Q */
  demand: [number, number];
  /** Supply P_S(Q) = c + d*Q */
  supply: [number, number];
  /** Additive vertical shift on demand intercept a */
  demandShift?: number;
  /** Additive vertical shift on supply intercept c */
  supplyShift?: number;
  /** Unit excise tax (Mengensteuer t >= 0) */
  tax?: number;
  /** Price ceiling (Höchstpreis / Preisdeckel) */
  priceCap?: number | null;
  /** Price floor (Mindestpreis / Mindestlohn) */
  priceFloor?: number | null;
};

export type MarketSolution = {
  a: number;
  b: number;
  c: number;
  d: number;
  eqQ: number;
  eqP: number;
  qTraded: number;
  pBuyer: number;
  pSeller: number;
  tax: number;
  consumerSurplus: number;
  producerSurplus: number;
  taxRevenue: number;
  totalWelfare: number;
  freeWelfare: number;
  deadweightLoss: number;
  excessDemand: number;
  excessSupply: number;
  bindingCap: boolean;
  bindingFloor: boolean;
  consumerTaxShare: number;
  producerTaxShare: number;
  qDemandAtPrice: number;
  qSupplyAtPrice: number;
  maxQ: number;
  maxP: number;
};

export type MarketGoal = {
  metric:
    | 'eqP'
    | 'eqQ'
    | 'qTraded'
    | 'pBuyer'
    | 'pSeller'
    | 'taxRevenue'
    | 'deadweightLoss'
    | 'consumerSurplus'
    | 'producerSurplus'
    | 'excessDemand'
    | 'excessSupply';
  op: '>=' | '<=' | 'between' | 'approx';
  target: number;
  maxTarget?: number;
  tolerance?: number;
  description?: string;
};

export type MarketGoalCheck = {
  met: boolean;
  value: number;
  targetLabel: string;
  summary: string;
};

export type MarketPreset = {
  id: string;
  title: string;
  subtitle: string;
  params: MarketParams;
};

export const MARKET_PRESETS: MarketPreset[] = [
  {
    id: 'equilibrium',
    title: 'Freier Markt',
    subtitle: 'Klassisches Gleichgewicht ohne Eingriff',
    params: { demand: [100, 1], supply: [10, 0.8], demandShift: 0, supplyShift: 0, tax: 0, priceCap: null, priceFloor: null },
  },
  {
    id: 'tax',
    title: 'Mengensteuer (CO₂)',
    subtitle: 'Steuerkeil, Steuerinzidenz & Wohlfahrtsverlust (DWL)',
    params: { demand: [100, 1.2], supply: [10, 0.6], demandShift: 0, supplyShift: 0, tax: 24, priceCap: null, priceFloor: null },
  },
  {
    id: 'rent_cap',
    title: 'Preisdeckel (Miete)',
    subtitle: 'Bindender Höchstpreis erzeugt Nachfrageüberschuss',
    params: { demand: [100, 1], supply: [10, 0.8], demandShift: 0, supplyShift: 0, tax: 0, priceCap: 35, priceFloor: null },
  },
  {
    id: 'min_wage',
    title: 'Mindestpreis / -lohn',
    subtitle: 'Bindender Mindestpreis erzeugt Angebotsüberschuss',
    params: { demand: [100, 1], supply: [10, 0.8], demandShift: 0, supplyShift: 0, tax: 0, priceCap: null, priceFloor: 68 },
  },
];

export function solveMarket(params: MarketParams): MarketSolution {
  const a = Math.max(1, params.demand[0] + (params.demandShift ?? 0));
  const b = Math.max(0.05, Math.abs(params.demand[1]));
  const c = Math.max(0, params.supply[0] + (params.supplyShift ?? 0));
  const d = Math.max(0.05, Math.abs(params.supply[1]));
  const tax = Math.max(0, params.tax ?? 0);

  // Free equilibrium without tax or price controls
  const eqQ = a > c ? (a - c) / (b + d) : 0;
  const eqP = a > c ? a - b * eqQ : Math.max(a, c);
  const freeCS = 0.5 * Math.max(0, a - eqP) * eqQ;
  const freePS = 0.5 * Math.max(0, eqP - c) * eqQ;
  const freeWelfare = freeCS + freePS;

  // Step 1: Equilibrium with unit tax only
  let qTraded = a - c - tax > 0 ? (a - c - tax) / (b + d) : 0;
  let pBuyer = qTraded > 0 ? a - b * qTraded : a;
  let pSeller = qTraded > 0 ? c + d * qTraded : c;
  let bindingCap = false;
  let bindingFloor = false;
  let qDemandAtPrice = qTraded;
  let qSupplyAtPrice = qTraded;
  let excessDemand = 0;
  let excessSupply = 0;

  // Step 2: Check binding price cap (limits buyer price)
  if (params.priceCap !== undefined && params.priceCap !== null && Number.isFinite(params.priceCap)) {
    const cap = Math.max(0, params.priceCap);
    if (cap < pBuyer - 1e-9) {
      bindingCap = true;
      pBuyer = cap;
      pSeller = Math.max(0, cap - tax);
      qDemandAtPrice = Math.max(0, (a - pBuyer) / b);
      qSupplyAtPrice = Math.max(0, (pSeller - c) / d);
      qTraded = Math.min(qDemandAtPrice, qSupplyAtPrice);
      excessDemand = Math.max(0, qDemandAtPrice - qSupplyAtPrice);
    }
  }

  // Step 3: Check binding price floor (sets minimum price received by seller / paid by buyer)
  if (!bindingCap && params.priceFloor !== undefined && params.priceFloor !== null && Number.isFinite(params.priceFloor)) {
    const floor = Math.max(0, params.priceFloor);
    if (floor > pSeller + 1e-9) {
      bindingFloor = true;
      pSeller = floor;
      pBuyer = floor + tax;
      qDemandAtPrice = Math.max(0, (a - pBuyer) / b);
      qSupplyAtPrice = Math.max(0, (pSeller - c) / d);
      qTraded = Math.min(qDemandAtPrice, qSupplyAtPrice);
      excessSupply = Math.max(0, qSupplyAtPrice - qDemandAtPrice);
    }
  }

  // Welfare computation (exact trapezoid integrals under efficient rationing)
  const margBuyerVal = a - b * qTraded;
  const margSellerCost = c + d * qTraded;
  const consumerSurplus = qTraded > 0 ? Math.max(0, 0.5 * ((a - pBuyer) + Math.max(0, margBuyerVal - pBuyer)) * qTraded) : 0;
  const producerSurplus = qTraded > 0 ? Math.max(0, 0.5 * (Math.max(0, pSeller - c) + Math.max(0, pSeller - margSellerCost)) * qTraded) : 0;
  const taxRevenue = tax * qTraded;
  const totalWelfare = consumerSurplus + producerSurplus + taxRevenue;
  const deadweightLoss = Math.max(0, freeWelfare - totalWelfare);

  const consumerTaxShare = tax > 0 ? Math.max(0, Math.min(1, b / (b + d))) : 0;
  const producerTaxShare = tax > 0 ? Math.max(0, Math.min(1, d / (b + d))) : 0;

  const maxQ = Math.max(20, Math.ceil((a / b) * 1.1), Math.ceil(qDemandAtPrice * 1.15), Math.ceil(qSupplyAtPrice * 1.15));
  const maxP = Math.max(20, Math.ceil(a * 1.12), Math.ceil((pBuyer + 10) * 1.05));

  return {
    a,
    b,
    c,
    d,
    eqQ,
    eqP,
    qTraded,
    pBuyer,
    pSeller,
    tax,
    consumerSurplus,
    producerSurplus,
    taxRevenue,
    totalWelfare,
    freeWelfare,
    deadweightLoss,
    excessDemand,
    excessSupply,
    bindingCap,
    bindingFloor,
    consumerTaxShare,
    producerTaxShare,
    qDemandAtPrice,
    qSupplyAtPrice,
    maxQ,
    maxP,
  };
}

const MARKET_METRIC_LABELS: Record<MarketGoal['metric'], string> = {
  eqP: 'Gleichgewichtspreis P*',
  eqQ: 'Gleichgewichtsmenge Q*',
  qTraded: 'Gehandelte Menge Q',
  pBuyer: 'Käuferpreis P_K',
  pSeller: 'Verkäuferpreis P_V',
  taxRevenue: 'Steuereinnahmen',
  deadweightLoss: 'Wohlfahrtsverlust (DWL)',
  consumerSurplus: 'Konsumentenrente (KR)',
  producerSurplus: 'Produzentenrente (PR)',
  excessDemand: 'Nachfrageüberschuss',
  excessSupply: 'Angebotsüberschuss',
};

export function checkMarketGoal(solution: MarketSolution, goal: MarketGoal): MarketGoalCheck {
  const value = solution[goal.metric];
  const label = MARKET_METRIC_LABELS[goal.metric];
  const tol = goal.tolerance ?? 1.5;

  let met = false;
  let targetLabel = '';
  if (goal.op === '>=') {
    met = value >= goal.target - 1e-6;
    targetLabel = `≥ ${goal.target.toFixed(1)}`;
  } else if (goal.op === '<=') {
    met = value <= goal.target + 1e-6;
    targetLabel = `≤ ${goal.target.toFixed(1)}`;
  } else if (goal.op === 'between') {
    const hi = goal.maxTarget ?? goal.target;
    met = value >= goal.target - 1e-6 && value <= hi + 1e-6;
    targetLabel = `${goal.target.toFixed(1)} … ${hi.toFixed(1)}`;
  } else {
    met = Math.abs(value - goal.target) <= tol;
    targetLabel = `≈ ${goal.target.toFixed(1)} (±${tol})`;
  }

  return {
    met,
    value,
    targetLabel,
    summary: met
      ? `Ziel erreicht: ${label} = ${value.toFixed(1)} (${targetLabel}).`
      : `${label} = ${value.toFixed(1)} · Ziel: ${targetLabel}`,
  };
}
