"use client"

import { useEffect, useRef } from "react"

declare global {
  interface Window {
    TradingView: any
  }
}

interface TradingViewChartProps {
  symbol: string
}

export default function TradingViewChart({ symbol }: TradingViewChartProps) {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    // Load TradingView widget script
    const script = document.createElement("script")
    script.src = "https://s3.tradingview.com/tv.js"
    script.async = true
    script.onload = initWidget
    document.head.appendChild(script)

    return () => {
      if (document.head.contains(script)) {
        document.head.removeChild(script)
      }
    }
  }, [])

  useEffect(() => {
    if (window.TradingView) {
      initWidget()
    }
  }, [symbol])

  const initWidget = () => {
    if (!containerRef.current || !window.TradingView) return

    // Clear previous widget if any
    containerRef.current.innerHTML = ""

    // Map our symbol format to TradingView format
    // In a real app, you'd map your exchange symbols to TradingView symbols
    const tvSymbol = symbol.replace("-", "")

    new window.TradingView.widget({
      container_id: containerRef.current.id,
      autosize: true,
      symbol: `BINANCE:${tvSymbol}`,
      interval: "30",
      timezone: "Europe/London",
      theme: "dark",
      style: "1",
      locale: "en",
      toolbar_bg: "#161A1E",
      enable_publishing: false,
      hide_top_toolbar: false,
      hide_legend: false,
      save_image: false,
      studies: ["Volume@tv-basicstudies"],
      show_popup_button: true,
      popup_width: "1000",
      popup_height: "650",
      hide_side_toolbar: false,
      allow_symbol_change: true,
      // Hide the right side market details panel
      hide_volume: true,
      hide_market_status: true,
      hide_details: true,
      details: false,
      hotlist: false,
      calendar: false,
      studies_overrides: {},
      overrides: {
        "paneProperties.background": "#161A1E",
        "paneProperties.vertGridProperties.color": "#1E2329",
        "paneProperties.horzGridProperties.color": "#1E2329",
      },
    })
  }

  return (
    <div className="w-full h-full">
      <div id="tradingview_widget" ref={containerRef} className="w-full h-full" />
    </div>
  )
}
