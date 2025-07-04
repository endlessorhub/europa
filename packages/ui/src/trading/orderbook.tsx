"use client"

import { useEffect, useState } from "react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../atoms/tabs"
import type { OrderbookEntry, OrderbookStatus } from "@europa/types"

export interface OrderbookProps {
  asks: OrderbookEntry[]
  bids: OrderbookEntry[]
  status: OrderbookStatus
}

export default function Orderbook({
  asks,
  bids,
  status,
}: OrderbookProps) {
  const [maxTotal, setMaxTotal] = useState(0)
  const [precision, setPrecision] = useState(2)

  useEffect(() => {
    // Find the maximum total for visualization scaling
    const askMax = asks.length > 0 ? asks?.[asks.length - 1]?.total : 0
    const bidMax = bids.length > 0 ? bids?.[bids.length - 1]?.total : 0
    setMaxTotal(Math.max(askMax ?? 0, bidMax ?? 0))
  }, [asks, bids])

  const formatNumber = (num: number, decimals = precision) => {
    return num.toLocaleString("en-US", {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    })
  }

  const renderOrderbookEntry = (entry: OrderbookEntry, type: "ask" | "bid", index: number) => {
    const percentage = maxTotal > 0 ? (entry.total / maxTotal) * 100 : 0

    return (
      <div key={`${type}-${index}`} className="grid grid-cols-3 text-right py-0.5 text-sm relative">
        <div
          className={`absolute top-0 bottom-0 ${type === "ask" ? "bg-exchange-red/10" : "bg-exchange-green/10"}`}
          style={{
            width: `${percentage}%`,
            right: type === "ask" ? 0 : "auto",
            left: type === "bid" ? 0 : "auto",
          }}
        />
        <div className={`relative z-10 ${type === "ask" ? "text-exchange-red" : "text-exchange-green"}`}>
          {formatNumber(entry.price)}
        </div>
        <div className="relative z-10">{formatNumber(entry.amount, 4)}</div>
        <div className="relative z-10 text-exchange-text-secondary">{formatNumber(entry.total, 4)}</div>
      </div>
    )
  }

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-end px-3 py-1">
        <div className="flex items-center">
          <button
            onClick={() => setPrecision(0)}
            className={`px-1 text-xs ${precision === 0 ? "text-exchange-primary" : "text-exchange-text-secondary"}`}
          >
            0
          </button>
          <button
            onClick={() => setPrecision(1)}
            className={`px-1 text-xs ${precision === 1 ? "text-exchange-primary" : "text-exchange-text-secondary"}`}
          >
            1
          </button>
          <button
            onClick={() => setPrecision(2)}
            className={`px-1 text-xs ${precision === 2 ? "text-exchange-primary" : "text-exchange-text-secondary"}`}
          >
            2
          </button>
        </div>
      </div>

      <Tabs defaultValue="both" className="w-full flex-1 flex flex-col">
        <TabsList className="w-full grid grid-cols-3 bg-exchange-bg-light rounded-none h-8">
          <TabsTrigger value="both" className="exchange-tab rounded-none h-8 text-xs">
            Order Book
          </TabsTrigger>
          <TabsTrigger value="bids" className="exchange-tab rounded-none h-8 text-xs">
            Bids
          </TabsTrigger>
          <TabsTrigger value="asks" className="exchange-tab rounded-none h-8 text-xs">
            Asks
          </TabsTrigger>
        </TabsList>

        <TabsContent value="both" className="px-3 flex-1 flex flex-col">
          <div className="grid grid-cols-3 text-right py-1 text-xs text-exchange-text-secondary">
            <div>Price</div>
            <div>Amount</div>
            <div>Total</div>
          </div>

          <div className="flex-1 overflow-y-auto scrollbar-thin overflow-x-hidden">
            <div className="max-h-[120px] overflow-y-auto overflow-x-hidden">
              {asks
                .slice()
                .reverse()
                .map((ask: OrderbookEntry, index: number) => renderOrderbookEntry(ask, "ask", index))}
            </div>

            <div className="py-1 text-center font-medium border-y border-exchange-border my-1">
              <span className={asks[0]?.price && bids[0]?.price && asks[0]?.price > bids[0]?.price ? "text-exchange-red" : "text-exchange-green"}>
                avg: {formatNumber(asks.length > 0 && bids.length > 0 ? ((asks[0]?.price ?? 0) + (bids[0]?.price ?? 0)) / 2 : 0)}
              </span>
            </div>

            <div className="max-h-[120px] overflow-y-auto overflow-x-hidden">
              {bids.map((bid: OrderbookEntry, index: number) => renderOrderbookEntry(bid, "bid", index))}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="bids" className="px-3 flex-1">
          <div className="grid grid-cols-3 text-right py-1 text-xs text-exchange-text-secondary">
            <div>Price</div>
            <div>Amount</div>
            <div>Total</div>
          </div>

          <div className="max-h-[280px] overflow-y-auto overflow-x-hidden">
            {bids.map((bid: OrderbookEntry, index: number) => renderOrderbookEntry(bid, "bid", index))}
          </div>
        </TabsContent>

        <TabsContent value="asks" className="px-3 flex-1">
          <div className="grid grid-cols-3 text-right py-1 text-xs text-exchange-text-secondary">
            <div>Price</div>
            <div>Amount</div>
            <div>Total</div>
          </div>

          <div className="max-h-[280px] overflow-y-auto overflow-x-hidden" >
            {asks.map((ask: OrderbookEntry, index: number) => renderOrderbookEntry(ask, "ask", index))}
          </div>
        </TabsContent>
      </Tabs>

      <div className="px-3 py-1 text-xs text-exchange-text-secondary border-t border-exchange-border flex items-center">
        <div
          className={`w-1.5 h-1.5 rounded-full mr-1.5 ${status === "connected" ? "bg-exchange-green" : status === "connecting" ? "bg-yellow-500" : "bg-exchange-red"
            }`}
        />
        {status}
      </div>
    </div>
  )
}
