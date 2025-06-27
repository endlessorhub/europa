"use client"

import { createContext, useContext, useEffect, useState } from 'react'
import { useAlphaPointTicker } from './alphapoint-hooks'
import { ALPHAPOINT_CONFIG, ALPHAPOINT_INSTRUMENTS } from './alphapoint-config'

interface TickerData {
  LastTradedPx: number
  CurrentDayPxChangePercent: number
  CurrentDayPxChange: number
  CurrentDayVolume: number
  Rolling24HrVolume: number
  SessionHigh: number
  SessionLow: number
}

interface GlobalTickerState {
  tickers: Record<string, TickerData | null>
  status: Record<string, 'connected' | 'connecting' | 'disconnected'>
}

const GlobalTickerContext = createContext<GlobalTickerState>({
  tickers: {},
  status: {},
})

export function GlobalTickerProvider({ children }: { children: React.ReactNode }) {
  const [globalState, setGlobalState] = useState<GlobalTickerState>({
    tickers: {},
    status: {},
  })

  // Subscribe to all available instruments
  const btcTicker = useAlphaPointTicker({
    OMSId: ALPHAPOINT_CONFIG.OMS_ID,
    InstrumentId: ALPHAPOINT_INSTRUMENTS["btc-eur"],
    autoSubscribe: true,
  })

  const ethTicker = useAlphaPointTicker({
    OMSId: ALPHAPOINT_CONFIG.OMS_ID,
    InstrumentId: ALPHAPOINT_INSTRUMENTS["eth-eur"],
    autoSubscribe: true,
  })

  const solTicker = useAlphaPointTicker({
    OMSId: ALPHAPOINT_CONFIG.OMS_ID,
    InstrumentId: ALPHAPOINT_INSTRUMENTS["sol-eur"],
    autoSubscribe: true,
  })

  const adaTicker = useAlphaPointTicker({
    OMSId: ALPHAPOINT_CONFIG.OMS_ID,
    InstrumentId: ALPHAPOINT_INSTRUMENTS["ada-eur"],
    autoSubscribe: true,
  })

  const dotTicker = useAlphaPointTicker({
    OMSId: ALPHAPOINT_CONFIG.OMS_ID,
    InstrumentId: ALPHAPOINT_INSTRUMENTS["dot-eur"],
    autoSubscribe: true,
  })

  // Update global state when individual tickers change
  useEffect(() => {
    setGlobalState({
      tickers: {
        'btc-eur': btcTicker.ticker,
        'eth-eur': ethTicker.ticker,
        'sol-eur': solTicker.ticker,
        'ada-eur': adaTicker.ticker,
        'dot-eur': dotTicker.ticker,
      },
      status: {
        'btc-eur': btcTicker.status,
        'eth-eur': ethTicker.status,
        'sol-eur': solTicker.status,
        'ada-eur': adaTicker.status,
        'dot-eur': dotTicker.status,
      }
    })
  }, [
    btcTicker.ticker, btcTicker.status,
    ethTicker.ticker, ethTicker.status,
    solTicker.ticker, solTicker.status,
    adaTicker.ticker, adaTicker.status,
    dotTicker.ticker, dotTicker.status,
  ])

  return (
    <GlobalTickerContext.Provider value={globalState}>
      {children}
    </GlobalTickerContext.Provider>
  )
}

export function useGlobalTicker(symbol: string) {
  const context = useContext(GlobalTickerContext)
  return {
    ticker: context.tickers[symbol] || null,
    status: context.status[symbol] || 'disconnected',
  }
}

export function useAllGlobalTickers() {
  return useContext(GlobalTickerContext)
} 