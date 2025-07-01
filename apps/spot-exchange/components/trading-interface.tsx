"use client";

import { useState, useEffect } from "react";
import TradingViewChart from "@europa/ui/trading/trading-view-chart";
import Orderbook from "@europa/ui/trading/orderbook";
import DepthChart from "@europa/ui/trading/depth-chart";
import RecentTrades from "@europa/ui/trading/recent-trades";
import OrderPlacement from "@europa/ui/trading/order-placement";
import OrderManager from "@europa/ui/trading/order-manager";
import LatestNews from "@europa/ui/trading/latest-news";
import { SubHeader } from "@europa/ui/atoms/sub-header";
import { Footer } from "@europa/ui/atoms/footer";
import { DragDropLayout, LayoutControls } from "@europa/ui/layout/drag-drop-layout";
import { ClientOnly } from "@europa/ui/client-only";

import type { Asset } from "@europa/types";
import {
  useOrderbookWebsocket,
  useTradesWebsocket,
} from "@/app/hooks/alpha-point-common";
import useAlphaPointInstruments from "@/app/hooks/alpha-point-instruments";
import { ThemeProvider } from "@/components/theme-provider";
import { DragHandleDots2Icon } from "@radix-ui/react-icons"

const defaultAsset = {
  id: "btc-eur",
  baseAsset: "BTC",
  quoteAsset: "EUR",
  name: "Bitcoin",
  price: 51243.67,
  priceChangePercent: 2.34,
  priceChange24h: 1170.45,
  volume: 1243567.89,
  turnover24h: 63845678901.23,
  high24h: 52100.0,
  low24h: 50200.0,
}

export default function TradingInterface() {

  const [selectedAsset, setSelectedAsset] = useState<Asset>(defaultAsset);

  const { asks, bids, status } = useOrderbookWebsocket(selectedAsset.id);
  const { trades } = useTradesWebsocket(selectedAsset.id);
  const { instruments, loading } = useAlphaPointInstruments();

  useEffect(() => {
    if (instruments.length > 0) {
      setSelectedAsset(instruments[0] || defaultAsset);
    }
  }, [instruments, setSelectedAsset]);

  // Define all widgets that can be arranged in the layout
  const widgets = {
    chart: (
      <div className="flex flex-col h-full">
        <div className="widget-header px-3 py-2 border-b border-exchange-border flex items-center justify-between cursor-move">
          <div className="text-sm font-medium">Chart</div>
          <div className="text-xs text-exchange-text-secondary flex items-center gap-2">
            <DragHandleDots2Icon className="h-4 w-4 text-exchange-text-secondary" />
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
          <div className="text-xs text-exchange-text-secondary flex items-center gap-2">
            <DragHandleDots2Icon className="h-4 w-4 text-exchange-text-secondary" />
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
            <Orderbook asks={asks} bids={bids} status={status} />
          </ClientOnly>
        </div>
      </div>
    ),

    "recent-trades": (
      <div className="flex flex-col h-full">
        <div className="widget-header px-3 py-2 border-b border-exchange-border flex items-center justify-between cursor-move">
          <div className="text-sm font-medium">Recent Trades</div>
          <div className="text-xs text-exchange-text-secondary flex items-center gap-2">
            <DragHandleDots2Icon className="h-4 w-4 text-exchange-text-secondary" />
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
            <RecentTrades trades={trades} />
          </ClientOnly>
        </div>
      </div>
    ),

    "order-placement": (
      <div className="flex flex-col h-full">
        <div className="widget-header px-3 py-2 border-b border-exchange-border flex items-center justify-between cursor-move">
          <div className="text-sm font-medium">Place Order</div>
          <div className="text-xs text-exchange-text-secondary flex items-center gap-2">
            <DragHandleDots2Icon className="h-4 w-4 text-exchange-text-secondary" />
          </div>
        </div>
        <div className="flex-1 overflow-auto">
          <OrderPlacement
            symbol={selectedAsset.id}
            baseAsset={selectedAsset.baseAsset}
            quoteAsset={selectedAsset.quoteAsset}
            currentPrice={selectedAsset.price}
          />
        </div>
      </div>
    ),

    "order-manager": (
      <div className="flex flex-col h-full">
        <div className="widget-header px-3 py-2 border-b border-exchange-border flex items-center justify-between cursor-move">
          <div className="text-sm font-medium">Orders</div>
          <div className="text-xs text-exchange-text-secondary flex items-center gap-2">
            <DragHandleDots2Icon className="h-4 w-4 text-exchange-text-secondary" />
          </div>
        </div>
        <div className="flex-1 overflow-auto">
          <OrderManager />
        </div>
      </div>
    ),

    "depth-chart": (
      <div className="flex flex-col h-full">
        <div className="widget-header px-3 py-2 border-b border-exchange-border flex items-center justify-between cursor-move">
          <div className="text-sm font-medium">Depth Chart</div>
          <div className="text-xs text-exchange-text-secondary flex items-center gap-2">
            <DragHandleDots2Icon className="h-4 w-4 text-exchange-text-secondary" />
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
            <DepthChart asks={asks} bids={bids} />
          </ClientOnly>
        </div>
      </div>
    ),

    "latest-news": (
      <div className="flex flex-col h-full">
        <div className="widget-header px-3 py-2 border-b border-exchange-border flex items-center justify-between cursor-move">
          <div className="text-sm font-medium">Latest News</div>
          <div className="text-xs text-exchange-text-secondary flex items-center gap-2">
            <DragHandleDots2Icon className="h-4 w-4 text-exchange-text-secondary" />
          </div>
        </div>
        <div className="flex-1 overflow-auto">
          <LatestNews />
        </div>
      </div>
    ),
  };

  return (
    <div suppressHydrationWarning>
      <ThemeProvider
        attribute="class"
        defaultTheme="dark"
        enableSystem={false}
        disableTransitionOnChange
      >
        <div className="flex flex-col">
          <SubHeader
            selectedAsset={selectedAsset}
            onAssetChange={setSelectedAsset}
            instruments={instruments}
          />
          <div className="container px-4 py-3">
            <LayoutControls />
            <div className="flex-1 overflow-hidden">
              <DragDropLayout children={widgets} className="h-full" />
            </div>
          </div>
        </div>
        <Footer wsStatus={{ connected: !loading, latency: 50 }} tickers={instruments} />
      </ThemeProvider>
    </div>
  );
}
