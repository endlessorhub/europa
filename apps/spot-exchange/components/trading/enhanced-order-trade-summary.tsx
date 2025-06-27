"use client";

import { useState } from "react";
import {
  TrendingUpIcon,
  TrendingDownIcon,
  CheckCircleIcon,
} from "lucide-react";
import type { Asset } from "@europa/types";
import { ClientOnly } from "@/components/client-only";

interface TradeSummary {
  totalTrades: number;
  totalVolume: number;
  totalValue: number;
  avgPrice: number;
  profit: number;
  profitPercent: number;
}

interface OrderSummary {
  totalOrders: number;
  filledOrders: number;
  cancelledOrders: number;
  activeOrders: number;
  fillRate: number;
}

interface EnhancedOrderTradeSummaryProps {
  selectedAsset: Asset;
  tradeSummary?: TradeSummary;
  orderSummary?: OrderSummary;
  timeframe?: "24h" | "7d" | "30d";
  onTimeframeChange?: (timeframe: "24h" | "7d" | "30d") => void;
}

// Mock data for demonstration
const mockTradeSummary: TradeSummary = {
  totalTrades: 45,
  totalVolume: 2.5,
  totalValue: 127500,
  avgPrice: 51000,
  profit: 2340.5,
  profitPercent: 1.87,
};

const mockOrderSummary: OrderSummary = {
  totalOrders: 58,
  filledOrders: 45,
  cancelledOrders: 8,
  activeOrders: 5,
  fillRate: 77.6,
};

export function EnhancedOrderTradeSummary({
  selectedAsset,
  tradeSummary = mockTradeSummary,
  orderSummary = mockOrderSummary,
  timeframe = "24h",
  onTimeframeChange,
}: EnhancedOrderTradeSummaryProps) {
  const [selectedTab, setSelectedTab] = useState<"trades" | "orders">("trades");

  const formatCurrency = (amount: number) =>
    `€${amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  const formatAmount = (amount: number) => amount.toFixed(6);

  const formatPercent = (percent: number) =>
    `${percent >= 0 ? "+" : ""}${percent.toFixed(2)}%`;

  return (
    <ClientOnly>
      <div className="flex flex-col h-full">
        {/* Header with timeframe selector */}
        <div className="px-3 py-2 border-b border-exchange-border bg-exchange-bg">
          <div className="flex items-center justify-between">
            <div className="text-sm font-medium text-exchange-text-primary">
              Trading Summary
            </div>
            <div className="flex rounded bg-exchange-bg-lighter p-1">
              {(["24h", "7d", "30d"] as const).map((tf) => (
                <button
                  key={tf}
                  onClick={() => onTimeframeChange?.(tf)}
                  className={`px-2 py-1 text-xs rounded transition-colors ${
                    timeframe === tf
                      ? "bg-blue-600 text-white"
                      : "text-exchange-text-secondary hover:text-exchange-text-primary"
                  }`}
                >
                  {tf}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Tab selector */}
        <div className="flex border-b border-exchange-border">
          <button
            onClick={() => setSelectedTab("trades")}
            className={`flex-1 py-2 px-3 text-xs font-medium transition-colors ${
              selectedTab === "trades"
                ? "text-exchange-text-primary border-b-2 border-blue-500 bg-exchange-bg"
                : "text-exchange-text-secondary hover:text-exchange-text-primary"
            }`}
          >
            Trade Summary
          </button>
          <button
            onClick={() => setSelectedTab("orders")}
            className={`flex-1 py-2 px-3 text-xs font-medium transition-colors ${
              selectedTab === "orders"
                ? "text-exchange-text-primary border-b-2 border-blue-500 bg-exchange-bg"
                : "text-exchange-text-secondary hover:text-exchange-text-primary"
            }`}
          >
            Order Summary
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-auto p-3">
          {selectedTab === "trades" ? (
            <div className="space-y-4">
              {/* Overall P&L */}
              <div className="bg-exchange-bg-lighter rounded-lg p-3">
                <div className="flex items-center justify-between mb-2">
                  <div className="text-sm font-medium text-exchange-text-primary">
                    Profit & Loss ({timeframe})
                  </div>
                  {tradeSummary.profit >= 0 ? (
                    <TrendingUpIcon className="h-4 w-4 text-green-500" />
                  ) : (
                    <TrendingDownIcon className="h-4 w-4 text-red-500" />
                  )}
                </div>
                <div className="space-y-1">
                  <div
                    className={`text-lg font-bold ${
                      tradeSummary.profit >= 0
                        ? "text-green-500"
                        : "text-red-500"
                    }`}
                  >
                    {formatCurrency(tradeSummary.profit)}
                  </div>
                  <div
                    className={`text-sm ${
                      tradeSummary.profitPercent >= 0
                        ? "text-green-500"
                        : "text-red-500"
                    }`}
                  >
                    {formatPercent(tradeSummary.profitPercent)}
                  </div>
                </div>
              </div>

              {/* Trade Statistics */}
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-exchange-bg-lighter rounded-lg p-3">
                  <div className="text-xs text-exchange-text-secondary mb-1">
                    Total Trades
                  </div>
                  <div className="text-lg font-bold text-exchange-text-primary">
                    {tradeSummary.totalTrades}
                  </div>
                </div>

                <div className="bg-exchange-bg-lighter rounded-lg p-3">
                  <div className="text-xs text-exchange-text-secondary mb-1">
                    Total Volume
                  </div>
                  <div className="text-lg font-bold text-exchange-text-primary">
                    {formatAmount(tradeSummary.totalVolume)}{" "}
                    {selectedAsset.baseAsset}
                  </div>
                </div>

                <div className="bg-exchange-bg-lighter rounded-lg p-3">
                  <div className="text-xs text-exchange-text-secondary mb-1">
                    Total Value
                  </div>
                  <div className="text-lg font-bold text-exchange-text-primary">
                    {formatCurrency(tradeSummary.totalValue)}
                  </div>
                </div>

                <div className="bg-exchange-bg-lighter rounded-lg p-3">
                  <div className="text-xs text-exchange-text-secondary mb-1">
                    Avg Price
                  </div>
                  <div className="text-lg font-bold text-exchange-text-primary">
                    {formatCurrency(tradeSummary.avgPrice)}
                  </div>
                </div>
              </div>

              {/* Asset Info */}
              <div className="bg-exchange-bg-lighter rounded-lg p-3">
                <div className="text-sm font-medium text-exchange-text-primary mb-2">
                  Current Position: {selectedAsset.baseAsset}/
                  {selectedAsset.quoteAsset}
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <span className="text-exchange-text-secondary">
                      Current Price:{" "}
                    </span>
                    <span className="text-exchange-text-primary font-medium">
                      {formatCurrency(selectedAsset.price)}
                    </span>
                  </div>
                  <div>
                    <span className="text-exchange-text-secondary">
                      24h Change:{" "}
                    </span>
                    <span
                      className={`font-medium ${
                        selectedAsset.priceChangePercent >= 0
                          ? "text-green-500"
                          : "text-red-500"
                      }`}
                    >
                      {formatPercent(selectedAsset.priceChangePercent)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Order Statistics Overview */}
              <div className="bg-exchange-bg-lighter rounded-lg p-3">
                <div className="flex items-center justify-between mb-2">
                  <div className="text-sm font-medium text-exchange-text-primary">
                    Order Efficiency ({timeframe})
                  </div>
                  <div className="flex items-center space-x-1">
                    <CheckCircleIcon className="h-4 w-4 text-green-500" />
                    <span className="text-sm font-medium text-green-500">
                      {orderSummary.fillRate.toFixed(1)}%
                    </span>
                  </div>
                </div>
                <div className="text-xs text-exchange-text-secondary">
                  Fill rate based on {orderSummary.filledOrders} filled out of{" "}
                  {orderSummary.totalOrders} total orders
                </div>
              </div>

              {/* Order Statistics Grid */}
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-exchange-bg-lighter rounded-lg p-3">
                  <div className="text-xs text-exchange-text-secondary mb-1">
                    Total Orders
                  </div>
                  <div className="text-lg font-bold text-exchange-text-primary">
                    {orderSummary.totalOrders}
                  </div>
                </div>

                <div className="bg-exchange-bg-lighter rounded-lg p-3">
                  <div className="text-xs text-exchange-text-secondary mb-1">
                    Filled Orders
                  </div>
                  <div className="text-lg font-bold text-green-500">
                    {orderSummary.filledOrders}
                  </div>
                </div>

                <div className="bg-exchange-bg-lighter rounded-lg p-3">
                  <div className="text-xs text-exchange-text-secondary mb-1">
                    Cancelled Orders
                  </div>
                  <div className="text-lg font-bold text-red-500">
                    {orderSummary.cancelledOrders}
                  </div>
                </div>

                <div className="bg-exchange-bg-lighter rounded-lg p-3">
                  <div className="text-xs text-exchange-text-secondary mb-1">
                    Active Orders
                  </div>
                  <div className="text-lg font-bold text-yellow-500">
                    {orderSummary.activeOrders}
                  </div>
                </div>
              </div>

              {/* Order Status Breakdown */}
              <div className="bg-exchange-bg-lighter rounded-lg p-3">
                <div className="text-sm font-medium text-exchange-text-primary mb-3">
                  Order Status Breakdown
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <div className="w-3 h-3 bg-green-500 rounded"></div>
                      <span className="text-xs text-exchange-text-secondary">
                        Filled
                      </span>
                    </div>
                    <span className="text-xs font-medium text-exchange-text-primary">
                      {(
                        (orderSummary.filledOrders / orderSummary.totalOrders) *
                        100
                      ).toFixed(1)}
                      %
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <div className="w-3 h-3 bg-red-500 rounded"></div>
                      <span className="text-xs text-exchange-text-secondary">
                        Cancelled
                      </span>
                    </div>
                    <span className="text-xs font-medium text-exchange-text-primary">
                      {(
                        (orderSummary.cancelledOrders /
                          orderSummary.totalOrders) *
                        100
                      ).toFixed(1)}
                      %
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <div className="w-3 h-3 bg-yellow-500 rounded"></div>
                      <span className="text-xs text-exchange-text-secondary">
                        Active
                      </span>
                    </div>
                    <span className="text-xs font-medium text-exchange-text-primary">
                      {(
                        (orderSummary.activeOrders / orderSummary.totalOrders) *
                        100
                      ).toFixed(1)}
                      %
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-3 py-2 border-t border-exchange-border bg-exchange-bg">
          <div className="flex justify-between items-center text-xs text-exchange-text-secondary">
            <span>Last updated: {new Date().toLocaleTimeString()}</span>
            <span>
              {selectedAsset.baseAsset}/{selectedAsset.quoteAsset}
            </span>
          </div>
        </div>
      </div>
    </ClientOnly>
  );
}
