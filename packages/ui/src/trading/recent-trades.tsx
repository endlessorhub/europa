"use client"

import { Trade, Side } from "@europa/types"

export interface RecentTradesProps {
  trades: Trade[]
}

export default function RecentTrades({ trades }: RecentTradesProps) {
  const formatTime = (timestamp: number) => {
    const date = new Date(timestamp)
    return date.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    })
  }

  const formatNumber = (num: number, decimals = 2) => {
    return num.toLocaleString("en-US", {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    })
  }

  return (
    <div className="h-full exchange-card flex flex-col">
      <div className="flex-1 flex flex-col overflow-y-auto scrollbar-thin">
        <div className="grid grid-cols-3 text-xs text-exchange-text-secondary border-b border-exchange-border px-3 py-2">
          <div>Price</div>
          <div className="text-right">Amount</div>
          <div className="text-right">Time</div>
        </div>
        <div className="flex-1 overflow-y-auto">
          {trades.map((trade: Trade) => (
            <div key={trade.id} className="grid grid-cols-3 text-sm px-3 py-1 border-b border-exchange-border">
              <div className={trade.side === Side.BUY ? "text-exchange-green" : "text-exchange-red"}>
                {formatNumber(trade.price)}
              </div>
              <div className="text-right">{trade.amount}</div>
              <div className="text-right text-exchange-text-secondary">{formatTime(trade.timestamp)}</div>
            </div>
          ))}
          {trades.length === 0 && <div className="p-4 text-center text-exchange-text-secondary">No trades yet</div>}
        </div>
      </div>
    </div>
  )
}
