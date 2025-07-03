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
import useAPOrderbookLevel2 from "@/app/hooks/use-ap-orderbook-level2";
import useAPSubscribeTrades from "@/app/hooks/use-ap-subscribe-trades";
import useAPTickersLevel1 from "@/app/hooks/use-ap-tickers-level1";
import { ThemeProvider } from "@/components/theme-provider";
import { DragHandleDots2Icon } from "@radix-ui/react-icons"

const defaultAsset: Asset = {
  id: 1,
  baseAsset: "BTC",
  quoteAsset: "USD",
  name: "Bitcoin",
  price: 105312.47,
  priceChangePercent: -1.74,
  priceChange24h: -1851.2,
  volume: 4.2908,
  turnover24h: 45461149.0653,
  high24h: 107163.67,
  low24h: 105300.547,
}

export default function TradingInterface() {
  const [selectedAsset, setSelectedAsset] = useState<Asset>(defaultAsset);
  const { asks, bids, status } = useAPOrderbookLevel2(selectedAsset.id);
  const { trades } = useAPSubscribeTrades(selectedAsset.id);
  const { tickers } = useAPTickersLevel1();
  const [alltickers, setAllTickers] = useState<Asset[]>([]);
  const [wsStatus, setWsStatus] = useState<{ connected: boolean, latency: number }>({ connected: false, latency: 0 });

  useEffect(() => {
    if (tickers.length > 0) {
      setSelectedAsset(tickers[0] || defaultAsset);
      setAllTickers(tickers);
      setWsStatus({ connected: true, latency: 50 });
    }
  }, [tickers]);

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
          <TradingViewChart symbol={`${selectedAsset.baseAsset}-${selectedAsset.quoteAsset}`} />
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
            symbol={`${selectedAsset.baseAsset}-${selectedAsset.quoteAsset}`}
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
            instruments={alltickers}
          />
          <div className="container px-4 py-3">
            <LayoutControls />
            <div className="flex-1 overflow-hidden">
              <DragDropLayout children={widgets} className="h-full" />
            </div>
          </div>
        </div>
        <Footer wsStatus={wsStatus} tickers={alltickers} />
      </ThemeProvider>
    </div>
  );
}
