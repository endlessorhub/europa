"use client";

import { useState, useMemo } from "react";
import {
  XIcon,
  ExternalLinkIcon,
  RefreshCwIcon,
  AlertCircleIcon,
  CheckCircleIcon,
  ClockIcon,
} from "lucide-react";
import type { Asset } from "@europa/types";
import { ClientOnly } from "@/components/client-only";

interface Order {
  id: string;
  side: "buy" | "sell";
  type: "market" | "limit" | "stop";
  status: "open" | "filled" | "cancelled" | "partial";
  symbol: string;
  price: number;
  amount: number;
  filled: number;
  remaining: number;
  timestamp: number;
  fee?: number;
}

interface TradeHistory {
  id: string;
  orderId: string;
  side: "buy" | "sell";
  symbol: string;
  price: number;
  amount: number;
  fee: number;
  timestamp: number;
}

interface Balance {
  asset: string;
  total: number;
  available: number;
  locked: number;
}

interface EnhancedOrderManagerProps {
  selectedAsset: Asset;
  openOrders?: Order[];
  orderHistory?: Order[];
  tradeHistory?: TradeHistory[];
  balances?: Balance[];
  onCancelOrder?: (orderId: string) => void;
  onCancelAllOrders?: () => void;
  onRefresh?: () => void;
}

type TabType = "open-orders" | "order-history" | "trade-history" | "assets";

// Generate realistic mock data based on current market prices
const generateMockData = (selectedAsset: Asset) => {
  const currentPrice = selectedAsset.price || 50000;
  const symbol = `${selectedAsset.baseAsset}-${selectedAsset.quoteAsset}`;
  
  const mockOpenOrders: Order[] = [
    {
      id: "1",
      side: "buy",
      type: "limit",
      status: "open",
      symbol,
      price: currentPrice * 0.98, // 2% below market
      amount: 0.1,
      filled: 0,
      remaining: 0.1,
      timestamp: Date.now() - 3600000,
      fee: 0,
    },
    {
      id: "2",
      side: "sell",
      type: "limit",
      status: "partial",
      symbol,
      price: currentPrice * 1.02, // 2% above market
      amount: 0.05,
      filled: 0.02,
      remaining: 0.03,
      timestamp: Date.now() - 1800000,
      fee: 0.5,
    },
  ];

  const mockOrderHistory: Order[] = [
    {
      id: "3",
      side: "buy",
      type: "market",
      status: "filled",
      symbol,
      price: currentPrice * 0.995, // Slightly below current
      amount: 0.2,
      filled: 0.2,
      remaining: 0,
      timestamp: Date.now() - 7200000,
      fee: 2.0,
    },
  ];

  const mockTradeHistory: TradeHistory[] = [
    {
      id: "t1",
      orderId: "3",
      side: "buy",
      symbol,
      price: currentPrice * 0.995,
      amount: 0.2,
      fee: 2.0,
      timestamp: Date.now() - 7200000,
    },
  ];

  return { mockOpenOrders, mockOrderHistory, mockTradeHistory };
};

const mockBalances: Balance[] = [
  { asset: "BTC", total: 1.5, available: 1.35, locked: 0.15 },
  { asset: "EUR", total: 10000, available: 5000, locked: 5000 },
  { asset: "ETH", total: 5.0, available: 5.0, locked: 0 },
  { asset: "USDT", total: 1000, available: 1000, locked: 0 },
];

export function EnhancedOrderManager({
  selectedAsset,
  openOrders,
  orderHistory,
  tradeHistory,
  balances = mockBalances,
  onCancelOrder,
  onCancelAllOrders,
  onRefresh,
}: EnhancedOrderManagerProps) {
  // Generate realistic mock data based on current asset if no real data provided
  const { mockOpenOrders, mockOrderHistory, mockTradeHistory } = useMemo(
    () => generateMockData(selectedAsset),
    [selectedAsset]
  );

  const actualOpenOrders = openOrders || mockOpenOrders;
  const actualOrderHistory = orderHistory || mockOrderHistory;
  const actualTradeHistory = tradeHistory || mockTradeHistory;
  const [activeTab, setActiveTab] = useState<TabType>("open-orders");
  const [selectedOrder, setSelectedOrder] = useState<string | null>(null);

  const tabs = [
    {
      id: "open-orders" as TabType,
      label: "Open Orders",
      count: actualOpenOrders.length,
    },
    {
      id: "order-history" as TabType,
      label: "Order History",
      count: actualOrderHistory.length,
    },
    {
      id: "trade-history" as TabType,
      label: "Trade History",
      count: actualTradeHistory.length,
    },
    { id: "assets" as TabType, label: "Assets", count: balances.length },
  ];

  // Calculate totals for assets tab
  const totalPortfolioValue = useMemo(() => {
    return balances.reduce((total, balance) => {
      // This would normally use real-time prices
      const mockPrice =
        balance.asset === "BTC" ? 51000 : balance.asset === "ETH" ? 3000 : 1;
      return total + balance.total * mockPrice;
    }, 0);
  }, [balances]);

  const formatPrice = (price: number) =>
    price.toLocaleString(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  const formatAmount = (amount: number) => amount.toFixed(6);
  const formatDateTime = (timestamp: number) =>
    new Date(timestamp).toLocaleString();
  const formatTime = (timestamp: number) =>
    new Date(timestamp).toLocaleTimeString();

  const getStatusIcon = (status: Order["status"]) => {
    switch (status) {
      case "open":
        return <ClockIcon className="h-4 w-4 text-yellow-500" />;
      case "filled":
        return <CheckCircleIcon className="h-4 w-4 text-green-500" />;
      case "cancelled":
        return <XIcon className="h-4 w-4 text-red-500" />;
      case "partial":
        return <AlertCircleIcon className="h-4 w-4 text-orange-500" />;
    }
  };

  const getStatusColor = (status: Order["status"]) => {
    switch (status) {
      case "open":
        return "text-yellow-500";
      case "filled":
        return "text-green-500";
      case "cancelled":
        return "text-red-500";
      case "partial":
        return "text-orange-500";
    }
  };

  const OrderRow = ({ order }: { order: Order }) => (
    <div
      className={`flex items-center justify-between px-3 py-2 text-xs hover:bg-exchange-bg-lighter cursor-pointer transition-colors ${
        selectedOrder === order.id ? "bg-exchange-bg-lighter" : ""
      }`}
      onClick={() =>
        setSelectedOrder(selectedOrder === order.id ? null : order.id)
      }
    >
      <div className="flex items-center space-x-2">
        {getStatusIcon(order.status)}
        <span
          className={order.side === "buy" ? "text-green-500" : "text-red-500"}
        >
          {order.side.toUpperCase()}
        </span>
        <span className="text-exchange-text-secondary">{order.type}</span>
      </div>

      <div className="text-exchange-text-primary font-mono">
        {formatPrice(order.price)}
      </div>

      <div className="text-exchange-text-primary font-mono">
        {formatAmount(order.amount)}
      </div>

      <div className="text-exchange-text-primary font-mono">
        {formatAmount(order.filled)}
      </div>

      <div className={`font-medium ${getStatusColor(order.status)}`}>
        {order.status}
      </div>

      <div className="text-exchange-text-secondary">
        {formatTime(order.timestamp)}
      </div>

      {activeTab === "open-orders" &&
        (order.status === "open" || order.status === "partial") && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onCancelOrder?.(order.id);
            }}
            className="p-1 text-red-500 hover:bg-red-500/20 rounded transition-colors"
            title="Cancel order"
          >
            <XIcon className="h-3 w-3" />
          </button>
        )}
    </div>
  );

  const TradeRow = ({ trade }: { trade: TradeHistory }) => (
    <div className="flex items-center justify-between px-3 py-2 text-xs hover:bg-exchange-bg-lighter">
      <div className="flex items-center space-x-2">
        <span
          className={trade.side === "buy" ? "text-green-500" : "text-red-500"}
        >
          {trade.side.toUpperCase()}
        </span>
        <ExternalLinkIcon className="h-3 w-3 text-exchange-text-secondary" />
      </div>

      <div className="text-exchange-text-primary font-mono">
        {formatPrice(trade.price)}
      </div>

      <div className="text-exchange-text-primary font-mono">
        {formatAmount(trade.amount)}
      </div>

      <div className="text-exchange-text-secondary font-mono">
        {formatAmount(trade.fee)}
      </div>

      <div className="text-exchange-text-secondary">
        {formatTime(trade.timestamp)}
      </div>
    </div>
  );

  const BalanceRow = ({ balance }: { balance: Balance }) => {
    const mockPrice =
      balance.asset === "BTC" ? 51000 : balance.asset === "ETH" ? 3000 : 1;
    const value = balance.total * mockPrice;

    return (
      <div className="flex items-center justify-between px-3 py-2 text-xs hover:bg-exchange-bg-lighter">
        <div className="flex items-center space-x-2">
          <div className="w-6 h-6 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center text-white text-xs font-bold">
            {balance.asset.slice(0, 2)}
          </div>
          <span className="font-medium text-exchange-text-primary">
            {balance.asset}
          </span>
        </div>

        <div className="text-exchange-text-primary font-mono">
          {formatAmount(balance.total)}
        </div>

        <div className="text-green-500 font-mono">
          {formatAmount(balance.available)}
        </div>

        <div className="text-orange-500 font-mono">
          {formatAmount(balance.locked)}
        </div>

        <div className="text-exchange-text-primary font-mono">
          €{formatPrice(value)}
        </div>
      </div>
    );
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case "open-orders":
        return (
          <div className="flex flex-col h-full">
            {/* Headers */}
            <div className="flex items-center justify-between px-3 py-2 text-xs font-medium text-exchange-text-secondary border-b border-exchange-border bg-exchange-bg sticky top-0">
              <div>Type</div>
              <div>Price</div>
              <div>Amount</div>
              <div>Filled</div>
              <div>Status</div>
              <div>Time</div>
              <div>Action</div>
            </div>

            {/* Orders */}
            <div className="flex-1 overflow-y-auto">
              {actualOpenOrders.length > 0 ? (
                actualOpenOrders.map((order) => (
                  <OrderRow key={order.id} order={order} />
                ))
              ) : (
                <div className="flex items-center justify-center h-full">
                  <div className="text-center space-y-2">
                    <div className="text-exchange-text-secondary">
                      No open orders
                    </div>
                    <div className="text-xs text-exchange-text-secondary">
                      Your active orders will appear here
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        );

      case "order-history":
        return (
          <div className="flex flex-col h-full">
            {/* Headers */}
            <div className="flex items-center justify-between px-3 py-2 text-xs font-medium text-exchange-text-secondary border-b border-exchange-border bg-exchange-bg sticky top-0">
              <div>Type</div>
              <div>Price</div>
              <div>Amount</div>
              <div>Filled</div>
              <div>Status</div>
              <div>Time</div>
            </div>

            {/* Orders */}
            <div className="flex-1 overflow-y-auto">
              {actualOrderHistory.length > 0 ? (
                actualOrderHistory.map((order) => (
                  <OrderRow key={order.id} order={order} />
                ))
              ) : (
                <div className="flex items-center justify-center h-full">
                  <div className="text-center space-y-2">
                    <div className="text-exchange-text-secondary">
                      No order history
                    </div>
                    <div className="text-xs text-exchange-text-secondary">
                      Your past orders will appear here
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        );

      case "trade-history":
        return (
          <div className="flex flex-col h-full">
            {/* Headers */}
            <div className="flex items-center justify-between px-3 py-2 text-xs font-medium text-exchange-text-secondary border-b border-exchange-border bg-exchange-bg sticky top-0">
              <div>Side</div>
              <div>Price</div>
              <div>Amount</div>
              <div>Fee</div>
              <div>Time</div>
            </div>

            {/* Trades */}
            <div className="flex-1 overflow-y-auto">
              {actualTradeHistory.length > 0 ? (
                actualTradeHistory.map((trade) => (
                  <TradeRow key={trade.id} trade={trade} />
                ))
              ) : (
                <div className="flex items-center justify-center h-full">
                  <div className="text-center space-y-2">
                    <div className="text-exchange-text-secondary">
                      No trade history
                    </div>
                    <div className="text-xs text-exchange-text-secondary">
                      Your executed trades will appear here
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        );

      case "assets":
        return (
          <div className="flex flex-col h-full">
            {/* Portfolio summary */}
            <div className="px-3 py-3 border-b border-exchange-border bg-exchange-bg">
              <div className="text-sm font-medium text-exchange-text-primary mb-2">
                Portfolio Overview
              </div>
              <div className="grid grid-cols-2 gap-4 text-xs">
                <div>
                  <div className="text-exchange-text-secondary">
                    Total Value
                  </div>
                  <div className="text-lg font-bold text-exchange-text-primary">
                    €{formatPrice(totalPortfolioValue)}
                  </div>
                </div>
                <div>
                  <div className="text-exchange-text-secondary">Assets</div>
                  <div className="text-lg font-bold text-exchange-text-primary">
                    {balances.length}
                  </div>
                </div>
              </div>
            </div>

            {/* Headers */}
            <div className="flex items-center justify-between px-3 py-2 text-xs font-medium text-exchange-text-secondary border-b border-exchange-border bg-exchange-bg sticky top-0">
              <div>Asset</div>
              <div>Total</div>
              <div>Available</div>
              <div>Locked</div>
              <div>Value</div>
            </div>

            {/* Balances */}
            <div className="flex-1 overflow-y-auto">
              {balances.map((balance) => (
                <BalanceRow key={balance.asset} balance={balance} />
              ))}
            </div>
          </div>
        );
    }
  };

  return (
    <ClientOnly>
      <div className="flex flex-col h-full">
        {/* Tab navigation */}
        <div className="flex border-b border-exchange-border">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 py-2 px-3 text-xs font-medium transition-colors ${
                activeTab === tab.id
                  ? "text-exchange-text-primary border-b-2 border-blue-500 bg-exchange-bg"
                  : "text-exchange-text-secondary hover:text-exchange-text-primary"
              }`}
            >
              {tab.label} {tab.count > 0 && `(${tab.count})`}
            </button>
          ))}
        </div>

        {/* Action bar */}
        {(activeTab === "open-orders" ||
          activeTab === "order-history" ||
          activeTab === "trade-history") && (
          <div className="flex items-center justify-between px-3 py-2 border-b border-exchange-border bg-exchange-bg">
            <div className="flex items-center space-x-2">
              {activeTab === "open-orders" && actualOpenOrders.length > 0 && (
                <button
                  onClick={onCancelAllOrders}
                  className="px-3 py-1 text-xs bg-red-600 text-white rounded hover:bg-red-700 transition-colors"
                >
                  Cancel All Orders
                </button>
              )}
            </div>

            <button
              onClick={onRefresh}
              className="p-1 text-exchange-text-secondary hover:text-exchange-text-primary transition-colors"
              title="Refresh"
            >
              <RefreshCwIcon className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Tab content */}
        <div className="flex-1 overflow-hidden">{renderTabContent()}</div>
      </div>
    </ClientOnly>
  );
}
