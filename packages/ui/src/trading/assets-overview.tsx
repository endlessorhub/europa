"use client"

import { ArrowDown, ArrowUp } from "lucide-react"
import type { Asset } from "@europa/types"
import CryptoIcon from "../icons/CryptoIcon"
import { FIAT_CURRENCIES } from "../libs/utils"

interface AssetsOverviewProps {
  selectedAsset: Asset
  isLoading: boolean
}

export default function AssetsOverview({ selectedAsset, isLoading }: AssetsOverviewProps) {
  const isFiat = (code: string) => FIAT_CURRENCIES.includes(code.toUpperCase())

  const formatNumber = (num: number, decimals = 2) => {
    return num.toLocaleString("en-US", {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    })
  }

  const formatCurrency = (num: number, decimals = 2) => {
    const code = selectedAsset.quoteAsset
    if (isFiat(code)) {
      return num.toLocaleString("en-US", {
        style: "currency",
        currency: code.toUpperCase(),
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      })
    } else {
      return formatNumber(num, decimals)
    }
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
  const showIcon = !isFiat(quoteAsset)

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
          <span className={`text-2xl font-medium ${priceColor}`}>
            {formatCurrency(selectedAsset.price, 2)}
            {showIcon ? (
              <CryptoIcon symbol={quoteAsset} className="inline-block ml-1 align-middle" size={22} />
            ) : (
              <span className="ml-1 text-base align-middle">{quoteAsset}</span>
            )}
          </span>
          <div className={`flex items-center ml-2 ${priceChangeColor}`}>
            {isPositiveChange ? (
              <ArrowUp className="h-3 w-3" />
            ) : (
              <ArrowDown className="h-3 w-3" />
            )}
            <span className="ml-0.5 text-sm">
              {isPositiveChange ? "+" : ""}{formatNumber(selectedAsset.priceChangePercent)}%
            </span>
            {selectedAsset.priceChange24h && (
              <span className="ml-1 text-xs opacity-80">
                ({isPositiveChange ? "+" : ""}{formatCurrency(Math.abs(selectedAsset.priceChange24h), 2)})
                {showIcon ? (
                  <CryptoIcon symbol={quoteAsset} className="inline-block ml-1 align-middle" size={16} />
                ) : (
                  <span className="ml-1 text-xs align-middle">{quoteAsset}</span>
                )}
              </span>
            )}
          </div>
        </div>

        <div className="hidden md:flex items-center space-x-6 text-sm">
          <div className="flex flex-col">
            <span className="text-exchange-text-secondary">24h High</span>
            <span className="text-exchange-green">
              {formatCurrency(selectedAsset.high24h)}
              {showIcon && <CryptoIcon symbol={quoteAsset} className="inline-block ml-1 align-middle" size={14} />}
            </span>
          </div>

          <div className="flex flex-col">
            <span className="text-exchange-text-secondary">24h Low</span>
            <span className="text-exchange-red">
              {formatCurrency(selectedAsset.low24h)}
              {showIcon && <CryptoIcon symbol={quoteAsset} className="inline-block ml-1 align-middle" size={14} />}
            </span>
          </div>

          <div className="flex flex-col">
            <span className="text-exchange-text-secondary">24h Volume</span>
            <span>{formatLargeNumber(selectedAsset.volume)}
              <CryptoIcon symbol={selectedAsset.baseAsset} className="inline-block ml-1 align-middle" size={14} />
            </span>
          </div>

          <div className="flex flex-col">
            <span className="text-exchange-text-secondary">24h Turnover</span>
            <span>
              {selectedAsset.turnover24h
                ? formatLargeNumber(selectedAsset.turnover24h)
                : formatLargeNumber(selectedAsset.volume * selectedAsset.price)
              }
              {showIcon ? (
                <CryptoIcon symbol={quoteAsset} className="inline-block ml-1 align-middle" size={14} />
              ) : (
                <span className="ml-1 text-xs align-middle">{quoteAsset}</span>
              )}
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
