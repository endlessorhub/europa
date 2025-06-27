"use client";

import { useState, useMemo, useEffect, useRef } from "react";
import { ArrowUpIcon, ArrowDownIcon } from "lucide-react";
import type { OrderbookEntry, OrderbookStatus } from "@europa/types";
import { ClientOnly } from "@/components/client-only";
// Depth chart will be implemented inline

interface EnhancedOrderbookProps {
  asks: OrderbookEntry[];
  bids: OrderbookEntry[];
  status: OrderbookStatus;
  onPriceClick?: (price: number) => void;
}

type OrderbookView = "combined" | "bids" | "asks" | "depth";
type PriceAggregation = 0.01 | 0.1 | 1 | 10 | 100;

const AGGREGATION_OPTIONS: PriceAggregation[] = [0.01, 0.1, 1, 10, 100];

function aggregateOrders(
  orders: OrderbookEntry[],
  aggregation: PriceAggregation
): OrderbookEntry[] {
  if (aggregation === 0.01) return orders.slice(0, 15); // No aggregation, just limit to 15 levels

  const aggregated = new Map<number, { amount: number; count: number }>();

  orders.forEach((order) => {
    const aggregatedPrice = Math.floor(order.price / aggregation) * aggregation;
    const existing = aggregated.get(aggregatedPrice) || { amount: 0, count: 0 };
    aggregated.set(aggregatedPrice, {
      amount: existing.amount + order.amount,
      count: existing.count + 1,
    });
  });

  const result: OrderbookEntry[] = [];
  let total = 0;

  Array.from(aggregated.entries())
    .sort(([a], [b]) => b - a) // Sort desc for asks, will reverse for bids
    .slice(0, 15)
    .forEach(([price, data]) => {
      total += data.amount;
      result.push({
        price,
        amount: data.amount,
        total,
      });
    });

  return result;
}

function formatPrice(price: number): string {
  if (price >= 1000)
    return price.toLocaleString(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  if (price >= 1) return price.toFixed(2);
  if (price >= 0.01) return price.toFixed(4);
  return price.toFixed(6);
}

function formatAmount(amount: number): string {
  if (amount >= 1000)
    return amount.toLocaleString(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  return amount.toFixed(4);
}

export function EnhancedOrderbook({
  asks,
  bids,
  status,
  onPriceClick,
}: EnhancedOrderbookProps) {
  const [view, setView] = useState<OrderbookView>("combined");
  const [aggregation, setAggregation] = useState<PriceAggregation>(0.1);
  const [lastTradePrice, setLastTradePrice] = useState<number | null>(null);
  const [priceDirection, setPriceDirection] = useState<"up" | "down" | null>(
    null
  );
  const prevTradePrice = useRef<number | null>(null);

  // Aggregate orders based on selected aggregation
  const aggregatedAsks = useMemo(
    () => aggregateOrders(asks, aggregation),
    [asks, aggregation]
  );
  const aggregatedBids = useMemo(
    () => aggregateOrders(bids, aggregation).reverse(),
    [bids, aggregation]
  );

  // Calculate bid/ask ratio
  const totalBidVolume = useMemo(
    () => aggregatedBids.reduce((sum, bid) => sum + bid.amount, 0),
    [aggregatedBids]
  );
  const totalAskVolume = useMemo(
    () => aggregatedAsks.reduce((sum, ask) => sum + ask.amount, 0),
    [aggregatedAsks]
  );
  const bidRatio = (totalBidVolume / (totalBidVolume + totalAskVolume)) * 100;

  // Track price changes for arrow indicators
  useEffect(() => {
    if (aggregatedBids.length > 0 && aggregatedAsks.length > 0) {
      const lastBid = aggregatedBids[aggregatedBids.length - 1];
      const firstAsk = aggregatedAsks[0];
      if (lastBid && firstAsk) {
        const currentMidPrice = (lastBid.price + firstAsk.price) / 2;

        if (prevTradePrice.current !== null) {
          if (currentMidPrice > prevTradePrice.current) {
            setPriceDirection("up");
          } else if (currentMidPrice < prevTradePrice.current) {
            setPriceDirection("down");
          }
        }

        setLastTradePrice(currentMidPrice);
        prevTradePrice.current = currentMidPrice;
      }
    }
  }, [aggregatedBids, aggregatedAsks]);

  const maxTotal = useMemo(() => {
    const maxBidTotal =
      aggregatedBids.length > 0
        ? Math.max(...aggregatedBids.map((b) => b.total))
        : 0;
    const maxAskTotal =
      aggregatedAsks.length > 0
        ? Math.max(...aggregatedAsks.map((a) => a.total))
        : 0;
    return Math.max(maxBidTotal, maxAskTotal);
  }, [aggregatedBids, aggregatedAsks]);

  const OrderRow = ({
    order,
    type,
    isVisible = true,
  }: {
    order: OrderbookEntry;
    type: "bid" | "ask";
    isVisible?: boolean;
  }) => {
    const percentage = maxTotal > 0 ? (order.total / maxTotal) * 100 : 0;
    const bgColor = type === "bid" ? "bg-green-500/10" : "bg-red-500/10";
    const textColor = type === "bid" ? "text-green-500" : "text-red-500";

    return (
      <div
        className={`relative flex items-center justify-between px-3 py-1 text-xs font-mono hover:bg-exchange-bg-lighter cursor-pointer transition-all duration-200 ${
          isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-1"
        }`}
        onClick={() => onPriceClick?.(order.price)}
      >
        {/* Background bar showing volume */}
        <div
          className={`absolute inset-y-0 right-0 ${bgColor} transition-all duration-300`}
          style={{ width: `${percentage}%` }}
        />

        {/* Content */}
        <div className="relative z-10 flex items-center justify-between w-full">
          <div className={`${textColor} font-medium`}>
            {formatPrice(order.price)}
          </div>
          <div className="text-exchange-text-primary">
            {formatAmount(order.amount)}
          </div>
          <div className="text-exchange-text-secondary">
            {formatAmount(order.total)}
          </div>
        </div>
      </div>
    );
  };

  const renderOrderbook = () => {
    switch (view) {
      case "asks":
        return (
          <div className="flex-1 overflow-hidden">
            <div className="h-full overflow-y-auto">
              {aggregatedAsks.map((ask, index) => (
                <OrderRow
                  key={`ask-${ask.price}-${index}`}
                  order={ask}
                  type="ask"
                />
              ))}
            </div>
          </div>
        );

      case "bids":
        return (
          <div className="flex-1 overflow-hidden">
            <div className="h-full overflow-y-auto">
              {aggregatedBids.map((bid, index) => (
                <OrderRow
                  key={`bid-${bid.price}-${index}`}
                  order={bid}
                  type="bid"
                />
              ))}
            </div>
          </div>
        );

      case "depth":
        return (
          <div className="flex-1 overflow-hidden">
            <div className="h-full flex items-center justify-center p-4">
              <div className="text-center space-y-4">
                <div className="text-lg font-semibold text-exchange-text-primary">
                  📊 Depth Chart
                </div>
                <div className="text-sm text-exchange-text-secondary">
                  Visual depth chart showing cumulative bid/ask volumes
                </div>
                <div className="grid grid-cols-2 gap-4 text-xs">
                  <div className="text-center">
                    <div className="text-green-500 font-medium">Total Bids</div>
                    <div>{formatAmount(totalBidVolume)}</div>
                  </div>
                  <div className="text-center">
                    <div className="text-red-500 font-medium">Total Asks</div>
                    <div>{formatAmount(totalAskVolume)}</div>
                  </div>
                </div>
                <div className="w-full bg-exchange-bg-lighter rounded-full h-4 overflow-hidden">
                  <div
                    className="h-full bg-green-500 transition-all duration-300"
                    style={{ width: `${bidRatio}%` }}
                  />
                </div>
                <div className="text-xs text-exchange-text-secondary">
                  Bid/Ask Ratio: {bidRatio.toFixed(1)}% /{" "}
                  {(100 - bidRatio).toFixed(1)}%
                </div>
              </div>
            </div>
          </div>
        );

      default: // combined
        return (
          <div className="flex-1 flex flex-col overflow-hidden">
            {/* Asks (top half) */}
            <div className="flex-1 overflow-hidden">
              <div className="h-full overflow-y-auto flex flex-col-reverse">
                {aggregatedAsks.slice(0, 8).map((ask, index) => (
                  <OrderRow
                    key={`ask-${ask.price}-${index}`}
                    order={ask}
                    type="ask"
                  />
                ))}
              </div>
            </div>

            {/* Spread indicator */}
            <div className="px-3 py-2 border-y border-exchange-border bg-exchange-bg-light">
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  {priceDirection && (
                    <div
                      className={`flex items-center ${
                        priceDirection === "up"
                          ? "text-green-500"
                          : "text-red-500"
                      }`}
                    >
                      {priceDirection === "up" ? (
                        <ArrowUpIcon className="h-3 w-3" />
                      ) : (
                        <ArrowDownIcon className="h-3 w-3" />
                      )}
                    </div>
                  )}
                  <span className="font-mono text-exchange-text-primary">
                    {lastTradePrice ? formatPrice(lastTradePrice) : "---"}
                  </span>
                </div>
                <div className="text-exchange-text-secondary">
                  Spread:{" "}
                  {(() => {
                    const firstAsk = aggregatedAsks[0];
                    const lastBid = aggregatedBids[aggregatedBids.length - 1];
                    return aggregatedBids.length > 0 &&
                      aggregatedAsks.length > 0 &&
                      firstAsk &&
                      lastBid
                      ? formatPrice(firstAsk.price - lastBid.price)
                      : "---";
                  })()}
                </div>
              </div>
            </div>

            {/* Bids (bottom half) */}
            <div className="flex-1 overflow-hidden">
              <div className="h-full overflow-y-auto">
                {aggregatedBids
                  .slice(-8)
                  .reverse()
                  .map((bid, index) => (
                    <OrderRow
                      key={`bid-${bid.price}-${index}`}
                      order={bid}
                      type="bid"
                    />
                  ))}
              </div>
            </div>
          </div>
        );
    }
  };

  if (status === "connecting") {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-sm text-exchange-text-secondary">
          Connecting to orderbook...
        </div>
      </div>
    );
  }

  return (
    <ClientOnly>
      <div className="flex flex-col h-full">
        {/* Controls */}
        <div className="p-3 border-b border-exchange-border space-y-3">
          {/* View Toggle */}
          <div className="flex rounded-lg bg-exchange-bg p-1">
            {(["combined", "bids", "asks", "depth"] as OrderbookView[]).map(
              (viewType) => (
                <button
                  key={viewType}
                  onClick={() => setView(viewType)}
                  className={`flex-1 py-1 px-2 text-xs font-medium rounded transition-colors ${
                    view === viewType
                      ? "bg-exchange-bg-lighter text-exchange-text-primary"
                      : "text-exchange-text-secondary hover:text-exchange-text-primary"
                  }`}
                >
                  {viewType === "combined"
                    ? "Book"
                    : viewType === "bids"
                      ? "Bids"
                      : viewType === "asks"
                        ? "Asks"
                        : "Depth"}
                </button>
              )
            )}
          </div>

          {/* Price Aggregation */}
          <div className="flex items-center gap-2">
            <span className="text-xs text-exchange-text-secondary">
              Aggregate:
            </span>
            <select
              value={aggregation}
              onChange={(e) =>
                setAggregation(Number(e.target.value) as PriceAggregation)
              }
              className="flex-1 text-xs bg-exchange-bg-lighter border border-exchange-border rounded px-2 py-1"
            >
              {AGGREGATION_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option >= 1 ? option.toString() : option.toFixed(2)}
                </option>
              ))}
            </select>
          </div>

          {/* Bid/Ask Ratio Bar */}
          <div className="space-y-1">
            <div className="flex justify-between text-xs text-exchange-text-secondary">
              <span>Bid/Ask Ratio</span>
              <span>
                {bidRatio.toFixed(1)}% / {(100 - bidRatio).toFixed(1)}%
              </span>
            </div>
            <div className="h-1 bg-exchange-bg-lighter rounded-full overflow-hidden">
              <div
                className="h-full bg-green-500 transition-all duration-300"
                style={{ width: `${bidRatio}%` }}
              />
            </div>
          </div>
        </div>

        {/* Headers */}
        <div className="px-3 py-2 border-b border-exchange-border bg-exchange-bg">
          <div className="flex items-center justify-between text-xs font-medium text-exchange-text-secondary">
            <div>Price (EUR)</div>
            <div>Amount</div>
            <div>Total</div>
          </div>
        </div>

        {/* Orderbook */}
        {renderOrderbook()}
      </div>
    </ClientOnly>
  );
}
