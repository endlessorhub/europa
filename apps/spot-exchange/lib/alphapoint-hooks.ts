"use client"

import { useEffect, useRef, useState, useCallback } from "react"
import type { OrderbookEntry, Trade, OrderbookStatus } from "@europa/types"
import { 
  alphaPointAPI, 
  type L2SnapshotData, 
  type TradeData, 
  type TickerData, 
  type InstrumentData,
  type ApiResponse 
} from "./alphapoint-api"

// Hook to check if component is mounted on client
function useIsClient() {
  const [isClient, setIsClient] = useState(false)
  
  useEffect(() => {
    setIsClient(true)
  }, [])
  
  return isClient
}

// Hook for connection status
export function useAlphaPointConnection() {
  const [status, setStatus] = useState<OrderbookStatus>("connecting")
  const [error, setError] = useState<string | null>(null)

  const connect = useCallback(async () => {
    try {
      setStatus("connecting")
      setError(null)
      await alphaPointAPI.connect()
      setStatus("connected")
    } catch (err) {
      setStatus("disconnected")
      setError(err instanceof Error ? err.message : 'Connection failed')
    }
  }, [])

  const disconnect = useCallback(() => {
    alphaPointAPI.disconnect()
    setStatus("disconnected")
    setError(null)
  }, [])

  useEffect(() => {
    // Auto-connect on mount - only on client
    if (typeof window !== 'undefined') {
      connect()
    }

    return () => {
      // Auto-disconnect on unmount
      disconnect()
    }
  }, [connect, disconnect])

  return {
    status,
    error,
    connect,
    disconnect,
    isConnected: alphaPointAPI.getConnectionStatus()
  }
}

// Hook for Level 2 (Order Book) data
export function useAlphaPointOrderbook(params: {
  OMSId: number
  InstrumentId: number
  Depth?: number
  autoSubscribe?: boolean
}) {
  const [asks, setAsks] = useState<OrderbookEntry[]>([])
  const [bids, setBids] = useState<OrderbookEntry[]>([])
  const [status, setStatus] = useState<OrderbookStatus>("connecting")
  const [error, setError] = useState<string | null>(null)
  const [lastUpdate, setLastUpdate] = useState<number>(0)
  
  const subscribedRef = useRef(false)
  const { autoSubscribe = true } = params

  // Function to transform AlphaPoint L2 data to our OrderbookEntry format
  const transformL2Data = useCallback((data: L2SnapshotData) => {
    const transformedAsks: OrderbookEntry[] = data.Asks.map(([, , price, quantity]) => ({
      price,
      amount: quantity,
      total: 0 // Will be calculated below
    }))

    const transformedBids: OrderbookEntry[] = data.Bids.map(([, , price, quantity]) => ({
      price,
      amount: quantity,
      total: 0 // Will be calculated below
    }))

    // Calculate cumulative totals
    let askTotal = 0
    transformedAsks.forEach((ask) => {
      askTotal += ask.amount
      ask.total = askTotal
    })

    let bidTotal = 0
    transformedBids.forEach((bid) => {
      bidTotal += bid.amount
      bid.total = bidTotal
    })

    return { asks: transformedAsks, bids: transformedBids }
  }, [])

  // Get initial snapshot
  const getSnapshot = useCallback(async () => {
    try {
      setStatus("connecting")
      setError(null)
      
      const response = await alphaPointAPI.getL2Snapshot(params)
      
      if (response.success && response.data) {
        const { asks, bids } = transformL2Data(response.data)
        setAsks(asks)
        setBids(bids)
        setStatus("connected")
        setLastUpdate(Date.now())
      } else {
        throw new Error(response.error || 'Failed to get L2 snapshot')
      }
    } catch (err) {
      setStatus("disconnected")
      setError(err instanceof Error ? err.message : 'Unknown error')
    }
  }, [params, transformL2Data])

  // Subscribe to real-time updates
  const subscribe = useCallback(async () => {
    try {
      if (subscribedRef.current) return

      const response = await alphaPointAPI.subscribeL2(params, (data: any) => {
        // Handle real-time L2 updates
        if (data) {
          const { asks, bids } = transformL2Data(data)
          setAsks(asks)
          setBids(bids)
          setLastUpdate(Date.now())
        }
      })

      if (response.success) {
        subscribedRef.current = true
        setStatus("connected")
      } else {
        throw new Error(response.error || 'Subscription failed')
      }
    } catch (err) {
      setStatus("disconnected")
      setError(err instanceof Error ? err.message : 'Subscription error')
    }
  }, [params, transformL2Data])

  // Unsubscribe
  const unsubscribe = useCallback(async () => {
    if (!subscribedRef.current) return

    try {
      await alphaPointAPI.unsubscribeL2(params)
      subscribedRef.current = false
    } catch (err) {
      console.error('Unsubscribe error:', err)
    }
  }, [params])

  // Auto-subscribe effect
  useEffect(() => {
    if (autoSubscribe && typeof window !== 'undefined') {
      getSnapshot().then(() => {
        if (autoSubscribe) {
          subscribe()
        }
      })
    }

    return () => {
      unsubscribe()
    }
  }, [autoSubscribe, getSnapshot, subscribe, unsubscribe])

  return {
    asks,
    bids,
    status,
    error,
    lastUpdate,
    getSnapshot,
    subscribe,
    unsubscribe
  }
}

// Hook for trades data
export function useAlphaPointTrades(params: {
  OMSId: number
  InstrumentId: number
  autoSubscribe?: boolean
}) {
  const [trades, setTrades] = useState<Trade[]>([])
  const [status, setStatus] = useState<OrderbookStatus>("connecting")
  const [error, setError] = useState<string | null>(null)
  
  const subscribedRef = useRef(false)
  const { autoSubscribe = true } = params

  // Transform AlphaPoint trade data to our Trade format
  const transformTradeData = useCallback((data: TradeData): Trade => {
    return {
      id: data.TradeId.toString(),
      price: data.Price,
      amount: data.Quantity,
      side: data.TakerSide === 0 ? "buy" : "sell", // Assuming 0 = buy, 1 = sell
      timestamp: data.Tradetime
    }
  }, [])

  // Subscribe to real-time trades
  const subscribe = useCallback(async () => {
    try {
      if (subscribedRef.current) return

      setStatus("connecting")
      setError(null)

      const response = await alphaPointAPI.subscribeTrades(params, (data: TradeData) => {
        const trade = transformTradeData(data)
        setTrades(prev => [trade, ...prev].slice(0, 100)) // Keep last 100 trades
      })

      if (response.success) {
        subscribedRef.current = true
        setStatus("connected")
      } else {
        throw new Error(response.error || 'Subscription failed')
      }
    } catch (err) {
      setStatus("disconnected")
      setError(err instanceof Error ? err.message : 'Subscription error')
    }
  }, [params, transformTradeData])

  // Unsubscribe
  const unsubscribe = useCallback(async () => {
    if (!subscribedRef.current) return

    try {
      await alphaPointAPI.unsubscribeTrades(params)
      subscribedRef.current = false
    } catch (err) {
      console.error('Unsubscribe error:', err)
    }
  }, [params])

  // Auto-subscribe effect
  useEffect(() => {
    if (autoSubscribe && typeof window !== 'undefined') {
      subscribe()
    }

    return () => {
      unsubscribe()
    }
  }, [autoSubscribe, subscribe, unsubscribe])

  return {
    trades,
    status,
    error,
    subscribe,
    unsubscribe
  }
}

// Hook for ticker data
export function useAlphaPointTicker(params: {
  OMSId: number
  InstrumentId: number
  autoSubscribe?: boolean
}) {
  const [ticker, setTicker] = useState<TickerData | null>(null)
  const [status, setStatus] = useState<OrderbookStatus>("connecting")
  const [error, setError] = useState<string | null>(null)
  const [lastUpdate, setLastUpdate] = useState<number>(0)
  
  const subscribedRef = useRef(false)
  const { autoSubscribe = true } = params

  // Subscribe to real-time ticker updates
  const subscribe = useCallback(async () => {
    try {
      if (subscribedRef.current) return

      setStatus("connecting")
      setError(null)

      const response = await alphaPointAPI.subscribeTicker(params, (data: TickerData) => {
        setTicker(data)
        setLastUpdate(Date.now())
      })

      if (response.success) {
        subscribedRef.current = true
        setStatus("connected")
      } else {
        throw new Error(response.error || 'Subscription failed')
      }
    } catch (err) {
      setStatus("disconnected")
      setError(err instanceof Error ? err.message : 'Subscription error')
    }
  }, [params])

  // Unsubscribe
  const unsubscribe = useCallback(async () => {
    if (!subscribedRef.current) return

    try {
      await alphaPointAPI.unsubscribeTicker(params)
      subscribedRef.current = false
    } catch (err) {
      console.error('Unsubscribe error:', err)
    }
  }, [params])

  // Auto-subscribe effect
  useEffect(() => {
    if (autoSubscribe && typeof window !== 'undefined') {
      subscribe()
    }

    return () => {
      unsubscribe()
    }
  }, [autoSubscribe, subscribe, unsubscribe])

  return {
    ticker,
    status,
    error,
    lastUpdate,
    subscribe,
    unsubscribe
  }
}

// Hook for instrument data
export function useAlphaPointInstrument(params: {
  OMSId: number
  InstrumentId?: number
}) {
  const [instrument, setInstrument] = useState<InstrumentData | null>(null)
  const [instruments, setInstruments] = useState<InstrumentData[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Get single instrument
  const getInstrument = useCallback(async (instrumentId: number) => {
    try {
      setLoading(true)
      setError(null)

      const response = await alphaPointAPI.getInstrument({
        OMSId: params.OMSId,
        InstrumentId: instrumentId
      })

      if (response.success && response.data) {
        setInstrument(response.data)
      } else {
        throw new Error(response.error || 'Failed to get instrument')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error')
    } finally {
      setLoading(false)
    }
  }, [params.OMSId])

  // Get all instruments
  const getInstruments = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)

      const response = await alphaPointAPI.getInstruments(params.OMSId)

      if (response.success && response.data) {
        setInstruments(response.data)
      } else {
        throw new Error(response.error || 'Failed to get instruments')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error')
    } finally {
      setLoading(false)
    }
  }, [params.OMSId])

  // Auto-fetch on mount
  useEffect(() => {
    if (typeof window !== 'undefined') {
      if (params.InstrumentId) {
        getInstrument(params.InstrumentId)
      } else {
        getInstruments()
      }
    }
  }, [params.InstrumentId, getInstrument, getInstruments])

  return {
    instrument,
    instruments,
    loading,
    error,
    getInstrument,
    getInstruments
  }
} 