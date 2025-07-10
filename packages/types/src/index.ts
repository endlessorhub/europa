// Common types used across the monorepo

export enum Side {
  BUY = "buy",
  SELL = "sell"
}

export interface OrderbookData {
  asks: OrderbookEntry[]
  bids: OrderbookEntry[]
}

export interface Asset {
  id: number
  baseAsset: string
  quoteAsset: string
  name: string
  price: number
  priceChangePercent: number
  priceChange24h?: number
  volume: number
  turnover24h?: number
  high24h: number
  low24h: number
}

export interface OrderbookEntry {
  price: number
  amount: number
  total: number
  side: Side
  timestamp: number
}

export interface Trade {
  id: number
  price: number
  amount: number
  side: Side
  timestamp: number
}

export interface Order {
  id: string
  symbol: string
  side: Side
  type: "limit" | "market"
  price: number
  amount: number
  filled: number
  status: "open" | "filled" | "canceled"
  timestamp: number
}

export type OrderbookStatus = "connected" | "connecting" | "disconnected"

// Types for AlphaPoint API responses
export interface L2SnapshotData {
  OMSId: number;
  InstrumentId: number;
  Depth: number;
  MDUpdateId: number;
  LastUpdateTime: number;
  Bids: Array<[number, number, number, number]>; // [MDUpdateId, AccountId, ActionDateTime, ActionType, Price, ProductPairCode, Quantity, Side]
  Asks: Array<[number, number, number, number]>;
}

export interface TradeData {
  TradeId: number;
  InstrumentId: number;
  Quantity: number;
  Price: number;
  Order1: number;
  Order2: number;
  Tradetime: number;
  Direction: number;
  TakerSide: number;
  BlockTrade: boolean;
  Order1ClientId: number;
  Order2ClientId: number;
}

export interface TickerData {
  OMSId: number;
  InstrumentId: number;
  BestBid: number;
  BestOffer: number;
  LastTradedPx: number;
  LastTradedQty: number;
  LastTradeTime: number;
  SessionOpen: number;
  SessionHigh: number;
  SessionLow: number;
  SessionClose: number;
  Volume: number;
  CurrentDayVolume: number;
  CurrentDayNumTrades: number;
  CurrentDayPxChange: number;
  CurrentDayPxChangePercent: number;
  Rolling24HrVolume: number;
  Rolling24NumTrades: number;
  Rolling24HrPxChange: number;
  Rolling24HrPxChangePercent: number;
}

export interface InstrumentData {
  OMSId: number;
  InstrumentId: number;
  Symbol: string;
  Product1: number;
  Product1Symbol: string;
  Product2: number;
  Product2Symbol: string;
  InstrumentType: string;
  VenueInstrumentId: number;
  VenueId: number;
  SortIndex: number;
  SessionStatus: string;
  PreviousSessionStatus: string;
  SessionStatusDateTime: number;
  SelfTradePrevention: boolean;
  QuantityIncrement: number;
  PriceIncrement: number;
  MinimumQuantity: number;
  MinimumPrice: number;
  VenueSymbol: string;
  IsDisable: boolean;
  MasterDataId: number;
  PriceCollarThreshold: number;
  PriceCollarPercent: number;
  PriceCollarEnabled: boolean;
  PriceFloorLimit: number;
  PriceCeilingLimit: number;
  CreateWithMarketRunning: boolean;
  AllowOnlyMarketMakerCounterParty: boolean;
}

export interface AuthConfig {
  APIKey: string;
  UserId: string;
  Signature: string;
  Nonce: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

// AlphaPoint WebSocket message structure
export interface AlphaPointWebSocketMessage {
  m: number;        // Message type/ID
  i: number;        // Message sequence/ID
  n: string;        // Event name (e.g., 'Level1UpdateEvent')
  o: string;        // JSON payload as string
}

export interface Level2DataEntry {
  mdUpdateId: number;
  numberOfAccounts: number;
  actionDateTime: number;
  actionType: number;
  lastTradePrice: number;
  numberOfOrders: number;
  price: number;
  productPairCode: number;
  quantity: number;
  side: number;
}
