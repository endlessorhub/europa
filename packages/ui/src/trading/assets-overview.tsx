"use client"

import { ArrowDown, ArrowUp } from "lucide-react"
import type { Asset } from "@europa/types"

interface AssetsOverviewProps {
  selectedAsset: Asset
  isLoading: boolean
}

export default function AssetsOverview({ selectedAsset, isLoading }: AssetsOverviewProps) {
  const formatNumber = (num: number, decimals = 2) => {
    return num.toLocaleString("en-US", {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    })
  }

  const formatLargeNumber = (num: number) => {
    if (num >= 1000000000) {
      return `${(num / 1000000000).toFixed(2)}B`
    } else if (num >= 1000000) {
      return `${(num / 1000000).toFixed(2)}M`
    } else if (num >= 1000) {
      return `${(num / 1000).toFixed(2)}K`
    }
    return num.toString()
  }

  const isPositiveChange = selectedAsset.priceChangePercent >= 0
  const priceChangeColor = isPositiveChange ? "text-exchange-green" : "text-exchange-red"
  const priceColor = isPositiveChange ? "text-exchange-green" : "text-exchange-red"
  const quoteAsset = selectedAsset.quoteAsset

  if (isLoading) {
    return <div className="flex items-center">
      <div className="flex items-center space-x-6">
        <div className="flex items-center">
          <span className="font-medium text-exchange-text-secondary">Loading...</span>
        </div>
      </div>
    </div>
  }

  return (
    <div className="flex items-center">
      <div className="flex items-center space-x-6">
        <div className="flex items-center">
          {isPositiveChange ? (
            <ArrowUp className="h-12 w-12 text-exchange-green" />
          ) : (
            <ArrowDown className="h-12 w-12 text-exchange-red" />
          )}
          <span className={`text-2xl font-medium ${priceColor}`}>
            {formatNumber(selectedAsset.price, 2)}
            {' '}{quoteAsset}
          </span>
          <div className={`flex items-center ml-2 ${priceChangeColor}`}>
            <span className="ml-0.5 text-sm">
              {isPositiveChange ? "+" : ""}{formatNumber(selectedAsset.priceChangePercent)}%
            </span>
            {selectedAsset.priceChange24h && (
              <span className="ml-1 text-xs opacity-80">
                ({isPositiveChange ? "+" : ""}{formatNumber(Math.abs(selectedAsset.priceChange24h), 2)})
                {' '}{quoteAsset}
              </span>
            )}
          </div>
        </div>

        <div className="hidden md:flex items-center space-x-6 text-sm">
          <div className="flex flex-col">
            <span className="text-exchange-text-secondary">24h High</span>
            <span className="text-exchange-green">
              {formatNumber(selectedAsset.high24h)}{' '}
              {quoteAsset}
            </span>
          </div>

          <div className="flex flex-col">
            <span className="text-exchange-text-secondary">24h Low</span>
            <span className="text-exchange-red">
              {formatNumber(selectedAsset.low24h)}{' '}
              {quoteAsset}
            </span>
          </div>

          <div className="flex flex-col">
            <span className="text-exchange-text-secondary">24h Volume</span>
            <span>{formatLargeNumber(selectedAsset.volume)}{' '}
              {selectedAsset.baseAsset}
            </span>
          </div>

          <div className="flex flex-col">
            <span className="text-exchange-text-secondary">24h Turnover</span>
            <span>
              {formatLargeNumber(selectedAsset.turnover24h || 0)}{' '}
              {quoteAsset}
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
