"use client"

import { useState, useEffect } from 'react'
import { WifiIcon, WifiOffIcon, ActivityIcon } from 'lucide-react'
import type { Asset } from '@europa/types'
import { ClientOnly } from '@/components/client-only'

interface EnhancedFooterProps {
  connectionStatus: 'connected' | 'connecting' | 'disconnected'
  selectedAsset: Asset
}

// Mock ticker data for price changes
const mockTickerData: Array<Asset & { isUp?: boolean }> = [
  {
    id: 'btc-eur',
    baseAsset: 'BTC',
    quoteAsset: 'EUR',
    name: 'Bitcoin',
    price: 51243.67,
    priceChangePercent: 2.34,
    priceChange24h: 1173.45,
    volume: 1243567.89,
    high24h: 52100.0,
    low24h: 50200.0,
    isUp: true,
  },
  {
    id: 'eth-eur',
    baseAsset: 'ETH',
    quoteAsset: 'EUR',
    name: 'Ethereum',
    price: 2543.21,
    priceChangePercent: -1.23,
    priceChange24h: -31.65,
    volume: 523467.12,
    high24h: 2598.50,
    low24h: 2510.75,
    isUp: false,
  },
  {
    id: 'sol-eur',
    baseAsset: 'SOL',
    quoteAsset: 'EUR',
    name: 'Solana',
    price: 143.78,
    priceChangePercent: 5.67,
    priceChange24h: 7.71,
    volume: 234567.89,
    high24h: 148.90,
    low24h: 138.45,
    isUp: true,
  },
  {
    id: 'ada-eur',
    baseAsset: 'ADA',
    quoteAsset: 'EUR',
    name: 'Cardano',
    price: 0.45,
    priceChangePercent: -3.45,
    priceChange24h: -0.016,
    volume: 1234567.89,
    high24h: 0.468,
    low24h: 0.442,
    isUp: false,
  },
  {
    id: 'dot-eur',
    baseAsset: 'DOT',
    quoteAsset: 'EUR',
    name: 'Polkadot',
    price: 6.78,
    priceChangePercent: 1.89,
    priceChange24h: 0.126,
    volume: 345678.90,
    high24h: 6.95,
    low24h: 6.52,
    isUp: true,
  },
]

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
  const [currentIndex, setCurrentIndex] = useState(0)
  const [animationKey, setAnimationKey] = useState(0)

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % mockTickerData.length)
      setAnimationKey(prev => prev + 1)
    }, 3000)

    return () => clearInterval(interval)
  }, [])

  return (
    <div className="flex-1 overflow-hidden">
      <div className="flex items-center justify-center">
        <div 
          key={animationKey}
          className="flex items-center gap-6 animate-in slide-in-from-bottom-2 duration-500"
        >
          {mockTickerData.map((asset, index) => {
            const isPositive = asset.priceChangePercent >= 0
            const opacity = index === currentIndex ? 'opacity-100' : 'opacity-60'
            
            return (
              <div key={asset.id} className={`flex items-center gap-3 ${opacity} transition-opacity duration-300`}>
                <div className="text-sm font-medium text-exchange-text-primary">
                  {asset.baseAsset}/{asset.quoteAsset}
                </div>
                <div className="text-sm font-mono text-exchange-text-primary">
                  €{formatPrice(asset.price, asset.baseAsset)}
                </div>
                <div className={`text-sm font-mono flex items-center gap-1 ${
                  isPositive ? 'text-green-500' : 'text-red-500'
                }`}>
                  <span>{isPositive ? '↗' : '↘'}</span>
                  <span>{isPositive ? '+' : ''}{asset.priceChangePercent.toFixed(2)}%</span>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

export function EnhancedFooter({ connectionStatus, selectedAsset }: EnhancedFooterProps) {
  const [currentTime, setCurrentTime] = useState(new Date())

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date())
    }, 1000)

    return () => clearInterval(timer)
  }, [])

  return (
    <ClientOnly>
      <div className="bg-exchange-bg border-t border-exchange-border">
        <div className="flex items-center justify-between px-4 py-2">
          {/* Left side - WebSocket Status */}
          <div className="flex items-center gap-4">
            <WebSocketStatus status={connectionStatus} />
            <div className="text-xs text-exchange-text-secondary">
              Market Data: Real-time
            </div>
          </div>

          {/* Center - Price Ticker */}
          <PriceTicker />

          {/* Right side - System Info */}
          <div className="flex items-center gap-4">
            <div className="text-xs text-exchange-text-secondary">
              Server Time: {currentTime.toLocaleTimeString()}
            </div>
            <div className="text-xs text-exchange-text-secondary">
              Latency: <span className="text-green-500">23ms</span>
            </div>
          </div>
        </div>
      </div>
    </ClientOnly>
  )
} 