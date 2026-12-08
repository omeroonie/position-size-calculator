// Contract details per instrument, used to work out the point value per lot.
//
// lotSizeUnits:  how much of the instrument one lot is (units, ounces, barrels, index contracts)
// quoteCurrency: the currency the price is quoted in
//
// Point value per lot (the money made or lost per 1.0 price move on 1 lot)
//   = lotSizeUnits x (quote currency -> account currency rate)
//
// The non-forex values are common CFD contract sizes. Brokers and prop firms differ,
// so check your broker's contract specification; the values can be overridden in the UI.

export interface InstrumentSpec {
  lotSizeUnits: number;
  quoteCurrency: string;
}

export const FOREX_LOT_SIZE = 100000;

const NON_FOREX_SPECS: Record<string, InstrumentSpec> = {
  XAUUSD: { lotSizeUnits: 100, quoteCurrency: "USD" }, // gold: 100 oz per lot
  XAGUSD: { lotSizeUnits: 5000, quoteCurrency: "USD" }, // silver: 5,000 oz per lot
  XTIUSD: { lotSizeUnits: 1000, quoteCurrency: "USD" }, // WTI oil: 1,000 barrels per lot
  US500: { lotSizeUnits: 1, quoteCurrency: "USD" }, // S&P 500: $1 per point per lot
  US100: { lotSizeUnits: 1, quoteCurrency: "USD" }, // Nasdaq 100: $1 per point per lot
  US30: { lotSizeUnits: 1, quoteCurrency: "USD" }, // Dow Jones 30: $1 per point per lot
};

function normalize(symbol: string) {
  return symbol.toUpperCase().trim();
}

export function isForexSymbol(symbol: string) {
  const normalized = normalize(symbol);
  return !(normalized in NON_FOREX_SPECS) && /^[A-Z]{6}$/.test(normalized);
}

export function getInstrumentSpec(symbol: string): InstrumentSpec | null {
  const normalized = normalize(symbol);

  if (normalized in NON_FOREX_SPECS) {
    return NON_FOREX_SPECS[normalized];
  }

  if (isForexSymbol(normalized)) {
    return { lotSizeUnits: FOREX_LOT_SIZE, quoteCurrency: normalized.slice(3, 6) };
  }

  return null;
}
