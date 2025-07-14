"use client"

import { useEffect, useState, useMemo, useCallback } from "react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../atoms/tabs"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "../atoms/dropdown-menu"
import { Button } from "../atoms/button"
import { ChevronDown, BookOpen, TrendingUp, TrendingDown } from "lucide-react"
import { Side } from "@europa/types"
import type { OrderbookEntry, OrderbookData } from "@europa/types"

interface AggregatedEntry {
  price: number
  amount: number
  total: number
  side: Side
  timestamp: number
}

interface OrderbookProps extends OrderbookData {
  lastTradedPrice?: number
  previousTradedPrice?: number
}

export default function Orderbook({
  asks,
  bids,
  lastTradedPrice,
  previousTradedPrice
}: OrderbookProps) {
  const [maxTotal, setMaxTotal] = useState(0)
  const [maxAmount, setMaxAmount] = useState(0)
  const [aggregation, setAggregation] = useState(0.01)
  const [selectedView, setSelectedView] = useState<"both" | "bids" | "asks">("both")

  // Dynamic aggregation options based on current price levels
  const aggregationOptions = useMemo(() => {
    if (asks.length === 0 && bids.length === 0) return [0.01, 0.1, 1, 10]

    const allPrices = [...asks, ...bids].map(entry => entry.price)
    const avgPrice = allPrices.reduce((sum, price) => sum + price, 0) / allPrices.length

    // Dynamic precision based on price level (like Bitcoin 2dp for lowest level)
    let baseStep = 0.01
    if (avgPrice >= 10000) baseStep = 1      // Bitcoin level
    else if (avgPrice >= 1000) baseStep = 0.1
    else if (avgPrice >= 100) baseStep = 0.01
    else baseStep = 0.001

    return [
      baseStep,
      baseStep * 10,
      baseStep * 100,
      baseStep * 1000
    ].filter(step => step > 0)
  }, [asks, bids])

  // Aggregate orderbook entries by price levels
  const aggregateEntries = useCallback((entries: OrderbookEntry[], side: Side) => {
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
    result.sort((a, b) => side === Side.BUY ? b.price - a.price : a.price - b.price)

    let cumulative = 0
    result.forEach(entry => {
      cumulative += entry.amount
      entry.total = cumulative
    })

    return result
  }, [aggregation])

  const aggregatedAsks = useMemo(() => aggregateEntries(asks, Side.SELL), [asks, aggregateEntries])
  const aggregatedBids = useMemo(() => aggregateEntries(bids, Side.BUY), [bids, aggregateEntries])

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
    const askMaxTotal = aggregatedAsks.length > 0 ? Math.max(...aggregatedAsks.map(a => a.total)) : 0
    const bidMaxTotal = aggregatedBids.length > 0 ? Math.max(...aggregatedBids.map(b => b.total)) : 0
    setMaxTotal(Math.max(askMaxTotal, bidMaxTotal))

    const askMaxAmount = aggregatedAsks.length > 0 ? Math.max(...aggregatedAsks.map(a => a.amount)) : 0
    const bidMaxAmount = aggregatedBids.length > 0 ? Math.max(...aggregatedBids.map(b => b.amount)) : 0
    setMaxAmount(Math.max(askMaxAmount, bidMaxAmount))
  }, [aggregatedAsks, aggregatedBids])

  const formatNumber = (num: number, decimals?: number) => {
    const precision = decimals ?? (aggregation >= 1 ? 0 : aggregation >= 0.1 ? 1 : aggregation >= 0.01 ? 2 : 3)
    return num.toLocaleString("en-US", {
      minimumFractionDigits: precision,
      maximumFractionDigits: precision,
    })
  }

  const formatPrice = (price: number) => {
    const decimals = aggregation >= 1 ? 0 : aggregation >= 0.1 ? 1 : aggregation >= 0.01 ? 2 : 3
    return formatNumber(price, decimals)
  }

  const renderOrderbookEntry = (entry: AggregatedEntry, type: "ask" | "bid", index: number) => {
    const totalPercentage = maxTotal > 0 ? (entry.total / maxTotal) * 100 : 0
    const amountPercentage = maxAmount > 0 ? (entry.amount / maxAmount) * 100 : 0

    return (
      <div
        key={`${type}-${entry.price}-${index}`}
        className="grid grid-cols-3 text-right py-0.5 text-xs relative transition-all duration-200 hover:bg-exchange-bg-light/50"
      >
        {/* Two background bars */}
        <div
          className={`absolute top-0 bottom-0 transition-all duration-300 ${
            type === "ask" ? "bg-exchange-red/8" : "bg-exchange-green/8"
          }`}
          style={{
            width: `${totalPercentage}%`,
            right: 0
          }}
        />
        <div
          className={`absolute top-0 bottom-0 transition-all duration-300 ${
            type === "ask" ? "bg-exchange-red/15" : "bg-exchange-green/15"
          }`}
          style={{
            width: `${amountPercentage}%`,
            right: 0
          }}
        />
        <div className={`relative z-10 ${type === "ask" ? "text-exchange-red" : "text-exchange-green"} font-medium`}>
          {formatPrice(entry.price)}
        </div>
        <div className="relative z-10 text-exchange-text-primary">{formatNumber(entry.amount, 4)}</div>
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

    // Determine if last trade was up or down
    const isLastTradeUp = lastTradedPrice && previousTradedPrice ? lastTradedPrice > previousTradedPrice : true

    return (
      <div className="py-2 px-3 bg-exchange-bg-light/30 border-y border-exchange-border/50">
        <div className="flex items-center justify-between text-xs">
          <div className="text-exchange-text-secondary">
            {formatPrice(spread)} ({spreadPercent.toFixed(2)}%)
          </div>
          {lastTradedPrice && (
            <div className={`font-medium ${isLastTradeUp ? "text-exchange-green" : "text-exchange-red"}`}>
              {formatPrice(lastTradedPrice)}
            </div>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="h-full flex flex-col">
      {/* Controls */}
      <div className="flex items-center justify-between px-3 py-2 border-b border-exchange-border">
        <div className="flex items-center gap-3">
          {/* Icons and Aggregation */}
          <Tabs value={selectedView} onValueChange={(value) => setSelectedView(value as any)}>
            <TabsList className="grid grid-cols-3 bg-exchange-bg-light rounded h-7 p-0.5">
              <TabsTrigger
                value="both"
                className="h-6 w-6 p-0 data-[state=active]:bg-exchange-primary"
              >
                <BookOpen className="h-3 w-3" />
              </TabsTrigger>
              <TabsTrigger
                value="bids"
                className="h-6 w-6 p-0 data-[state=active]:bg-exchange-green"
              >
                <TrendingUp className="h-3 w-3" />
              </TabsTrigger>
              <TabsTrigger
                value="asks"
                className="h-6 w-6 p-0 data-[state=active]:bg-exchange-red"
              >
                <TrendingDown className="h-3 w-3" />
              </TabsTrigger>
            </TabsList>
          </Tabs>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="h-7 px-2 text-xs">
                {aggregation >= 1 ? aggregation.toString() : aggregation.toFixed(aggregation >= 0.1 ? 1 : aggregation >= 0.01 ? 2 : 3)}
                <ChevronDown className="h-3 w-3 ml-1" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="bg-exchange-bg-lighter border-exchange-border">
              {aggregationOptions.map(option => (
                <DropdownMenuItem
                  key={option}
                  onClick={() => setAggregation(option)}
                  className={`text-xs ${aggregation === option ? "text-exchange-primary bg-exchange-primary/10" : ""}`}
                >
                  {option >= 1 ? option.toString() : option.toFixed(option >= 0.1 ? 1 : option >= 0.01 ? 2 : 3)}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <Tabs value={selectedView} onValueChange={(value) => setSelectedView(value as any)} className="flex-1 flex flex-col">
        <TabsContent value="both" className="px-3 flex-1 flex flex-col mt-0">
          <div className="grid grid-cols-3 text-right py-2 text-xs font-medium text-exchange-text-secondary border-b border-exchange-border">
            <div>Price</div>
            <div>Amount</div>
            <div>Total</div>
          </div>

          <div className="flex-1 overflow-y-auto scrollbar-thin overflow-x-hidden">
            <div className="max-h-[140px] overflow-y-auto overflow-x-hidden">
              {aggregatedAsks
                .slice()
                .reverse()
                .map((ask, index) => renderOrderbookEntry(ask, "ask", index))}
            </div>

            {renderSpread()}

            <div className="max-h-[140px] overflow-y-auto overflow-x-hidden">
              {aggregatedBids.map((bid, index) => renderOrderbookEntry(bid, "bid", index))}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="bids" className="px-3 flex-1 flex flex-col mt-0">
          <div className="grid grid-cols-3 text-right py-2 text-xs font-medium text-exchange-text-secondary border-b border-exchange-border">
            <div>Price</div>
            <div>Amount</div>
            <div>Total</div>
          </div>

          <div className="flex-1 overflow-y-auto scrollbar-thin overflow-x-hidden">
            {aggregatedBids.map((bid, index) => renderOrderbookEntry(bid, "bid", index))}
          </div>
        </TabsContent>

        <TabsContent value="asks" className="px-3 flex-1 flex flex-col mt-0">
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

      {/* Bid/Ask Ratio Bar - Moved to bottom */}
      <div className="px-3 py-2 border-t border-exchange-border">
        <div className="flex items-center justify-between mb-1">
          <span className="text-xs text-exchange-text-secondary">Buy {bidAskRatio.bidRatio.toFixed(1)}%</span>
          <span className="text-xs text-exchange-text-secondary">Sell {bidAskRatio.askRatio.toFixed(1)}%</span>
        </div>
        <div className="h-2 bg-exchange-border rounded-full overflow-hidden flex">
          <div
            className="h-full bg-exchange-green transition-all duration-300"
            style={{ width: `${bidAskRatio.bidRatio}%` }}
          />
          <div
            className="h-full bg-exchange-red transition-all duration-300"
            style={{ width: `${bidAskRatio.askRatio}%` }}
          />
        </div>
      </div>
    </div>
  )
}
