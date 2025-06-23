"use client"

import { ArrowDown, ArrowUp } from "lucide-react"
import type { Asset } from "@europa/types"

interface AssetsOverviewProps {
  selectedAsset: Asset
}

export default function AssetsOverview({ selectedAsset }: AssetsOverviewProps) {
  const formatNumber = (num: number, decimals = 2) => {
    return num.toLocaleString("en-US", {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    })
  }

  const formatCurrency = (num: number, decimals = 2) => {
    return num.toLocaleString("en-US", {
      style: "currency",
      currency: "EUR",
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    })
  }

  const formatLargeNumber = (num: number) => {
    if (num >= 1000000) {
      return `${(num / 1000000).toFixed(2)}M`
    } else if (num >= 1000) {
      return `${(num / 1000).toFixed(2)}K`
    }
    return num.toString()
  }

  return (
    <div className="flex items-center">
      <div className="flex items-center space-x-6">
        <div className="flex items-center">
          <span className="text-2xl font-medium">{formatCurrency(selectedAsset.price, 2)}</span>
          <div
            className={`flex items-center ml-2 ${selectedAsset.priceChangePercent >= 0 ? "text-exchange-green" : "text-exchange-red"}`}
          >
            {selectedAsset.priceChangePercent >= 0 ? (
              <ArrowUp className="h-3 w-3" />
            ) : (
              <ArrowDown className="h-3 w-3" />
            )}
            <span className="ml-0.5 text-sm">{formatNumber(Math.abs(selectedAsset.priceChangePercent))}%</span>
          </div>
        </div>

        <div className="hidden md:flex items-center space-x-6 text-sm">
          <div className="flex flex-col">
            <span className="text-exchange-text-secondary">24h High</span>
            <span>{formatCurrency(selectedAsset.high24h)}</span>
          </div>

          <div className="flex flex-col">
            <span className="text-exchange-text-secondary">24h Low</span>
            <span>{formatCurrency(selectedAsset.low24h)}</span>
          </div>

          <div className="flex flex-col">
            <span className="text-exchange-text-secondary">24h Volume</span>
            <span>{formatLargeNumber(selectedAsset.volume)} €</span>
          </div>
        </div>
      </div>
    </div>
  )
}
