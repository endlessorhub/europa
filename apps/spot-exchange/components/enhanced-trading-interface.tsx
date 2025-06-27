"use client";

import { useState, useEffect } from "react";
import TradingViewChart from "@europa/ui/trading/trading-view-chart";
import LatestNews from "@europa/ui/trading/latest-news";
import { EnhancedOrderbook } from "./trading/enhanced-orderbook";
import { EnhancedOrderPlacer } from "./trading/enhanced-order-placer";
import { EnhancedRecentTrades } from "./trading/enhanced-recent-trades";
import { EnhancedOrderManager } from "./trading/enhanced-order-manager";
import { DepthChart } from "./trading/depth-chart";
import type { Asset } from "@europa/types";
import {
  useOrderbookWebsocket,
  useTradesWebsocket,
  useAlphaPointInstruments,
} from "@/lib/alphapoint-hooks";
import { ThemeProvider } from "@/components/theme-provider";
import { ClientOnly } from "./client-only";
import { DragDropLayout, LayoutControls } from "./layout/drag-drop-layout";
import { EnhancedHeader } from "./header/enhanced-header";
import { EnhancedFooter } from "./footer/enhanced-footer";
import WebSocketDebug from "./debug/websocket-debug";

export default function EnhancedTradingInterface() {
  // Get real instrument data
  const { instruments, loading: instrumentsLoading } = useAlphaPointInstruments();
  
  // Initialize with fallback, then update with real data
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
  });



  // Update selectedAsset with real data when available
  useEffect(() => {
    if (!instrumentsLoading && instruments.length > 0) {
      const currentInstrument = instruments.find(asset => asset.id === selectedAsset.id) || instruments[0];
      if (currentInstrument && currentInstrument.price > 0) {
        setSelectedAsset(currentInstrument);
      }
    }
  }, [instruments, instrumentsLoading, selectedAsset.id]);

  const {
    asks,
    bids,
    status: rawStatus,
  } = useOrderbookWebsocket(selectedAsset.id);
  const { trades } = useTradesWebsocket(selectedAsset.id);

  // Stable connection status to prevent footer vibration
  // Only update status if it's stable for at least 2 seconds
  const [stableStatus, setStableStatus] = useState<
    "connected" | "connecting" | "disconnected"
  >("connecting");

  useEffect(() => {
    // Debounce status changes to prevent rapid flickering
    const timer = setTimeout(() => {
      setStableStatus(rawStatus);
    }, 2000); // 2 second delay before updating status

    return () => clearTimeout(timer);
  }, [rawStatus]);

  // Handle order submission
  const handleOrderSubmit = (orderDetails: any) => {
    console.log("Order submitted:", orderDetails);
    // Here you would integrate with your trading API
  };

  // Handle order management actions
  const handleCancelOrder = (orderId: string) => {
    console.log("Cancel order:", orderId);
    // Here you would call your order cancellation API
  };

  const handleCancelAllOrders = () => {
    console.log("Cancel all orders");
    // Here you would call your cancel all orders API
  };

  const handleRefreshOrders = () => {
    console.log("Refresh orders");
    // Here you would refresh order data
  };

  // Handle price clicks from orderbook
  const handlePriceClick = (price: number) => {
    console.log("Price clicked:", price);
    // This could pre-fill the order placer with the clicked price
  };

  // Handle trade clicks
  const handleTradeClick = (trade: any) => {
    console.log("Trade clicked:", trade);
    // This could show trade details or pre-fill order placer
  };

  // Handle depth chart price hover
  const handleDepthPriceHover = (price: number | null) => {
    console.log("Depth chart price hover:", price);
    // This could update a price indicator or tooltip
  };

  // Define all widgets that can be arranged in the layout
  const widgets = {
    chart: (
      <div className="flex flex-col h-full">
        <div className="widget-header px-3 py-2 border-b border-exchange-border flex items-center justify-between cursor-move">
          <div className="text-sm font-medium">Chart</div>
          <div className="text-xs text-exchange-text-secondary">
            Drag to move
          </div>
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
          <div className="text-xs text-exchange-text-secondary">
            Drag to move
          </div>
        </div>
        <div className="flex-1 overflow-hidden">
          <ClientOnly
            fallback={
              <div className="flex items-center justify-center h-full text-sm text-exchange-text-secondary">
                Loading orderbook...
              </div>
            }
          >
            <EnhancedOrderbook
              asks={asks}
              bids={bids}
              status={stableStatus}
              onPriceClick={handlePriceClick}
            />
          </ClientOnly>
        </div>
      </div>
    ),

    "recent-trades": (
      <div className="flex flex-col h-full">
        <div className="widget-header px-3 py-2 border-b border-exchange-border flex items-center justify-between cursor-move">
          <div className="text-sm font-medium">Recent Trades</div>
          <div className="text-xs text-exchange-text-secondary">
            Drag to move
          </div>
        </div>
        <div className="flex-1 overflow-hidden">
          <ClientOnly
            fallback={
              <div className="flex items-center justify-center h-full text-sm text-exchange-text-secondary">
                Loading trades...
              </div>
            }
          >
            <EnhancedRecentTrades
              trades={trades}
              currentPrice={selectedAsset.price}
              onTradeClick={handleTradeClick}
              maxTrades={50}
            />
          </ClientOnly>
        </div>
      </div>
    ),

    "order-placement": (
      <div className="flex flex-col h-full">
        <div className="widget-header px-3 py-2 border-b border-exchange-border flex items-center justify-between cursor-move">
          <div className="text-sm font-medium">Place Order</div>
          <div className="text-xs text-exchange-text-secondary">
            Drag to move
          </div>
        </div>
        <div className="flex-1 overflow-auto">
          <EnhancedOrderPlacer
            currentPrice={selectedAsset.price}
            tickSize={0.01}
            onOrderSubmit={handleOrderSubmit}
            balances={{
              base: 1.5, // Mock BTC balance
              quote: 10000, // Mock EUR balance
            }}
            instrument={{
              base: selectedAsset.baseAsset,
              quote: selectedAsset.quoteAsset,
              minQuantity: 0.001,
              maxQuantity: 100,
            }}
          />
        </div>
      </div>
    ),

    "order-manager": (
      <div className="flex flex-col h-full">
        <div className="widget-header px-3 py-2 border-b border-exchange-border flex items-center justify-between cursor-move">
          <div className="text-sm font-medium">Orders</div>
          <div className="text-xs text-exchange-text-secondary">
            Drag to move
          </div>
        </div>
        <div className="flex-1 overflow-auto">
          <EnhancedOrderManager
            selectedAsset={selectedAsset}
            onCancelOrder={handleCancelOrder}
            onCancelAllOrders={handleCancelAllOrders}
            onRefresh={handleRefreshOrders}
          />
        </div>
      </div>
    ),

    "depth-chart": (
      <div className="flex flex-col h-full">
        <div className="widget-header px-3 py-2 border-b border-exchange-border flex items-center justify-between cursor-move">
          <div className="text-sm font-medium">Depth Chart</div>
          <div className="text-xs text-exchange-text-secondary">
            Drag to move
          </div>
        </div>
        <div className="flex-1 overflow-hidden">
          <ClientOnly
            fallback={
              <div className="flex items-center justify-center h-full text-sm text-exchange-text-secondary">
                Loading depth chart...
              </div>
            }
          >
            <DepthChart
              asks={asks}
              bids={bids}
              currentPrice={selectedAsset.price}
              onPriceHover={handleDepthPriceHover}
              maxLevels={20}
            />
          </ClientOnly>
        </div>
      </div>
    ),

    "latest-news": (
      <div className="flex flex-col h-full">
        <div className="widget-header px-3 py-2 border-b border-exchange-border flex items-center justify-between cursor-move">
          <div className="text-sm font-medium">Latest News</div>
          <div className="text-xs text-exchange-text-secondary">
            Drag to move
          </div>
        </div>
        <div className="flex-1 overflow-auto">
          <LatestNews />
        </div>
      </div>
    ),
  };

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
          <DragDropLayout children={widgets} className="h-full" />
        </div>

        {/* Enhanced Footer */}
        <EnhancedFooter selectedAsset={selectedAsset} />
        
        {/* WebSocket Debug - Development Only */}
        <WebSocketDebug symbol={selectedAsset.id} />
      </div>
    </ThemeProvider>
  );
}
