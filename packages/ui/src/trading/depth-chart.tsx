"use client"

import { useEffect, useRef } from "react"
import type { OrderbookEntry } from "@europa/types"

export interface DepthChartProps {
  asks: OrderbookEntry[]
  bids: OrderbookEntry[]
}

export default function DepthChart({ asks, bids }: DepthChartProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    if (!canvasRef.current || asks.length === 0 || bids.length === 0) return

    const canvas = canvasRef.current
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height)

    // Set dimensions
    const width = canvas.width
    const height = canvas.height
    const padding = { top: 10, right: 10, bottom: 20, left: 40 }
    const chartWidth = width - padding.left - padding.right
    const chartHeight = height - padding.top - padding.bottom

    // Find min and max prices
    const minPrice = Math.min(...bids.map((bid: OrderbookEntry) => bid.price)) * 0.995
    const maxPrice = Math.max(...asks.map((ask: OrderbookEntry) => ask.price)) * 1.005
    const priceRange = maxPrice - minPrice

    // Find max total
    const maxTotal = Math.max(
      asks.length > 0 ? asks[asks.length - 1]?.total ?? 0 : 0,
      bids.length > 0 ? bids[bids.length - 1]?.total ?? 0 : 0,
    )

    // Draw axes
    ctx.beginPath()
    ctx.strokeStyle = "#2B3139"
    ctx.moveTo(padding.left, height - padding.bottom)
    ctx.lineTo(width - padding.right, height - padding.bottom)
    ctx.stroke()

    ctx.beginPath()
    ctx.moveTo(padding.left, padding.top)
    ctx.lineTo(padding.left, height - padding.bottom)
    ctx.stroke()

    // Draw price labels
    ctx.fillStyle = "#848E9C"
    ctx.font = "10px Inter, sans-serif"
    ctx.textAlign = "center"

    const numPriceTicks = 5
    for (let i = 0; i <= numPriceTicks; i++) {
      const price = minPrice + (priceRange * i) / numPriceTicks
      const x = padding.left + (chartWidth * i) / numPriceTicks

      ctx.fillText(price.toFixed(2), x, height - padding.bottom + 15)

      ctx.beginPath()
      ctx.strokeStyle = "#1E2329"
      ctx.moveTo(x, padding.top)
      ctx.lineTo(x, height - padding.bottom)
      ctx.stroke()
    }

    // Draw total labels
    ctx.textAlign = "right"
    const numTotalTicks = 4
    for (let i = 0; i <= numTotalTicks; i++) {
      const total = (maxTotal * i) / numTotalTicks
      const y = height - padding.bottom - (chartHeight * i) / numTotalTicks

      ctx.fillText(total.toFixed(2), padding.left - 5, y + 3)

      ctx.beginPath()
      ctx.strokeStyle = "#1E2329"
      ctx.moveTo(padding.left, y)
      ctx.lineTo(width - padding.right, y)
      ctx.stroke()
    }

    // Draw bids (buy orders)
    ctx.beginPath()
    ctx.fillStyle = "rgba(14, 203, 129, 0.2)"
    ctx.strokeStyle = "rgba(14, 203, 129, 0.8)"

    const firstBid = bids[0]
    if (!firstBid) return
    let startX = padding.left + ((firstBid.price - minPrice) / priceRange) * chartWidth
    ctx.moveTo(startX, height - padding.bottom)

    bids.forEach((bid: OrderbookEntry) => {
      const x = padding.left + ((bid.price - minPrice) / priceRange) * chartWidth
      const y = height - padding.bottom - (bid.total / maxTotal) * chartHeight
      ctx.lineTo(x, y)
    })

    const lastBid = bids[bids.length - 1]
    if (!lastBid) return
    ctx.lineTo(padding.left, height - padding.bottom - (lastBid.total / maxTotal) * chartHeight)
    ctx.lineTo(padding.left, height - padding.bottom)
    ctx.closePath()
    ctx.fill()
    ctx.stroke()

    // Draw asks (sell orders)
    ctx.beginPath()
    ctx.fillStyle = "rgba(246, 70, 93, 0.2)"
    ctx.strokeStyle = "rgba(246, 70, 93, 0.8)"

    const firstAsk = asks[0]
    if (!firstAsk) return
    startX = padding.left + ((firstAsk.price - minPrice) / priceRange) * chartWidth
    ctx.moveTo(startX, height - padding.bottom)

    asks.forEach((ask: OrderbookEntry) => {
      const x = padding.left + ((ask.price - minPrice) / priceRange) * chartWidth
      const y = height - padding.bottom - (ask.total / maxTotal) * chartHeight
      ctx.lineTo(x, y)
    })

    const lastAsk = asks[asks.length - 1]
    if (!lastAsk) return
    ctx.lineTo(width - padding.right, height - padding.bottom - (lastAsk.total / maxTotal) * chartHeight)
    ctx.lineTo(width - padding.right, height - padding.bottom)
    ctx.closePath()
    ctx.fill()
    ctx.stroke()

    // Draw mid price line
    if (!firstAsk || !firstBid) return
    const midPrice = (firstAsk.price + firstBid.price) / 2
    const midX = padding.left + ((midPrice - minPrice) / priceRange) * chartWidth

    ctx.beginPath()
    ctx.strokeStyle = "#848E9C"
    ctx.setLineDash([5, 5])
    ctx.moveTo(midX, padding.top)
    ctx.lineTo(midX, height - padding.bottom)
    ctx.stroke()
    ctx.setLineDash([])
  }, [asks, bids])

  return (
    <div className="h-full exchange-card flex flex-col">
      <div className="px-3 py-2 border-b border-exchange-border">
        <div className="text-sm font-medium">Depth Chart</div>
      </div>
      <div className="p-3 flex-1">
        <canvas ref={canvasRef} width={400} height={300} className="w-full h-full" />
      </div>
    </div>
  )
}
