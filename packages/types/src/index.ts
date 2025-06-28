// Common types used across the monorepo
export interface Asset {
  id: string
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
  logo?: string
}

export interface OrderbookEntry {
  price: number
  amount: number
  total: number
  side: "buy" | "sell"
  timestamp: number
}

export interface Trade {
  id: number
  price: number
  amount: number
  side: "buy" | "sell"
  timestamp: number
}

export interface Order {
  id: string
  symbol: string
  side: "buy" | "sell"
  type: "limit" | "market"
  price: number
  amount: number
  filled: number
  status: "open" | "filled" | "canceled"
  timestamp: number
}

export type OrderbookStatus = "connected" | "connecting" | "disconnected"
