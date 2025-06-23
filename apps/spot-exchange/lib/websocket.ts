"use client"

import { useEffect, useRef, useState, useCallback } from "react"
import type { OrderbookEntry, Trade, OrderbookStatus } from "@europa/types"

export function useOrderbookWebsocket(symbol: string) {
  const [asks, setAsks] = useState<OrderbookEntry[]>([])
  const [bids, setBids] = useState<OrderbookEntry[]>([])
  const [status, setStatus] = useState<OrderbookStatus>("connecting")
  const wsRef = useRef<WebSocket | null>(null)

  // Simulate connection status
  useEffect(() => {
    const timer = setTimeout(() => {
      setStatus("connected")
    }, 1500)

    return () => clearTimeout(timer)
  }, [])

  // Generate mock orderbook data
  useEffect(() => {
    // Only generate data when "connected"
    if (status !== "connected") return

    // Initial data
    generateOrderbookData()

    // Update data periodically
    const interval = setInterval(() => {
      generateOrderbookData()
    }, 1000)

    return () => {
      clearInterval(interval)
    }
  }, [status, symbol])

  // Function to generate mock orderbook data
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

    setAsks(mockAsks)
    setBids(mockBids)
  }, [symbol])

  const connect = useCallback(() => {
    setStatus("connecting")
    setTimeout(() => setStatus("connected"), 1000)
  }, [])

  return { asks, bids, status, connect }
}

export function useTradesWebsocket(symbol: string) {
  const [trades, setTrades] = useState<Trade[]>([])
  const [status, setStatus] = useState<OrderbookStatus>("connecting")
  const wsRef = useRef<WebSocket | null>(null)

  // Simulate connection status
  useEffect(() => {
    const timer = setTimeout(() => {
      setStatus("connected")
    }, 1500)

    return () => clearTimeout(timer)
  }, [])

  // Generate mock trade data
  useEffect(() => {
    if (status !== "connected") return

    // Generate initial trades
    generateTrades()

    // Update trades periodically
    const interval = setInterval(() => {
      generateTrades()
    }, 2000)

    return () => {
      clearInterval(interval)
    }
  }, [status, symbol])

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

    setTrades((prev) => [newTrade, ...prev].slice(0, 50))
  }, [symbol])

  const connect = useCallback(() => {
    setStatus("connecting")
    setTimeout(() => setStatus("connected"), 1000)
  }, [])

  return { trades, status, connect }
}
