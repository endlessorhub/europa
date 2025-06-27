"use client"

import { useState } from "react"
import TradingViewChart from "@europa/ui/trading/trading-view-chart"
import LatestNews from "@europa/ui/trading/latest-news"
import { EnhancedOrderbook } from "./trading/enhanced-orderbook"
// Enhanced components will be imported when ready
import type { Asset } from "@europa/types"
import { useOrderbookWebsocket, useTradesWebsocket } from "@/lib/websocket"
import { ThemeProvider } from "@/components/theme-provider"
import { ClientOnly } from "./client-only"
import { DragDropLayout, LayoutControls } from "./layout/drag-drop-layout"
import { EnhancedHeader } from "./header/enhanced-header"
import { EnhancedFooter } from "./footer/enhanced-footer"

export default function EnhancedTradingInterface() {
  const [selectedAsset, setSelectedAsset] = useState<Asset>({
    id: "btc-eur",
    baseAsset: "BTC",
    quoteAsset: "EUR",
    name: "Bitcoin",
    price: 51243.67,
    priceChangePercent: 2.34,
    priceChange24h: 1173.45,
    volume: 1243567.89,
    turnover24h: 63742891234.56,
    high24h: 52100.0,
    low24h: 50200.0,
  })

  const { asks, bids, status } = useOrderbookWebsocket(selectedAsset.id)
  const { trades } = useTradesWebsocket(selectedAsset.id)

  // Define all widgets that can be arranged in the layout
  const widgets = {
    chart: (
      <div className="flex flex-col h-full">
        <div className="widget-header px-3 py-2 border-b border-exchange-border flex items-center justify-between cursor-move">
          <div className="text-sm font-medium">Chart</div>
          <div className="text-xs text-exchange-text-secondary">Drag to move</div>
        </div>
        <div className="flex-1 overflow-hidden">
          <TradingViewChart symbol={selectedAsset.id} />
        </div>
      </div>
    ),
    
    orderbook: (
      <div className="flex flex-col h-full">
        <div className="widget-header px-3 py-2 border-b border-exchange-border flex items-center justify-between cursor-move">
          <div className="text-sm font-medium">Orderbook</div>
          <div className="text-xs text-exchange-text-secondary">Drag to move</div>
        </div>
        <div className="flex-1 overflow-hidden">
          <ClientOnly fallback={<div className="flex items-center justify-center h-full text-sm text-exchange-text-secondary">Loading orderbook...</div>}>
            <EnhancedOrderbook
              asks={asks}
              bids={bids}
              status={status}
              onPriceClick={(price) => console.log('Price clicked:', price)}
            />
          </ClientOnly>
        </div>
      </div>
    ),
    
    "recent-trades": (
      <div className="flex flex-col h-full">
        <div className="widget-header px-3 py-2 border-b border-exchange-border flex items-center justify-between cursor-move">
          <div className="text-sm font-medium">Recent Trades</div>
          <div className="text-xs text-exchange-text-secondary">Drag to move</div>
        </div>
        <div className="flex-1 overflow-hidden">
          <ClientOnly fallback={<div className="flex items-center justify-center h-full text-sm text-exchange-text-secondary">Loading trades...</div>}>
            <div className="flex items-center justify-center h-full">
              <div className="text-center space-y-2">
                <div className="text-lg">📈 Enhanced Recent Trades</div>
                <div className="text-sm text-exchange-text-secondary">
                  Improved trades display with pinned headers and animations
                </div>
                <div className="text-xs text-exchange-text-secondary">
                  {trades.length} trades loaded
                </div>
              </div>
            </div>
          </ClientOnly>
        </div>
      </div>
    ),
    
    "order-placement": (
      <div className="flex flex-col h-full">
        <div className="widget-header px-3 py-2 border-b border-exchange-border flex items-center justify-between cursor-move">
          <div className="text-sm font-medium">Place Order</div>
          <div className="text-xs text-exchange-text-secondary">Drag to move</div>
        </div>
        <div className="flex-1 overflow-auto">
          <div className="flex items-center justify-center h-full">
            <div className="text-center space-y-2">
              <div className="text-lg">💰 Enhanced Order Placer</div>
              <div className="text-sm text-exchange-text-secondary">
                Colored buy/sell tabs, price increments, balance display
              </div>
              <div className="text-xs text-exchange-text-secondary">
                Current price: €{selectedAsset.price.toLocaleString()}
              </div>
            </div>
          </div>
        </div>
      </div>
    ),
    
    "order-manager": (
      <div className="flex flex-col h-full">
        <div className="widget-header px-3 py-2 border-b border-exchange-border flex items-center justify-between cursor-move">
          <div className="text-sm font-medium">Orders</div>
          <div className="text-xs text-exchange-text-secondary">Drag to move</div>
        </div>
        <div className="flex-1 overflow-auto">
          <div className="flex items-center justify-center h-full">
            <div className="text-center space-y-2">
              <div className="text-lg">📋 Enhanced Order Manager</div>
              <div className="text-sm text-exchange-text-secondary">
                Assets tab, cancel all button, order/trade history
              </div>
              <div className="text-xs text-exchange-text-secondary">
                Trading pair: {selectedAsset.baseAsset}/{selectedAsset.quoteAsset}
              </div>
            </div>
          </div>
        </div>
      </div>
    ),
    
    "latest-news": (
      <div className="flex flex-col h-full">
        <div className="widget-header px-3 py-2 border-b border-exchange-border flex items-center justify-between cursor-move">
          <div className="text-sm font-medium">Latest News</div>
          <div className="text-xs text-exchange-text-secondary">Drag to move</div>
        </div>
        <div className="flex-1 overflow-auto">
          <LatestNews />
        </div>
      </div>
    ),
  }

  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="dark"
      enableSystem={false}
      disableTransitionOnChange
    >
      <div className="flex flex-col min-h-screen bg-exchange-bg">
        {/* Enhanced Header */}
        <EnhancedHeader 
          selectedAsset={selectedAsset} 
          onAssetChange={setSelectedAsset} 
        />
        
        {/* Layout Controls */}
        <LayoutControls />
        
        {/* Main Trading Interface with Drag & Drop Layout */}
        <div className="flex-1 overflow-hidden">
          <DragDropLayout 
            children={widgets}
            className="h-full"
          />
        </div>
        
        {/* Enhanced Footer */}
        <EnhancedFooter 
          connectionStatus={status}
          selectedAsset={selectedAsset}
        />
      </div>
    </ThemeProvider>
  )
} 