"use client";

import { useState, useMemo } from "react";
import { ChevronDownIcon, SearchIcon } from "lucide-react";
import type { Asset } from "@europa/types";
import { ClientOnly } from "@/components/client-only";
import { useAlphaPointTicker } from "@/lib/alphapoint-hooks";
import {
  ALPHAPOINT_CONFIG,
  ALPHAPOINT_INSTRUMENTS,
} from "@/lib/alphapoint-config";

interface EnhancedHeaderProps {
  selectedAsset: Asset;
  onAssetChange: (asset: Asset) => void;
}

// Asset definitions with display names
const ASSET_DEFINITIONS = {
  "btc-eur": { name: "Bitcoin", baseAsset: "BTC", quoteAsset: "EUR" },
  "eth-eur": { name: "Ethereum", baseAsset: "ETH", quoteAsset: "EUR" },
  "sol-eur": { name: "Solana", baseAsset: "SOL", quoteAsset: "EUR" },
  "ada-eur": { name: "Cardano", baseAsset: "ADA", quoteAsset: "EUR" },
  "dot-eur": { name: "Polkadot", baseAsset: "DOT", quoteAsset: "EUR" },
} as const;

// Custom hook to get real ticker data for all assets
function useAllAssetTickers() {
  const btcTicker = useAlphaPointTicker({
    OMSId: ALPHAPOINT_CONFIG.OMS_ID,
    InstrumentId: ALPHAPOINT_INSTRUMENTS["btc-eur"],
    autoSubscribe: true,
  });

  const ethTicker = useAlphaPointTicker({
    OMSId: ALPHAPOINT_CONFIG.OMS_ID,
    InstrumentId: ALPHAPOINT_INSTRUMENTS["eth-eur"],
    autoSubscribe: true,
  });

  const solTicker = useAlphaPointTicker({
    OMSId: ALPHAPOINT_CONFIG.OMS_ID,
    InstrumentId: ALPHAPOINT_INSTRUMENTS["sol-eur"],
    autoSubscribe: true,
  });

  const adaTicker = useAlphaPointTicker({
    OMSId: ALPHAPOINT_CONFIG.OMS_ID,
    InstrumentId: ALPHAPOINT_INSTRUMENTS["ada-eur"],
    autoSubscribe: true,
  });

  const dotTicker = useAlphaPointTicker({
    OMSId: ALPHAPOINT_CONFIG.OMS_ID,
    InstrumentId: ALPHAPOINT_INSTRUMENTS["dot-eur"],
    autoSubscribe: true,
  });

  return useMemo(() => {
    const assets: Asset[] = [];

    Object.entries(ASSET_DEFINITIONS).forEach(([id, definition]) => {
      let tickerData;
      switch (id) {
        case "btc-eur":
          tickerData = btcTicker;
          break;
        case "eth-eur":
          tickerData = ethTicker;
          break;
        case "sol-eur":
          tickerData = solTicker;
          break;
        case "ada-eur":
          tickerData = adaTicker;
          break;
        case "dot-eur":
          tickerData = dotTicker;
          break;
        default:
          return;
      }

      const ticker = tickerData.ticker;
      if (ticker) {
        assets.push({
          id: id as keyof typeof ASSET_DEFINITIONS,
          baseAsset: definition.baseAsset,
          quoteAsset: definition.quoteAsset,
          name: definition.name,
          price: ticker.LastTradedPx,
          priceChangePercent: ticker.CurrentDayPxChangePercent,
          priceChange24h: ticker.CurrentDayPxChange,
          volume: ticker.CurrentDayVolume,
          turnover24h: ticker.Rolling24HrVolume * ticker.LastTradedPx, // Approximation
          high24h: ticker.SessionHigh,
          low24h: ticker.SessionLow,
        });
      } else {
        // Fallback for loading state
        assets.push({
          id: id as keyof typeof ASSET_DEFINITIONS,
          baseAsset: definition.baseAsset,
          quoteAsset: definition.quoteAsset,
          name: definition.name,
          price: 0,
          priceChangePercent: 0,
          priceChange24h: 0,
          volume: 0,
          turnover24h: 0,
          high24h: 0,
          low24h: 0,
        });
      }
    });

    return assets;
  }, [
    btcTicker.ticker,
    ethTicker.ticker,
    solTicker.ticker,
    adaTicker.ticker,
    dotTicker.ticker,
  ]);
}

function getCryptoIcon(symbol: string) {
  // Using placeholder icons for now - can be replaced with crypto-icons or custom icons
  const iconMap: Record<string, string> = {
    BTC: "₿",
    ETH: "Ξ",
    SOL: "◎",
    ADA: "₳",
    DOT: "●",
  };
  return iconMap[symbol] || "◯";
}

function formatNumber(num: number, decimals: number = 2): string {
  if (num >= 1e9) {
    return (num / 1e9).toFixed(decimals) + "B";
  }
  if (num >= 1e6) {
    return (num / 1e6).toFixed(decimals) + "M";
  }
  if (num >= 1e3) {
    return (num / 1e3).toFixed(decimals) + "K";
  }
  return num.toFixed(decimals);
}

function formatPrice(price: number, symbol: string): string {
  if (symbol === "BTC" || symbol === "ETH") {
    return price.toFixed(2);
  }
  if (price < 1) {
    return price.toFixed(4);
  }
  return price.toFixed(2);
}

export function EnhancedHeader({
  selectedAsset,
  onAssetChange,
}: EnhancedHeaderProps) {
  const [isAssetSelectorOpen, setIsAssetSelectorOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  // Get real asset data from AlphaPoint
  const realAssets = useAllAssetTickers();

  const filteredAssets = realAssets.filter(
    (asset: Asset) =>
      asset.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      asset.baseAsset.toLowerCase().includes(searchQuery.toLowerCase()) ||
      asset.quoteAsset.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const isPositive = selectedAsset.priceChangePercent >= 0;

  return (
    <ClientOnly>
      <div className="bg-exchange-bg border-b border-exchange-border">
        {/* Main Header */}
        <div className="px-4 py-3">
          <div className="flex items-center justify-between">
            {/* Asset Info */}
            <div className="flex items-center gap-6">
              {/* Asset Selector */}
              <div className="relative">
                <button
                  onClick={() => setIsAssetSelectorOpen(!isAssetSelectorOpen)}
                  className="flex items-center gap-2 px-3 py-2 rounded-lg bg-exchange-bg-light border border-exchange-border hover:bg-exchange-bg-lighter transition-colors"
                >
                  <span className="text-2xl">
                    {getCryptoIcon(selectedAsset.baseAsset)}
                  </span>
                  <div className="flex items-center gap-1">
                    <span className="font-semibold text-exchange-text-primary">
                      {selectedAsset.baseAsset}
                    </span>
                    <span className="text-exchange-text-secondary">
                      /{selectedAsset.quoteAsset}
                    </span>
                  </div>
                  <ChevronDownIcon className="h-4 w-4 text-exchange-text-secondary" />
                </button>

                {/* Asset Selector Dropdown */}
                {isAssetSelectorOpen && (
                  <div className="absolute top-full left-0 mt-2 w-80 bg-exchange-bg-light border border-exchange-border rounded-lg shadow-lg z-50">
                    {/* Search */}
                    <div className="p-3 border-b border-exchange-border">
                      <div className="relative">
                        <SearchIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-exchange-text-secondary" />
                        <input
                          type="text"
                          placeholder="Search markets..."
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          className="w-full pl-10 pr-3 py-2 bg-exchange-bg-lighter border border-exchange-border rounded text-sm focus:outline-none focus:border-exchange-primary"
                        />
                      </div>
                    </div>

                    {/* Headers */}
                    <div className="px-3 py-2 border-b border-exchange-border bg-exchange-bg">
                      <div className="grid grid-cols-12 gap-2 text-xs font-medium text-exchange-text-secondary">
                        <div className="col-span-5">Asset</div>
                        <div className="col-span-4 text-right">Price</div>
                        <div className="col-span-3 text-right">24h Change</div>
                      </div>
                    </div>

                    {/* Asset List */}
                    <div className="max-h-60 overflow-y-auto">
                      {filteredAssets.map((asset: Asset) => {
                        const isSelected = asset.id === selectedAsset.id;
                        const isAssetPositive = asset.priceChangePercent >= 0;

                        return (
                          <button
                            key={asset.id}
                            onClick={() => {
                              onAssetChange(asset);
                              setIsAssetSelectorOpen(false);
                              setSearchQuery("");
                            }}
                            className={`w-full px-3 py-2 hover:bg-exchange-bg-lighter transition-colors ${
                              isSelected ? "bg-exchange-bg-lighter" : ""
                            }`}
                          >
                            <div className="grid grid-cols-12 gap-2 items-center">
                              <div className="col-span-5 flex items-center gap-2">
                                <span className="text-lg">
                                  {getCryptoIcon(asset.baseAsset)}
                                </span>
                                <div className="text-left">
                                  <div className="font-medium text-exchange-text-primary">
                                    {asset.baseAsset}/{asset.quoteAsset}
                                  </div>
                                  <div className="text-xs text-exchange-text-secondary">
                                    {asset.name}
                                  </div>
                                </div>
                              </div>
                              <div className="col-span-4 text-right">
                                <div className="font-mono text-sm text-exchange-text-primary">
                                  €{formatPrice(asset.price, asset.baseAsset)}
                                </div>
                              </div>
                              <div className="col-span-3 text-right">
                                <div
                                  className={`font-mono text-sm ${
                                    isAssetPositive
                                      ? "text-green-500"
                                      : "text-red-500"
                                  }`}
                                >
                                  {isAssetPositive ? "+" : ""}
                                  {asset.priceChangePercent.toFixed(2)}%
                                </div>
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* Price Info */}
              <div className="flex items-center gap-6">
                <div>
                  <div className="text-xs text-exchange-text-secondary mb-1">
                    Price
                  </div>
                  <div
                    className={`text-2xl font-mono font-bold ${
                      isPositive ? "text-green-500" : "text-red-500"
                    }`}
                  >
                    €{formatPrice(selectedAsset.price, selectedAsset.baseAsset)}
                  </div>
                </div>

                <div>
                  <div className="text-xs text-exchange-text-secondary mb-1">
                    24h Change
                  </div>
                  <div
                    className={`font-mono ${
                      isPositive ? "text-green-500" : "text-red-500"
                    }`}
                  >
                    <div className="text-sm">
                      {isPositive ? "+" : ""}€
                      {selectedAsset.priceChange24h?.toFixed(2) || "0.00"}
                    </div>
                    <div className="text-sm">
                      {isPositive ? "+" : ""}
                      {selectedAsset.priceChangePercent.toFixed(2)}%
                    </div>
                  </div>
                </div>

                <div>
                  <div className="text-xs text-exchange-text-secondary mb-1">
                    24h High
                  </div>
                  <div className="font-mono text-sm text-exchange-text-primary">
                    €
                    {formatPrice(
                      selectedAsset.high24h,
                      selectedAsset.baseAsset
                    )}
                  </div>
                </div>

                <div>
                  <div className="text-xs text-exchange-text-secondary mb-1">
                    24h Low
                  </div>
                  <div className="font-mono text-sm text-exchange-text-primary">
                    €
                    {formatPrice(selectedAsset.low24h, selectedAsset.baseAsset)}
                  </div>
                </div>

                <div>
                  <div className="text-xs text-exchange-text-secondary mb-1">
                    24h Volume
                  </div>
                  <div className="font-mono text-sm text-exchange-text-primary">
                    {formatNumber(selectedAsset.volume)}{" "}
                    {selectedAsset.baseAsset}
                  </div>
                </div>

                <div>
                  <div className="text-xs text-exchange-text-secondary mb-1">
                    24h Turnover
                  </div>
                  <div className="font-mono text-sm text-exchange-text-primary">
                    €{formatNumber(selectedAsset.turnover24h || 0)}
                  </div>
                </div>
              </div>
            </div>

            {/* Right side - can add additional controls */}
            <div className="flex items-center gap-4">
              {/* Add any additional header controls here */}
            </div>
          </div>
        </div>

        {/* Click outside handler */}
        {isAssetSelectorOpen && (
          <div
            className="fixed inset-0 z-40"
            onClick={() => setIsAssetSelectorOpen(false)}
          />
        )}
      </div>
    </ClientOnly>
  );
}
