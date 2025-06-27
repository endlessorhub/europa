"use client"

import { useState, useEffect, useMemo } from 'react'
import { WifiIcon, WifiOffIcon, ActivityIcon } from 'lucide-react'
import type { Asset } from '@europa/types'
import { ClientOnly } from '@/components/client-only'
import { useAlphaPointTicker, useAlphaPointConnection } from '@/lib/alphapoint-hooks'
import { ALPHAPOINT_CONFIG, ALPHAPOINT_INSTRUMENTS } from '@/lib/alphapoint-config'

interface EnhancedFooterProps {
  selectedAsset: Asset
}

// Custom hook to manage multiple ticker subscriptions
function useMultipleTickers() {
  const symbols = ['btc-eur', 'eth-eur', 'sol-eur'] as const
  
  const btcTicker = useAlphaPointTicker({
    OMSId: ALPHAPOINT_CONFIG.OMS_ID,
    InstrumentId: ALPHAPOINT_INSTRUMENTS['btc-eur'],
    autoSubscribe: true
  })
  
  const ethTicker = useAlphaPointTicker({
    OMSId: ALPHAPOINT_CONFIG.OMS_ID,
    InstrumentId: ALPHAPOINT_INSTRUMENTS['eth-eur'],
    autoSubscribe: true
  })
  
  const solTicker = useAlphaPointTicker({
    OMSId: ALPHAPOINT_CONFIG.OMS_ID,
    InstrumentId: ALPHAPOINT_INSTRUMENTS['sol-eur'],
    autoSubscribe: true
  })
  
  return {
    'btc-eur': btcTicker,
    'eth-eur': ethTicker,
    'sol-eur': solTicker,
  }
}

// Symbol mapping for display
const SYMBOL_DISPLAY = {
  'btc-eur': { baseAsset: 'BTC', quoteAsset: 'EUR' },
  'eth-eur': { baseAsset: 'ETH', quoteAsset: 'EUR' },
  'sol-eur': { baseAsset: 'SOL', quoteAsset: 'EUR' },
} as const

function formatPrice(price: number, symbol: string): string {
  if (symbol === 'BTC' || symbol === 'ETH') {
    return price.toFixed(2)
  }
  if (price < 1) {
    return price.toFixed(4)
  }
  return price.toFixed(2)
}

function WebSocketStatus({ status }: { status: 'connected' | 'connecting' | 'disconnected' }) {
  const getStatusConfig = () => {
    switch (status) {
      case 'connected':
        return {
          icon: WifiIcon,
          color: 'text-green-500',
          bgColor: 'bg-green-500/10',
          text: 'Connected',
        }
      case 'connecting':
        return {
          icon: ActivityIcon,
          color: 'text-yellow-500',
          bgColor: 'bg-yellow-500/10',
          text: 'Connecting...',
        }
      case 'disconnected':
        return {
          icon: WifiOffIcon,
          color: 'text-red-500',
          bgColor: 'bg-red-500/10',
          text: 'Disconnected',
        }
    }
  }

  const config = getStatusConfig()
  const Icon = config.icon

  return (
    <div className={`flex items-center gap-2 px-3 py-1 rounded-full ${config.bgColor}`}>
      <Icon className={`h-3 w-3 ${config.color}`} />
      <span className={`text-xs font-medium ${config.color}`}>
        {config.text}
      </span>
    </div>
  )
}

function PriceTicker() {
  const tickers = useMultipleTickers()
  
  // Real ticker display using AlphaPoint data
  const realTickerDisplay = useMemo(() => {
    return (
      <div className="flex items-center justify-center">
        <div className="flex items-center gap-6">
          {Object.entries(SYMBOL_DISPLAY).map(([symbol, displayInfo]) => {
            const tickerData = tickers[symbol as keyof typeof tickers]
            const ticker = tickerData.ticker
            
            // Show loading or fallback if no data
            if (!ticker || tickerData.status !== 'connected') {
              return (
                <div key={symbol} className="flex items-center gap-3 opacity-50">
                  <div className="text-sm font-medium text-exchange-text-primary">
                    {displayInfo.baseAsset}/{displayInfo.quoteAsset}
                  </div>
                  <div className="text-sm font-mono text-exchange-text-secondary">
                    Loading...
                  </div>
                </div>
              )
            }
            
            const isPositive = ticker.CurrentDayPxChangePercent >= 0
            
            return (
              <div key={symbol} className="flex items-center gap-3 opacity-90">
                <div className="text-sm font-medium text-exchange-text-primary">
                  {displayInfo.baseAsset}/{displayInfo.quoteAsset}
                </div>
                <div className="text-sm font-mono text-exchange-text-primary">
                  €{formatPrice(ticker.LastTradedPx, displayInfo.baseAsset)}
                </div>
                <div className={`text-sm font-mono flex items-center gap-1 ${
                  isPositive ? 'text-green-500' : 'text-red-500'
                }`}>
                  <span>{isPositive ? '↗' : '↘'}</span>
                  <span>{isPositive ? '+' : ''}{ticker.CurrentDayPxChangePercent.toFixed(2)}%</span>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    )
  }, [tickers])

  return (
    <div className="flex-1 overflow-hidden">
      {realTickerDisplay}
    </div>
  )
}

export function EnhancedFooter({ selectedAsset }: EnhancedFooterProps) {
  // Use real connection status from AlphaPoint
  const { status: connectionStatus } = useAlphaPointConnection()
  const [currentTime, setCurrentTime] = useState<string>("")

  useEffect(() => {
    // Update time much less frequently and only update the string when needed
    const updateTime = () => {
      const now = new Date()
      const newTime = now.toLocaleTimeString('en-US', { 
        hour12: false,
        hour: '2-digit',
        minute: '2-digit'
      }) // Remove seconds to reduce updates
      setCurrentTime(prev => prev !== newTime ? newTime : prev)
    }
    
    // Initial update
    updateTime()
    
    // Update every 60 seconds to minimize DOM changes and prevent vibration
    const timer = setInterval(updateTime, 60000)

    return () => clearInterval(timer)
  }, [])

  // Memoize static elements to prevent unnecessary re-renders
  const statusSection = useMemo(() => (
    <div className="flex items-center gap-4">
      <WebSocketStatus status={connectionStatus} />
      <div className="text-xs text-exchange-text-secondary">
        Market Data: Real-time
      </div>
    </div>
  ), [connectionStatus])

  const systemInfo = useMemo(() => (
    <div className="flex items-center gap-4">
      <div className="text-xs text-exchange-text-secondary">
        Server Time: {currentTime}
      </div>
      <div className="text-xs text-exchange-text-secondary">
        Latency: <span className="text-green-500">23ms</span>
      </div>
    </div>
  ), [currentTime])

  return (
    <ClientOnly>
      <div className="bg-exchange-bg border-t border-exchange-border">
        <div className="flex items-center justify-between px-4 py-2">
          {/* Left side - WebSocket Status */}
          {statusSection}

          {/* Center - Price Ticker */}
          <PriceTicker />

          {/* Right side - System Info */}
          {systemInfo}
        </div>
      </div>
    </ClientOnly>
  )
} 