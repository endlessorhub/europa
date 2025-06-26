"use client"

import { useState, useEffect } from "react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../atoms/tabs"
import { Button } from "../atoms/button"
import type { Order } from "@europa/types"

// Mock data for demonstration
const mockOpenOrders: Order[] = [
  {
    id: "1",
    symbol: "btc-eur",
    side: "buy",
    type: "limit",
    price: 50800.0,
    amount: 0.1,
    filled: 0,
    status: "open",
    timestamp: Date.now() - 3600000,
  },
  {
    id: "2",
    symbol: "btc-eur",
    side: "sell",
    type: "limit",
    price: 52000.0,
    amount: 0.05,
    filled: 0,
    status: "open",
    timestamp: Date.now() - 7200000,
  },
]

const mockOrderHistory: Order[] = [
  {
    id: "3",
    symbol: "eth-eur",
    side: "buy",
    type: "limit",
    price: 2500.0,
    amount: 1,
    filled: 1,
    status: "filled",
    timestamp: Date.now() - 86400000,
  },
  {
    id: "4",
    symbol: "btc-eur",
    side: "sell",
    type: "market",
    price: 51200.0,
    amount: 0.02,
    filled: 0.02,
    status: "filled",
    timestamp: Date.now() - 172800000,
  },
  {
    id: "5",
    symbol: "sol-eur",
    side: "buy",
    type: "limit",
    price: 140.0,
    amount: 5,
    filled: 0,
    status: "canceled",
    timestamp: Date.now() - 259200000,
  },
]

export default function OrderManager() {
  const [openOrders, setOpenOrders] = useState<Order[]>(mockOpenOrders)
  const [orderHistory, setOrderHistory] = useState<Order[]>(mockOrderHistory)
  const [isMounted, setIsMounted] = useState(false)

  useEffect(() => {
    setIsMounted(true)
  }, [])

  const formatDate = (timestamp: number) => {
    if (!isMounted) {
      // Return a simple format for SSR to avoid hydration mismatch
      return new Date(timestamp).toISOString().slice(0, 16).replace('T', ' ')
    }
    return new Date(timestamp).toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    })
  }

  const formatNumber = (num: number, decimals = 2) => {
    if (!isMounted) {
      // Return a simple format for SSR
      return num.toFixed(decimals)
    }
    return num.toLocaleString("en-US", {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    })
  }

  const handleCancelOrder = (orderId: string) => {
    // In a real app, you would call your API to cancel the order
    const updatedOrders = openOrders.filter((order) => order.id !== orderId)
    setOpenOrders(updatedOrders)

    // Add to order history as canceled
    const canceledOrder = openOrders.find((order) => order.id === orderId)
    if (canceledOrder) {
      const updatedOrder = { ...canceledOrder, status: "canceled" as const }
      setOrderHistory([updatedOrder, ...orderHistory])
    }
  }

  const handleCancelAll = () => {
    // In a real app, you would call your API to cancel all orders
    const canceledOrders = openOrders.map((order) => ({ ...order, status: "canceled" as const }))
    setOrderHistory([...canceledOrders, ...orderHistory])
    setOpenOrders([])
  }

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-end px-3 py-1">
        {openOrders.length > 0 && (
          <Button
            variant="outline"
            size="sm"
            onClick={handleCancelAll}
            className="h-6 text-xs border-exchange-border hover:bg-exchange-bg-lighter"
          >
            Cancel All
          </Button>
        )}
      </div>

      <Tabs defaultValue="open" className="w-full flex-1 flex flex-col">
        <TabsList className="w-full grid grid-cols-3 bg-exchange-bg-light rounded-none h-8">
          <TabsTrigger value="open" className="exchange-tab rounded-none h-8 text-xs">
            Open Orders
          </TabsTrigger>
          <TabsTrigger value="history" className="exchange-tab rounded-none h-8 text-xs">
            Order History
          </TabsTrigger>
          <TabsTrigger value="trades" className="exchange-tab rounded-none h-8 text-xs">
            Trade History
          </TabsTrigger>
        </TabsList>

        <TabsContent value="open" className="p-0 flex-1 overflow-auto">
          <div className="overflow-x-auto h-full">
            <table className="w-full">
              <thead>
                <tr className="text-xs text-exchange-text-secondary border-b border-exchange-border">
                  <th className="px-3 py-2 text-left">Date</th>
                  <th className="px-3 py-2 text-left">Pair</th>
                  <th className="px-3 py-2 text-left">Type</th>
                  <th className="px-3 py-2 text-left">Side</th>
                  <th className="px-3 py-2 text-right">Price</th>
                  <th className="px-3 py-2 text-right">Amount</th>
                  <th className="px-3 py-2 text-right">Filled</th>
                  <th className="px-3 py-2 text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {openOrders.map((order) => (
                  <tr key={order.id} className="exchange-table-row">
                    <td className="px-3 py-2 text-sm">{formatDate(order.timestamp)}</td>
                    <td className="px-3 py-2 text-sm">{order.symbol.toUpperCase().replace("-", "/")}</td>
                    <td className="px-3 py-2 text-sm capitalize">{order.type}</td>
                    <td
                      className={`px-3 py-2 text-sm capitalize ${
                        order.side === "buy" ? "text-exchange-green" : "text-exchange-red"
                      }`}
                    >
                      {order.side}
                    </td>
                    <td className="px-3 py-2 text-sm text-right">{formatNumber(order.price)}</td>
                    <td className="px-3 py-2 text-sm text-right">{formatNumber(order.amount, 6)}</td>
                    <td className="px-3 py-2 text-sm text-right">
                      {formatNumber(order.filled, 6)} ({isMounted ? Math.round((order.filled / order.amount) * 100) : ((order.filled / order.amount) * 100).toFixed(0)}%)
                    </td>
                    <td className="px-3 py-2 text-sm text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleCancelOrder(order.id)}
                        className="h-6 text-xs hover:bg-exchange-red/10 hover:text-exchange-red"
                      >
                        Cancel
                      </Button>
                    </td>
                  </tr>
                ))}
                {openOrders.length === 0 && (
                  <tr>
                    <td colSpan={8} className="px-3 py-8 text-center text-exchange-text-secondary">
                      No open orders
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </TabsContent>

        <TabsContent value="history" className="p-0 flex-1 overflow-auto">
          <div className="overflow-x-auto h-full">
            <table className="w-full">
              <thead>
                <tr className="text-xs text-exchange-text-secondary border-b border-exchange-border">
                  <th className="px-3 py-2 text-left">Date</th>
                  <th className="px-3 py-2 text-left">Pair</th>
                  <th className="px-3 py-2 text-left">Type</th>
                  <th className="px-3 py-2 text-left">Side</th>
                  <th className="px-3 py-2 text-right">Price</th>
                  <th className="px-3 py-2 text-right">Amount</th>
                  <th className="px-3 py-2 text-right">Status</th>
                </tr>
              </thead>
              <tbody>
                {orderHistory.map((order) => (
                  <tr key={order.id} className="exchange-table-row">
                    <td className="px-3 py-2 text-sm">{formatDate(order.timestamp)}</td>
                    <td className="px-3 py-2 text-sm">{order.symbol.toUpperCase().replace("-", "/")}</td>
                    <td className="px-3 py-2 text-sm capitalize">{order.type}</td>
                    <td
                      className={`px-3 py-2 text-sm capitalize ${
                        order.side === "buy" ? "text-exchange-green" : "text-exchange-red"
                      }`}
                    >
                      {order.side}
                    </td>
                    <td className="px-3 py-2 text-sm text-right">{formatNumber(order.price)}</td>
                    <td className="px-3 py-2 text-sm text-right">{formatNumber(order.amount, 6)}</td>
                    <td className="px-3 py-2 text-sm text-right capitalize">
                      <span
                        className={`px-2 py-1 rounded-full text-xs ${
                          order.status === "filled"
                            ? "bg-exchange-green/20 text-exchange-green"
                            : order.status === "canceled"
                              ? "bg-gray-500/20 text-gray-400"
                              : "bg-yellow-500/20 text-yellow-500"
                        }`}
                      >
                        {order.status}
                      </span>
                    </td>
                  </tr>
                ))}
                {orderHistory.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-3 py-8 text-center text-exchange-text-secondary">
                      No order history
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </TabsContent>

        <TabsContent value="trades" className="p-0 flex-1 overflow-auto">
          <div className="overflow-x-auto h-full">
            <table className="w-full">
              <thead>
                <tr className="text-xs text-exchange-text-secondary border-b border-exchange-border">
                  <th className="px-3 py-2 text-left">Date</th>
                  <th className="px-3 py-2 text-left">Pair</th>
                  <th className="px-3 py-2 text-left">Side</th>
                  <th className="px-3 py-2 text-right">Price</th>
                  <th className="px-3 py-2 text-right">Amount</th>
                  <th className="px-3 py-2 text-right">Fee</th>
                  <th className="px-3 py-2 text-right">Total</th>
                </tr>
              </thead>
              <tbody>
                {orderHistory
                  .filter((order) => order.status === "filled")
                  .map((order) => (
                    <tr key={order.id} className="exchange-table-row">
                      <td className="px-3 py-2 text-sm">{formatDate(order.timestamp)}</td>
                      <td className="px-3 py-2 text-sm">{order.symbol.toUpperCase().replace("-", "/")}</td>
                      <td
                        className={`px-3 py-2 text-sm capitalize ${
                          order.side === "buy" ? "text-exchange-green" : "text-exchange-red"
                        }`}
                      >
                        {order.side}
                      </td>
                      <td className="px-3 py-2 text-sm text-right">{formatNumber(order.price)}</td>
                      <td className="px-3 py-2 text-sm text-right">{formatNumber(order.amount, 6)}</td>
                      <td className="px-3 py-2 text-sm text-right">
                        {formatNumber(order.price * order.amount * 0.001)}
                      </td>
                      <td className="px-3 py-2 text-sm text-right">{formatNumber(order.price * order.amount)}</td>
                    </tr>
                  ))}
                {orderHistory.filter((order) => order.status === "filled").length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-3 py-8 text-center text-exchange-text-secondary">
                      No trade history
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
