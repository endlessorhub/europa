import { InstrumentData, Asset, TickerData, AlphaPointWebSocketMessage, Level2DataEntry } from '@europa/types';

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

/**
 * Parse Level2 data from WebSocket message
 * The WebSocket message contains the actual data in the 'o' field as a JSON string
 * 
 * Level2 data structure:
 * [
 *   [
 *     0, // MDUpdateId
 *     1, // Number of Accounts
 *     123, // ActionDateTime in Posix format X 1000
 *     0, // ActionType 0 (New), 1 (Update), 2(Delete)
 *     0.0, // LastTradePrice
 *     0, // Number of Orders
 *     0.0, //Price
 *     0, // ProductPairCode
 *     0.0, // Quantity
 *     0, // Side
 *   ],
 * ];
 */
export function parseLevel2Data(wsMessage: AlphaPointWebSocketMessage): Level2DataEntry[] | null {
  try {
    if (!wsMessage || !wsMessage.o) {
      console.warn('Invalid Level2 WebSocket message format:', wsMessage);
      return null;
    }

    // Parse the JSON string in the 'o' field
    const level2Data = JSON.parse(wsMessage.o);
    // Validate that we have an array of Level2 updates
    if (!Array.isArray(level2Data)) {
      console.warn('Invalid Level2 data format - expected array:', level2Data);
      return null;
    }

    const level2DataEntries: Level2DataEntry[] = [];
    level2Data.forEach((entry: any) => {
      const level2DataEntry: Level2DataEntry = {
        mdUpdateId: entry[0],
        numberOfAccounts: entry[1],
        actionDateTime: entry[2] * 1000,
        actionType: entry[3],
        lastTradePrice: entry[4],
        numberOfOrders: entry[5],
        price: entry[6],
        productPairCode: entry[7],
        quantity: entry[8],
        side: entry[9],
      };
      level2DataEntries.push(level2DataEntry);
    });

    return level2DataEntries as Level2DataEntry[];
  } catch (error) {
    console.error('Error parsing Level2 data:', error, wsMessage);
    return null;
  }
}