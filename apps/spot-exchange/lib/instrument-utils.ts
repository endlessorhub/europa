import { InstrumentData, Asset, TickerData, AlphaPointWebSocketMessage } from '@europa/types';

/**
 * Convert AlphaPoint InstrumentData to Asset format for UI
 */
export function instrumentToAsset(instrument: InstrumentData): Asset {
  return {
    id: instrument.InstrumentId,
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

export function transformLevel1ToAsset(ticker: Asset, level1Data: TickerData): Asset {
  return {
    ...ticker,
    price: level1Data.LastTradedPx || 0,
    priceChangePercent: level1Data.Rolling24HrPxChangePercent
      || level1Data.Rolling24HrPxChange / level1Data.LastTradedPx * 100 || 0,
    priceChange24h: level1Data.Rolling24HrPxChange || 0,
    volume: level1Data.Rolling24HrVolume || 0,
    turnover24h: level1Data.Rolling24HrVolume * level1Data.LastTradedPx || 0,
    high24h: level1Data.SessionHigh || 0,
    low24h: level1Data.SessionLow || 0,
  };
}

/**
 * Parse Level1 data from WebSocket message
 * The WebSocket message contains the actual data in the 'o' field as a JSON string
 * 
 * Example WebSocket message:
 * {
 *   m: 3, 
 *   i: 24, 
 *   n: 'Level1UpdateEvent', 
 *   o: '{ "OMSId":1, "InstrumentId":1, "BestBid":109243.33, "LastTradedPx":109500.00, "Rolling24HrPxChangePercent":1.0911799214029086741692981900 }'
 * }
 */
export function parseLevel1Data(wsMessage: AlphaPointWebSocketMessage): TickerData | null {
  try {
    if (!wsMessage || !wsMessage.o) {
      console.warn('Invalid WebSocket message format:', wsMessage);
      return null;
    }

    // Parse the JSON string in the 'o' field
    const level1Data = JSON.parse(wsMessage.o);

    // Validate that we have the expected TickerData structure
    if (typeof level1Data !== 'object' || level1Data === null) {
      console.warn('Invalid Level1 data format:', level1Data);
      return null;
    }

    // Basic validation for required Level1 fields
    if (!level1Data.hasOwnProperty('OMSId') || !level1Data.hasOwnProperty('InstrumentId')) {
      console.warn('Missing required Level1 fields (OMSId, InstrumentId):', level1Data);
      return null;
    }

    return level1Data as TickerData;
  } catch (error) {
    console.error('Error parsing Level1 data:', error, wsMessage);
    return null;
  }
}