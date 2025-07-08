"use client"

import { useEffect, useState, useMemo, useCallback } from "react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../atoms/tabs"
import type { OrderbookEntry } from "@europa/types"

export interface OrderbookProps {
  asks: OrderbookEntry[]
  bids: OrderbookEntry[]
}

interface AggregatedEntry {
  price: number
  amount: number
  total: number
  side: "buy" | "sell"
  timestamp: number
}

export default function Orderbook({
  asks,
  bids
}: OrderbookProps) {
  const [maxTotal, setMaxTotal] = useState(0)
  const [precision, setPrecision] = useState(2)
  const [aggregation, setAggregation] = useState(0.01)
  const [selectedView, setSelectedView] = useState<"both" | "bids" | "asks">("both")

  // Dynamic aggregation options based on current price levels
  const aggregationOptions = useMemo(() => {
    if (asks.length === 0 && bids.length === 0) return [0.01, 0.1, 1, 10]
    
    const allPrices = [...asks, ...bids].map(entry => entry.price)
    const minPrice = Math.min(...allPrices)
    const maxPrice = Math.max(...allPrices)
    const priceRange = maxPrice - minPrice
    
    // Generate appropriate aggregation levels
    const baseStep = Math.pow(10, Math.floor(Math.log10(priceRange / 100)))
    return [
      baseStep * 0.1,
      baseStep,
      baseStep * 10,
      baseStep * 100
    ].filter(step => step > 0)
  }, [asks, bids])

  // Aggregate orderbook entries by price levels
  const aggregateEntries = useCallback((entries: OrderbookEntry[], side: "buy" | "sell") => {
    if (entries.length === 0) return []
    
    const aggregated = new Map<number, AggregatedEntry>()
    
    entries.forEach(entry => {
      const aggregatedPrice = Math.floor(entry.price / aggregation) * aggregation
      
      if (aggregated.has(aggregatedPrice)) {
        const existing = aggregated.get(aggregatedPrice)!
        existing.amount += entry.amount
      } else {
        aggregated.set(aggregatedPrice, {
          price: aggregatedPrice,
          amount: entry.amount,
          total: 0,
          side,
          timestamp: entry.timestamp
        })
      }
    })
    
    const result = Array.from(aggregated.values())
    
    // Sort and calculate cumulative totals
    result.sort((a, b) => side === "buy" ? b.price - a.price : a.price - b.price)
    
    let cumulative = 0
    result.forEach(entry => {
      cumulative += entry.amount
      entry.total = cumulative
    })
    
    return result
  }, [aggregation])

  const aggregatedAsks = useMemo(() => aggregateEntries(asks, "sell"), [asks, aggregateEntries])
  const aggregatedBids = useMemo(() => aggregateEntries(bids, "buy"), [bids, aggregateEntries])

  // Calculate bid/ask ratio
  const bidAskRatio = useMemo(() => {
    const totalBidVolume = aggregatedBids.reduce((sum, bid) => sum + bid.amount, 0)
    const totalAskVolume = aggregatedAsks.reduce((sum, ask) => sum + ask.amount, 0)
    const totalVolume = totalBidVolume + totalAskVolume
    
    if (totalVolume === 0) return { bidRatio: 50, askRatio: 50 }
    
    return {
      bidRatio: (totalBidVolume / totalVolume) * 100,
      askRatio: (totalAskVolume / totalVolume) * 100
    }
  }, [aggregatedBids, aggregatedAsks])

  useEffect(() => {
    const askMax = aggregatedAsks.length > 0 ? Math.max(...aggregatedAsks.map(a => a.total)) : 0
    const bidMax = aggregatedBids.length > 0 ? Math.max(...aggregatedBids.map(b => b.total)) : 0
    setMaxTotal(Math.max(askMax, bidMax))
  }, [aggregatedAsks, aggregatedBids])

  const formatNumber = (num: number, decimals = precision) => {
    return num.toLocaleString("en-US", {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    })
  }

  const formatPrice = (price: number) => {
    const decimals = aggregation >= 1 ? 0 : aggregation >= 0.1 ? 1 : aggregation >= 0.01 ? 2 : 3
    return formatNumber(price, decimals)
  }

  const renderOrderbookEntry = (entry: AggregatedEntry, type: "ask" | "bid", index: number) => {
    const percentage = maxTotal > 0 ? (entry.total / maxTotal) * 100 : 0
    
    return (
      <div 
        key={`${type}-${entry.price}-${index}`}
        className="grid grid-cols-3 text-right py-0.5 text-sm relative transition-all duration-200 hover:bg-exchange-bg-light/50"
      >
        <div
          className={`absolute top-0 bottom-0 transition-all duration-300 ${type === "ask" ? "bg-exchange-red/10" : "bg-exchange-green/10"}`}
          style={{
            width: `${percentage}%`,
            right: type === "ask" ? 0 : "auto",
            left: type === "bid" ? 0 : "auto",
          }}
        />
        <div className={`relative z-10 ${type === "ask" ? "text-exchange-red" : "text-exchange-green"}`}>
          {formatPrice(entry.price)}
        </div>
        <div className="relative z-10">{formatNumber(entry.amount, 4)}</div>
        <div className="relative z-10 text-exchange-text-secondary">{formatNumber(entry.total, 4)}</div>
      </div>
    )
  }

  const renderSpread = () => {
    if (aggregatedAsks.length === 0 || aggregatedBids.length === 0) return null
    
    const bestAsk = aggregatedAsks[0]?.price
    const bestBid = aggregatedBids[0]?.price
    
    if (!bestAsk || !bestBid) return null
    
    const spread = bestAsk - bestBid
    const spreadPercent = bestBid > 0 ? (spread / bestBid) * 100 : 0
    
    return (
      <div className="py-2 text-center font-medium border-y border-exchange-border my-1">
        <span className="text-sm">
          Spread: {formatPrice(spread)} ({spreadPercent.toFixed(2)}%)
        </span>
      </div>
    )
  }

  return (
    <div className="h-full flex flex-col">
      {/* Controls */}
      <div className="flex items-center justify-between px-3 py-2 border-b border-exchange-border">
        <div className="flex items-center gap-2">
          <span className="text-xs text-exchange-text-secondary">Aggregation:</span>
          <div className="flex items-center gap-1">
            {aggregationOptions.map(option => (
              <button
                key={option}
                onClick={() => setAggregation(option)}
                className={`px-2 py-1 text-xs rounded transition-colors ${aggregation === option
                  ? "bg-exchange-primary text-white"
                  : "text-exchange-text-secondary hover:text-exchange-text-primary hover:bg-exchange-bg-light"
                }`}
              >
                {option >= 1 ? option.toString() : option.toFixed(2)}
              </button>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-1">
          <span className="text-xs text-exchange-text-secondary">Precision:</span>
          {[0, 1, 2, 3].map(p => (
            <button
              key={p}
              onClick={() => setPrecision(p)}
              className={`px-1 text-xs transition-colors ${precision === p ? "text-exchange-primary" : "text-exchange-text-secondary hover:text-exchange-text-primary"}`}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      {/* Bid/Ask Ratio Bar */}
      <div className="px-3 py-2 border-b border-exchange-border">
        <div className="flex items-center justify-between mb-1">
          <span className="text-xs text-exchange-green">Bids {bidAskRatio.bidRatio.toFixed(1)}%</span>
          <span className="text-xs text-exchange-red">Asks {bidAskRatio.askRatio.toFixed(1)}%</span>
        </div>
        <div className="h-2 bg-exchange-border rounded-full overflow-hidden">
          <div 
            className="h-full bg-exchange-green transition-all duration-300"
            style={{ width: `${bidAskRatio.bidRatio}%` }}
          />
        </div>
      </div>

      {/* Enhanced Tabs */}
      <Tabs value={selectedView} onValueChange={(value) => setSelectedView(value as any)} className="flex-1 flex flex-col">
        <TabsList className="w-full grid grid-cols-3 bg-exchange-bg-light rounded-none h-10">
          <TabsTrigger 
            value="both" 
            className="exchange-tab rounded-lg mx-1 h-8 text-xs font-medium transition-all duration-200 data-[state=active]:bg-exchange-primary data-[state=active]:text-white"
          >
            Book
          </TabsTrigger>
          <TabsTrigger 
            value="bids" 
            className="exchange-tab rounded-lg mx-1 h-8 text-xs font-medium transition-all duration-200 data-[state=active]:bg-exchange-green data-[state=active]:text-white"
          >
            Bids
          </TabsTrigger>
          <TabsTrigger 
            value="asks" 
            className="exchange-tab rounded-lg mx-1 h-8 text-xs font-medium transition-all duration-200 data-[state=active]:bg-exchange-red data-[state=active]:text-white"
          >
            Asks
          </TabsTrigger>
        </TabsList>

        <TabsContent value="both" className="px-3 flex-1 flex flex-col">
          <div className="grid grid-cols-3 text-right py-2 text-xs font-medium text-exchange-text-secondary border-b border-exchange-border">
            <div>Price</div>
            <div>Amount</div>
            <div>Total</div>
          </div>

          <div className="flex-1 overflow-y-auto scrollbar-thin overflow-x-hidden">
            <div className="max-h-[120px] overflow-y-auto overflow-x-hidden">
              {aggregatedAsks
                .slice()
                .reverse()
                .map((ask, index) => renderOrderbookEntry(ask, "ask", index))}
            </div>

            {renderSpread()}

            <div className="max-h-[120px] overflow-y-auto overflow-x-hidden">
              {aggregatedBids.map((bid, index) => renderOrderbookEntry(bid, "bid", index))}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="bids" className="px-3 flex-1 flex flex-col">
          <div className="grid grid-cols-3 text-right py-2 text-xs font-medium text-exchange-text-secondary border-b border-exchange-border">
            <div>Price</div>
            <div>Amount</div>
            <div>Total</div>
          </div>

          <div className="flex-1 overflow-y-auto scrollbar-thin overflow-x-hidden">
            {aggregatedBids.map((bid, index) => renderOrderbookEntry(bid, "bid", index))}
          </div>
        </TabsContent>

        <TabsContent value="asks" className="px-3 flex-1 flex flex-col">
          <div className="grid grid-cols-3 text-right py-2 text-xs font-medium text-exchange-text-secondary border-b border-exchange-border">
            <div>Price</div>
            <div>Amount</div>
            <div>Total</div>
          </div>

          <div className="flex-1 overflow-y-auto scrollbar-thin overflow-x-hidden">
            {aggregatedAsks.map((ask, index) => renderOrderbookEntry(ask, "ask", index))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
