"use client";

import { useState } from "react";
import TradingViewChart from "@europa/ui/trading/trading-view-chart";
import Orderbook from "@europa/ui/trading/orderbook";
import DepthChart from "@europa/ui/trading/depth-chart";
import RecentTrades from "@europa/ui/trading/recent-trades";
import OrderPlacement from "@europa/ui/trading/order-placement";
import OrderManager from "@europa/ui/trading/order-manager";
import LatestNews from "@europa/ui/trading/latest-news";
import { SubHeader } from "@europa/ui/atoms/sub-header";
import type { Asset } from "@europa/types";
import {
  useOrderbookWebsocket,
  useTradesWebsocket,
  useAlphaPointInstruments,
} from "@/lib/alphapoint-hooks";
import { ThemeProvider } from "@/components/theme-provider";
import { ClientOnly } from "./client-only";

// const DragIcon = DragHandleDots2Icon as React.ComponentType<{ className?: string }>

export default function TradingInterface() {
  const [selectedAsset, setSelectedAsset] = useState<Asset>({
    id: "btc-eur",
    baseAsset: "BTC",
    quoteAsset: "EUR",
    name: "Bitcoin",
    price: 51243.67,
    priceChangePercent: 2.34,
    volume: 1243567.89,
    high24h: 52100.0,
    low24h: 50200.0,
  });

  const { asks, bids, status } = useOrderbookWebsocket(selectedAsset.id);
  const { trades } = useTradesWebsocket(selectedAsset.id);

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
          />

          <div className="container px-4 py-3">
            {/* First row: Chart and Order Placement */}
            <div className="grid grid-cols-12 gap-3 mb-3">
              <div className="col-span-12 lg:col-span-8 exchange-card">
                <div className="widget-header px-3 py-2 border-b border-exchange-border flex items-center justify-between">
                  <div className="text-sm font-medium">Chart</div>
                  {/* <DragIcon className="h-4 w-4 text-exchange-text-secondary" /> */}
                </div>
                <div className="w-full h-[500px]">
                  <TradingViewChart symbol={selectedAsset.id} />
                </div>
              </div>

              <div className="col-span-12 lg:col-span-4 exchange-card">
                <div className="widget-header px-3 py-2 border-b border-exchange-border flex items-center justify-between">
                  <div className="text-sm font-medium">Place Order</div>
                  {/* <DragIcon className="h-4 w-4 text-exchange-text-secondary" /> */}
                </div>
                <div className="w-full h-[500px] overflow-auto">
                  <OrderPlacement
                    symbol={selectedAsset.id}
                    baseAsset={selectedAsset.baseAsset}
                    quoteAsset={selectedAsset.quoteAsset}
                    currentPrice={selectedAsset.price}
                  />
                </div>
              </div>
            </div>

            {/* Second row: Orderbook, Recent Trades, Depth Chart, Latest News */}
            <div className="grid grid-cols-12 gap-3 mb-3">
              <div className="col-span-12 md:col-span-6 lg:col-span-3 exchange-card">
                <div className="widget-header px-3 py-2 border-b border-exchange-border flex items-center justify-between">
                  <div className="text-sm font-medium">Orderbook</div>
                  {/* <DragIcon className="h-4 w-4 text-exchange-text-secondary" /> */}
                </div>
                <div className="w-full h-[350px] overflow-auto">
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

              <div className="col-span-12 md:col-span-6 lg:col-span-3 exchange-card">
                <div className="widget-header px-3 py-2 border-b border-exchange-border flex items-center justify-between">
                  <div className="text-sm font-medium">Recent Trades</div>
                  {/* <DragIcon className="h-4 w-4 text-exchange-text-secondary" /> */}
                </div>
                <div className="w-full h-[350px] overflow-auto">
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

              <div className="col-span-12 md:col-span-6 lg:col-span-3 exchange-card">
                <div className="widget-header px-3 py-2 border-b border-exchange-border flex items-center justify-between">
                  <div className="text-sm font-medium">Depth Chart</div>
                  {/* <DragIcon className="h-4 w-4 text-exchange-text-secondary" /> */}
                </div>
                <div className="w-full h-[350px] overflow-auto">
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

              <div className="col-span-12 md:col-span-6 lg:col-span-3 exchange-card">
                <div className="widget-header px-3 py-2 border-b border-exchange-border flex items-center justify-between">
                  <div className="text-sm font-medium">Latest News</div>
                  {/* <DragIcon className="h-4 w-4 text-exchange-text-secondary" /> */}
                </div>
                <div className="w-full h-[350px] overflow-auto">
                  <LatestNews />
                </div>
              </div>
            </div>

            {/* Third row: Order Manager */}
            <div className="grid grid-cols-12 gap-3">
              <div className="col-span-12 exchange-card">
                <div className="widget-header px-3 py-2 border-b border-exchange-border flex items-center justify-between">
                  <div className="text-sm font-medium">Orders</div>
                  {/* <DragIcon className="h-4 w-4 text-exchange-text-secondary" /> */}
                </div>
                <div className="w-full h-[300px] overflow-auto">
                  <OrderManager />
                </div>
              </div>
            </div>
          </div>
        </div>
      </ThemeProvider>
    </div>
  );
}
