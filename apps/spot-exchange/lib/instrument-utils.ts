import { InstrumentData, Asset } from '@europa/types';

/**
 * Convert AlphaPoint InstrumentData to Asset format for UI
 */
export function instrumentToAsset(instrument: InstrumentData): Asset {
  return {
    id: instrument.InstrumentId.toString(),
    baseAsset: instrument.Product1Symbol,
    quoteAsset: instrument.Product2Symbol,
    name: `${instrument.Product1Symbol}/${instrument.Product2Symbol}`,
    price: 0, // Will be populated by ticker data
    priceChangePercent: 0, // Will be populated by ticker data
    priceChange24h: 0, // Will be populated by ticker data
    volume: 0, // Will be populated by ticker data
    turnover24h: 0, // Will be populated by ticker data
    high24h: 0, // Will be populated by ticker data
    low24h: 0, // Will be populated by ticker data
    logo: undefined, // Can be added later if needed
  };
}

/**
 * Convert array of InstrumentData to Asset array
 */
export function instrumentsToAssets(instruments: InstrumentData[]): Asset[] {
  return instruments.map(instrumentToAsset);
}

/**
 * Format instrument symbol for display
 */
export function formatInstrumentSymbol(instrument: InstrumentData): string {
  return `${instrument.Product1Symbol}/${instrument.Product2Symbol}`;
}

/**
 * Get base currency from instrument
 */
export function getBaseCurrency(instrument: InstrumentData): string {
  return instrument.Product1Symbol;
}

/**
 * Get quote currency from instrument
 */
export function getQuoteCurrency(instrument: InstrumentData): string {
  return instrument.Product2Symbol;
} 