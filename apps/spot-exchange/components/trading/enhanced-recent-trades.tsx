"use client";

import { useState, useMemo, useEffect, useRef, useCallback } from "react";
import { TrendingUpIcon, TrendingDownIcon } from "lucide-react";
import type { Trade } from "@europa/types";
import { ClientOnly } from "@/components/client-only";

interface EnhancedRecentTradesProps {
  trades: Trade[];
  currentPrice?: number;
  onTradeClick?: (trade: Trade) => void;
  maxTrades?: number;
}

interface TradeWithAnimation extends Trade {
  isNew?: boolean;
  animationKey?: string;
}

type TradeView = "all" | "buys" | "sells";

export function EnhancedRecentTrades({
  trades = [],
  currentPrice = 0,
  onTradeClick,
  maxTrades = 50,
}: EnhancedRecentTradesProps) {
  const [view, setView] = useState<TradeView>("all");
  const [animatedTrades, setAnimatedTrades] = useState<TradeWithAnimation[]>(
    []
  );
  const [priceStats, setPriceStats] = useState({
    highestPrice: 0,
    lowestPrice: 0,
    avgPrice: 0,
    totalVolume: 0,
  });
  const prevTradesLength = useRef(trades.length);
  const animationTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Throttled animation processing to prevent excessive updates
  const processTradesWithAnimation = useCallback(
    (newTrades: Trade[]) => {
      if (newTrades.length > prevTradesLength.current) {
        // New trades arrived - mark them for animation but limit frequency
        const newTradesCount = newTrades.length - prevTradesLength.current;
        const recentNewTrades = newTrades.slice(0, Math.min(newTradesCount, 3)); // Max 3 new trades at once

        const tradesWithAnimation = recentNewTrades.map((trade) => ({
          ...trade,
          isNew: true,
          animationKey: `${trade.id}-${Date.now()}`,
        }));

        const existingTrades = newTrades
          .slice(recentNewTrades.length)
          .map((trade) => ({
            ...trade,
            isNew: false,
          }));

        setAnimatedTrades(
          [...tradesWithAnimation, ...existingTrades].slice(0, maxTrades)
        );

        // Clear animation flags after a longer duration to reduce flashing
        if (animationTimeoutRef.current) {
          clearTimeout(animationTimeoutRef.current);
        }

        animationTimeoutRef.current = setTimeout(() => {
          setAnimatedTrades((prev) =>
            prev.map((trade) => ({ ...trade, isNew: false }))
          );
        }, 3000); // Increased from 2000ms to 3000ms for longer, more subtle animations
      } else {
        setAnimatedTrades(
          newTrades
            .slice(0, maxTrades)
            .map((trade) => ({ ...trade, isNew: false }))
        );
      }

      prevTradesLength.current = newTrades.length;
    },
    [maxTrades]
  );

  // Process trades with debouncing to prevent excessive updates
  // Remove processTradesWithAnimation from dependencies to prevent infinite loops
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      processTradesWithAnimation(trades);
    }, 1000); // Increased debounce to 1000ms (1 second)

    return () => clearTimeout(timeoutId);
  }, [trades]); // Removed processTradesWithAnimation dependency

  // Calculate trade statistics with memoization
  const memoizedStats = useMemo(() => {
    if (trades.length > 0) {
      const prices = trades.map((t) => t.price);
      const volumes = trades.map((t) => t.amount);

      return {
        highestPrice: Math.max(...prices),
        lowestPrice: Math.min(...prices),
        avgPrice: prices.reduce((sum, price) => sum + price, 0) / prices.length,
        totalVolume: volumes.reduce((sum, vol) => sum + vol, 0),
      };
    }
    return { highestPrice: 0, lowestPrice: 0, avgPrice: 0, totalVolume: 0 };
  }, [trades]);

  // Update stats only when significantly changed to prevent excessive renders
  useEffect(() => {
    const statsChanged =
      Math.abs(memoizedStats.highestPrice - priceStats.highestPrice) > 0.01 ||
      Math.abs(memoizedStats.lowestPrice - priceStats.lowestPrice) > 0.01 ||
      Math.abs(memoizedStats.avgPrice - priceStats.avgPrice) > 0.01 ||
      Math.abs(memoizedStats.totalVolume - priceStats.totalVolume) > 0.001;

    if (statsChanged) {
      setPriceStats(memoizedStats);
    }
  }, [memoizedStats, priceStats]);

  // Filter trades based on selected view with memoization
  const filteredTrades = useMemo(() => {
    switch (view) {
      case "buys":
        return animatedTrades.filter((trade) => trade.side === "buy");
      case "sells":
        return animatedTrades.filter((trade) => trade.side === "sell");
      default:
        return animatedTrades;
    }
  }, [animatedTrades, view]);

  const formatPrice = (price: number) => {
    if (price >= 1000)
      return price.toLocaleString(undefined, {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });
    if (price >= 1) return price.toFixed(2);
    if (price >= 0.01) return price.toFixed(4);
    return price.toFixed(6);
  };

  const formatAmount = (amount: number) => {
    if (amount >= 1000)
      return amount.toLocaleString(undefined, {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });
    return amount.toFixed(4);
  };

  const formatTime = (timestamp: number) => {
    return new Date(timestamp).toLocaleTimeString("en-US", {
      hour12: false,
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  };

  const isPriceUp = (price: number) =>
    currentPrice > 0 && price >= currentPrice;
  const isPriceDown = (price: number) =>
    currentPrice > 0 && price < currentPrice;

  const TradeRow = ({ trade }: { trade: TradeWithAnimation }) => {
    const isUpTrend = isPriceUp(trade.price);
    const sideColor = trade.side === "buy" ? "text-green-500" : "text-red-500";
    const trendIcon = isUpTrend ? TrendingUpIcon : TrendingDownIcon;
    const TrendIcon = trendIcon;

    return (
      <div
        key={trade.animationKey || trade.id}
        className={`relative flex items-center justify-between px-3 py-1.5 text-xs font-mono hover:bg-exchange-bg-lighter cursor-pointer transition-all duration-300 group ${
          trade.isNew ? "bg-exchange-bg-lighter" : ""
        }`}
        onClick={() => onTradeClick?.(trade)}
      >
        {/* Subtle new trade indicator - reduced animation */}
        {trade.isNew && (
          <div className="absolute left-0 top-0 bottom-0 w-1 bg-blue-500/60 rounded-r" />
        )}

        {/* Trade content */}
        <div className="flex items-center space-x-2 flex-1">
          <TrendIcon
            className={`h-3 w-3 ${isUpTrend ? "text-green-500" : "text-red-500"}`}
          />
          <div className={`font-medium ${sideColor}`}>
            {formatPrice(trade.price)}
          </div>
        </div>

        <div className="text-exchange-text-primary text-right">
          {formatAmount(trade.amount)}
        </div>

        <div className="text-exchange-text-secondary text-right min-w-[60px]">
          {formatTime(trade.timestamp)}
        </div>

        {/* Subtle hover effect */}
        <div className="absolute inset-0 bg-exchange-bg-lighter opacity-0 group-hover:opacity-30 transition-opacity duration-200" />
      </div>
    );
  };

  // Cleanup animation timeout on unmount
  useEffect(() => {
    return () => {
      if (animationTimeoutRef.current) {
        clearTimeout(animationTimeoutRef.current);
      }
    };
  }, []);

  return (
    <ClientOnly>
      <div className="flex flex-col h-full">
        {/* Trade filter tabs */}
        <div className="flex border-b border-exchange-border">
          {(["all", "buys", "sells"] as TradeView[]).map((filterView) => (
            <button
              key={filterView}
              onClick={() => setView(filterView)}
              className={`flex-1 py-2 px-3 text-xs font-medium transition-colors ${
                view === filterView
                  ? "text-exchange-text-primary border-b-2 border-blue-500"
                  : "text-exchange-text-secondary hover:text-exchange-text-primary"
              }`}
            >
              {filterView === "all"
                ? `All (${animatedTrades.length})`
                : filterView === "buys"
                  ? `Buys (${animatedTrades.filter((t) => t.side === "buy").length})`
                  : `Sells (${animatedTrades.filter((t) => t.side === "sell").length})`}
            </button>
          ))}
        </div>

        {/* Trade statistics - only update when needed */}
        <div className="px-3 py-2 border-b border-exchange-border bg-exchange-bg">
          <div className="grid grid-cols-2 gap-4 text-xs">
            <div className="space-y-1">
              <div className="flex justify-between">
                <span className="text-exchange-text-secondary">24h High:</span>
                <span className="text-green-500 font-medium">
                  {formatPrice(priceStats.highestPrice)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-exchange-text-secondary">24h Low:</span>
                <span className="text-red-500 font-medium">
                  {formatPrice(priceStats.lowestPrice)}
                </span>
              </div>
            </div>
            <div className="space-y-1">
              <div className="flex justify-between">
                <span className="text-exchange-text-secondary">Avg Price:</span>
                <span className="text-exchange-text-primary font-medium">
                  {formatPrice(priceStats.avgPrice)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-exchange-text-secondary">Volume:</span>
                <span className="text-exchange-text-primary font-medium">
                  {formatAmount(priceStats.totalVolume)}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Column headers */}
        <div className="flex items-center justify-between px-3 py-2 text-xs font-medium text-exchange-text-secondary border-b border-exchange-border bg-exchange-bg sticky top-0 z-10">
          <div>Price</div>
          <div>Amount</div>
          <div>Time</div>
        </div>

        {/* Trades list */}
        <div className="flex-1 overflow-y-auto">
          {filteredTrades.length > 0 ? (
            filteredTrades.map((trade) => (
              <TradeRow key={trade.animationKey || trade.id} trade={trade} />
            ))
          ) : (
            <div className="flex items-center justify-center h-full">
              <div className="text-center space-y-2">
                <div className="text-exchange-text-secondary">
                  No trades available
                </div>
                <div className="text-xs text-exchange-text-secondary">
                  Recent trades will appear here
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer info - memoized to prevent unnecessary updates */}
        {filteredTrades.length > 0 && (
          <div className="px-3 py-2 border-t border-exchange-border bg-exchange-bg">
            <div className="flex justify-between items-center text-xs text-exchange-text-secondary">
              <span>Showing {filteredTrades.length} trades</span>
              <span>Updated</span>
            </div>
          </div>
        )}
      </div>
    </ClientOnly>
  );
}
