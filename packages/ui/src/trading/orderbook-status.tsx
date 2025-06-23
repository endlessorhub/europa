"use client"

import { OrderbookStatus as OrderbookStatusType } from "@europa/types"

export interface OrderbookStatusProps {
  status: OrderbookStatusType
}

export default function OrderbookStatus({ status }: OrderbookStatusProps) {
  return (
    <div className="flex items-center justify-center py-2 text-xs text-muted-foreground border-t border-europa-dark-hover">
      <div className="flex items-center">
        <div
          className={`w-2 h-2 rounded-full mr-2 ${
            status === "connected" ? "bg-europa-green" : status === "connecting" ? "bg-yellow-500" : "bg-europa-red"
          }`}
        />
        Orderbook Status: {status}
      </div>
    </div>
  )
}
