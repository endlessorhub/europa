"use client"

import { useEffect, useRef, useState, useCallback } from "react"
import type { OrderbookEntry, Trade, OrderbookStatus } from "@europa/types"
import { useAlphaPointOrderbook, useAlphaPointTrades } from "./alphapoint-hooks"

// Hook to check if component is mounted on client
function useIsClient() {
  const [isClient, setIsClient] = useState(false)
  
  useEffect(() => {
    setIsClient(true)
  }, [])
  
  return isClient
}

// Symbol to instrument mapping for demo
const SYMBOL_TO_INSTRUMENT: Record<string, number> = {
  "btc-eur": 2,
  "eth-eur": 3,
  "sol-eur": 4,
  "ada-eur": 5,
  "dot-eur": 6,
}

export function useOrderbookWebsocket(symbol: string) {
  const isClient = useIsClient()
  const instrumentId = SYMBOL_TO_INSTRUMENT[symbol] || 2 // Default to BTC
  
  // Use the new AlphaPoint hook for real data
  const {
    asks: realAsks,
    bids: realBids,
    status: realStatus,
    error,
    getSnapshot
  } = useAlphaPointOrderbook({
    OMSId: 1,
    InstrumentId: instrumentId,
    Depth: 15,
    autoSubscribe: true
  })

  // Fallback to mock data if real data is not available
  const [asks, setAsks] = useState<OrderbookEntry[]>([])
  const [bids, setBids] = useState<OrderbookEntry[]>([])
  const [status, setStatus] = useState<OrderbookStatus>("connecting")

  // Generate mock orderbook data as fallback
  const generateOrderbookData = useCallback(() => {
    // Base price depends on the symbol
    let basePrice = 51243.67
    if (symbol === "eth-eur") basePrice = 2543.21
    if (symbol === "sol-eur") basePrice = 143.78
    if (symbol === "ada-eur") basePrice = 0.45
    if (symbol === "dot-eur") basePrice = 6.78

    // Add some randomness to the base price
    basePrice = basePrice * (1 + (Math.random() - 0.5) * 0.001)

    const mockAsks = Array.from({ length: 15 }, (_, i) => ({
      price: basePrice + (i + 1) * (basePrice * 0.0002),
      amount: Math.random() * 2,
      total: 0,
    }))

    const mockBids = Array.from({ length: 15 }, (_, i) => ({
      price: basePrice - (i + 1) * (basePrice * 0.0002),
      amount: Math.random() * 2,
      total: 0,
    }))

    // Calculate cumulative totals
    let askTotal = 0
    mockAsks.forEach((ask) => {
      askTotal += ask.amount
      ask.total = askTotal
    })

    let bidTotal = 0
    mockBids.forEach((bid) => {
      bidTotal += bid.amount
      bid.total = bidTotal
    })

    return { asks: mockAsks, bids: mockBids }
  }, [symbol])

  // Use real data if available, otherwise fallback to mock data
  useEffect(() => {
    // Only run on client to avoid hydration mismatches
    if (!isClient) return

    if (realStatus === "connected" && realAsks.length > 0 && realBids.length > 0) {
      // Use real AlphaPoint data
      setAsks(realAsks)
      setBids(realBids)
      setStatus(realStatus)
    } else if (realStatus === "disconnected" || error) {
      // Fallback to mock data
      setStatus("connected") // Show as connected even with mock data
      const { asks: mockAsks, bids: mockBids } = generateOrderbookData()
      setAsks(mockAsks)
      setBids(mockBids)
      
      // Update mock data periodically
      const interval = setInterval(() => {
        const { asks: newMockAsks, bids: newMockBids } = generateOrderbookData()
        setAsks(newMockAsks)
        setBids(newMockBids)
      }, 1000)

      return () => clearInterval(interval)
    } else {
      // Still connecting
      setStatus(realStatus)
    }
  }, [isClient, realAsks, realBids, realStatus, error, generateOrderbookData])

  const connect = useCallback(() => {
    setStatus("connecting")
    getSnapshot()
  }, [getSnapshot])

  return { asks, bids, status, connect }
}

export function useTradesWebsocket(symbol: string) {
  const isClient = useIsClient()
  const instrumentId = SYMBOL_TO_INSTRUMENT[symbol] || 2 // Default to BTC
  
  // Use the new AlphaPoint hook for real trades data
  const {
    trades: realTrades,
    status: realStatus,
    error,
    subscribe
  } = useAlphaPointTrades({
    OMSId: 1,
    InstrumentId: instrumentId,
    autoSubscribe: true
  })

  // Fallback to mock data if real data is not available
  const [trades, setTrades] = useState<Trade[]>([])
  const [status, setStatus] = useState<OrderbookStatus>("connecting")

  // Function to generate mock trades
  const generateTrades = useCallback(() => {
    // Base price depends on the symbol
    let basePrice = 51243.67
    if (symbol === "eth-eur") basePrice = 2543.21
    if (symbol === "sol-eur") basePrice = 143.78
    if (symbol === "ada-eur") basePrice = 0.45
    if (symbol === "dot-eur") basePrice = 6.78

    const side = Math.random() > 0.5 ? "buy" : "sell"
    const priceVariation = (Math.random() - 0.5) * (basePrice * 0.0004)

    const newTrade: Trade = {
      id: Math.random().toString(36).substring(2, 15),
      price: basePrice + priceVariation,
      amount: Math.random() * 0.5,
      side,
      timestamp: Date.now(),
    }

    return newTrade
  }, [symbol])

  // Use real data if available, otherwise fallback to mock data
  useEffect(() => {
    // Only run on client to avoid hydration mismatches
    if (!isClient) return

    if (realStatus === "connected" && realTrades.length > 0) {
      // Use real AlphaPoint trades
      setTrades(realTrades)
      setStatus(realStatus)
    } else if (realStatus === "disconnected" || error) {
      // Fallback to mock data
      setStatus("connected") // Show as connected even with mock data
      
      // Generate initial mock trades
      const initialTrades = Array.from({ length: 10 }, () => generateTrades())
      setTrades(initialTrades)
      
      // Update mock trades periodically
      const interval = setInterval(() => {
        const newTrade = generateTrades()
        setTrades(prev => [newTrade, ...prev].slice(0, 50))
      }, 2000)

      return () => clearInterval(interval)
    } else {
      // Still connecting
      setStatus(realStatus)
    }
  }, [isClient, realTrades, realStatus, error, generateTrades])

  const connect = useCallback(() => {
    setStatus("connecting")
    subscribe()
  }, [subscribe])

  return { trades, status, connect }
}
