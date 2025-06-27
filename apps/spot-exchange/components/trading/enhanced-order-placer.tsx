"use client";

import { useState, useMemo, useCallback } from "react";
import { PlusIcon, MinusIcon } from "lucide-react";
// Using standard HTML elements for now
import { ClientOnly } from "@/components/client-only";

interface EnhancedOrderPlacerProps {
  currentPrice?: number;
  tickSize?: number;
  onOrderSubmit?: (order: OrderDetails) => void;
  balances?: {
    base: number; // e.g., BTC amount
    quote: number; // e.g., EUR amount
  };
  instrument?: {
    base: string; // e.g., "BTC"
    quote: string; // e.g., "EUR"
    minQuantity: number;
    maxQuantity: number;
  };
}

interface OrderDetails {
  side: "buy" | "sell";
  type: "market" | "limit" | "stop";
  price?: number;
  amount: number;
  total: number;
}

type OrderSide = "buy" | "sell";
type OrderType = "market" | "limit" | "stop";

const ORDER_TYPES: { value: OrderType; label: string }[] = [
  { value: "market", label: "Market" },
  { value: "limit", label: "Limit" },
  { value: "stop", label: "Stop" },
];

export function EnhancedOrderPlacer({
  currentPrice = 50000,
  tickSize = 0.01,
  onOrderSubmit,
  balances = { base: 1.5, quote: 10000 },
  instrument = {
    base: "BTC",
    quote: "EUR",
    minQuantity: 0.001,
    maxQuantity: 100,
  },
}: EnhancedOrderPlacerProps) {
  const [side, setSide] = useState<OrderSide>("buy");
  const [orderType, setOrderType] = useState<OrderType>("limit");
  const [price, setPrice] = useState<string>(currentPrice.toString());
  const [amount, setAmount] = useState<string>("");
  const [total, setTotal] = useState<string>("");

  // Calculate available balance and max amount
  const availableBalance = side === "buy" ? balances.quote : balances.base;
  const maxAmount = useMemo(() => {
    if (side === "buy" && orderType !== "market") {
      const priceNum = parseFloat(price) || currentPrice;
      return Math.min(availableBalance / priceNum, instrument.maxQuantity);
    } else if (side === "sell") {
      return Math.min(balances.base, instrument.maxQuantity);
    }
    return instrument.maxQuantity;
  }, [
    side,
    orderType,
    price,
    currentPrice,
    availableBalance,
    balances.base,
    instrument.maxQuantity,
  ]);

  // Update total when price or amount changes
  const updateTotal = useCallback((newPrice: string, newAmount: string) => {
    const priceNum = parseFloat(newPrice) || 0;
    const amountNum = parseFloat(newAmount) || 0;
    const totalNum = priceNum * amountNum;
    setTotal(totalNum > 0 ? totalNum.toFixed(2) : "");
  }, []);

  // Update amount when total changes
  const updateAmount = useCallback((newTotal: string, newPrice: string) => {
    const totalNum = parseFloat(newTotal) || 0;
    const priceNum = parseFloat(newPrice) || 0;
    if (priceNum > 0) {
      const amountNum = totalNum / priceNum;
      setAmount(amountNum > 0 ? amountNum.toFixed(6) : "");
    }
  }, []);

  // Price increment/decrement functions
  const adjustPrice = useCallback(
    (direction: "up" | "down") => {
      const currentPriceNum = parseFloat(price) || 0;
      const adjustment = direction === "up" ? tickSize : -tickSize;
      const newPrice = Math.max(0, currentPriceNum + adjustment);
      const newPriceStr = newPrice.toFixed(tickSize < 1 ? 2 : 0);
      setPrice(newPriceStr);
      updateTotal(newPriceStr, amount);
    },
    [price, tickSize, amount, updateTotal]
  );

  // Percentage buttons for quick amount selection
  const setPercentageAmount = useCallback(
    (percentage: number) => {
      const targetAmount = (maxAmount * percentage) / 100;
      const newAmount = Math.min(targetAmount, instrument.maxQuantity).toFixed(
        6
      );
      setAmount(newAmount);
      updateTotal(price, newAmount);
    },
    [maxAmount, instrument.maxQuantity, price, updateTotal]
  );

  // Handle order submission
  const handleSubmit = useCallback(() => {
    const orderDetails: OrderDetails = {
      side,
      type: orderType,
      price: orderType === "market" ? undefined : parseFloat(price),
      amount: parseFloat(amount),
      total: parseFloat(total),
    };

    if (orderDetails.amount > 0) {
      onOrderSubmit?.(orderDetails);

      // Reset form
      setAmount("");
      setTotal("");
    }
  }, [side, orderType, price, amount, total, onOrderSubmit]);

  // Handle input changes
  const handlePriceChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const newPrice = e.target.value;
      setPrice(newPrice);
      updateTotal(newPrice, amount);
    },
    [amount, updateTotal]
  );

  const handleAmountChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const newAmount = e.target.value;
      setAmount(newAmount);
      updateTotal(price, newAmount);
    },
    [price, updateTotal]
  );

  const handleTotalChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const newTotal = e.target.value;
      setTotal(newTotal);
      updateAmount(newTotal, price);
    },
    [price, updateAmount]
  );

  const isFormValid = useMemo(() => {
    const amountNum = parseFloat(amount) || 0;
    const priceNum = parseFloat(price) || 0;

    return (
      amountNum >= instrument.minQuantity &&
      amountNum <= maxAmount &&
      (orderType === "market" || priceNum > 0)
    );
  }, [amount, price, orderType, instrument.minQuantity, maxAmount]);

  return (
    <ClientOnly>
      <div className="flex flex-col h-full p-4 space-y-4">
        {/* Buy/Sell Tabs */}
        <div className="flex rounded-lg bg-exchange-bg p-1">
          <button
            onClick={() => setSide("buy")}
            className={`flex-1 py-2 px-4 text-sm font-semibold rounded transition-all ${
              side === "buy"
                ? "bg-green-600 text-white shadow-sm"
                : "text-green-600 hover:bg-green-600/10"
            }`}
          >
            Buy {instrument.base}
          </button>
          <button
            onClick={() => setSide("sell")}
            className={`flex-1 py-2 px-4 text-sm font-semibold rounded transition-all ${
              side === "sell"
                ? "bg-red-600 text-white shadow-sm"
                : "text-red-600 hover:bg-red-600/10"
            }`}
          >
            Sell {instrument.base}
          </button>
        </div>

        {/* Order Type Tabs */}
        <div className="flex rounded-lg bg-exchange-bg p-1">
          {ORDER_TYPES.map((type) => (
            <button
              key={type.value}
              onClick={() => setOrderType(type.value)}
              className={`flex-1 py-1.5 px-2 text-xs font-medium rounded transition-colors ${
                orderType === type.value
                  ? "bg-exchange-bg-lighter text-exchange-text-primary"
                  : "text-exchange-text-secondary hover:text-exchange-text-primary"
              }`}
            >
              {type.label}
            </button>
          ))}
        </div>

        {/* Available Balance */}
        <div className="flex justify-between items-center text-sm">
          <span className="text-exchange-text-secondary">Available:</span>
          <span className="text-exchange-text-primary font-medium">
            {availableBalance.toFixed(side === "buy" ? 2 : 6)}{" "}
            {side === "buy" ? instrument.quote : instrument.base}
          </span>
        </div>

        {/* Price Input (for limit orders) */}
        {orderType !== "market" && (
          <div className="space-y-2">
            <label className="text-xs font-medium text-exchange-text-secondary">
              Price ({instrument.quote})
            </label>
            <div className="flex items-center space-x-1">
              <button
                onClick={() => adjustPrice("down")}
                className="p-2 border border-exchange-border rounded hover:bg-exchange-bg-lighter transition-colors"
              >
                <MinusIcon className="h-3 w-3" />
              </button>
              <input
                value={price}
                onChange={handlePriceChange}
                placeholder="0.00"
                className="flex-1 text-center font-mono bg-exchange-bg border border-exchange-border rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                type="number"
                step={tickSize}
              />
              <button
                onClick={() => adjustPrice("up")}
                className="p-2 border border-exchange-border rounded hover:bg-exchange-bg-lighter transition-colors"
              >
                <PlusIcon className="h-3 w-3" />
              </button>
            </div>
          </div>
        )}

        {/* Amount Input */}
        <div className="space-y-2">
          <label className="text-xs font-medium text-exchange-text-secondary">
            Amount ({instrument.base})
          </label>
          <input
            value={amount}
            onChange={handleAmountChange}
            placeholder="0.000000"
            className="w-full font-mono bg-exchange-bg border border-exchange-border rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            type="number"
            step={instrument.minQuantity}
          />

          {/* Percentage Buttons */}
          <div className="flex gap-1">
            {[25, 50, 75, 100].map((percentage) => (
              <button
                key={percentage}
                onClick={() => setPercentageAmount(percentage)}
                className="flex-1 py-1 px-2 text-xs border border-exchange-border rounded hover:bg-exchange-bg-lighter transition-colors"
              >
                {percentage}%
              </button>
            ))}
          </div>

          <div className="text-xs text-exchange-text-secondary">
            Max: {maxAmount.toFixed(6)} {instrument.base}
          </div>
        </div>

        {/* Total */}
        {orderType !== "market" && (
          <div className="space-y-2">
            <label className="text-xs font-medium text-exchange-text-secondary">
              Total ({instrument.quote})
            </label>
            <input
              value={total}
              onChange={handleTotalChange}
              placeholder="0.00"
              className="w-full font-mono bg-exchange-bg border border-exchange-border rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              type="number"
            />
          </div>
        )}

        {/* Submit Button */}
        <button
          onClick={handleSubmit}
          disabled={!isFormValid}
          className={`w-full py-3 font-semibold rounded transition-colors ${
            side === "buy"
              ? "bg-green-600 hover:bg-green-700 text-white"
              : "bg-red-600 hover:bg-red-700 text-white"
          } disabled:opacity-50 disabled:cursor-not-allowed`}
        >
          {orderType === "market"
            ? `${side === "buy" ? "Buy" : "Sell"} ${instrument.base}`
            : `Place ${side} Order`}
        </button>

        {/* Order Summary */}
        {amount && (
          <div className="text-xs space-y-1 p-3 bg-exchange-bg-light rounded border">
            <div className="flex justify-between">
              <span className="text-exchange-text-secondary">Side:</span>
              <span
                className={side === "buy" ? "text-green-500" : "text-red-500"}
              >
                {side.toUpperCase()}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-exchange-text-secondary">Type:</span>
              <span>{orderType.toUpperCase()}</span>
            </div>
            {orderType !== "market" && (
              <div className="flex justify-between">
                <span className="text-exchange-text-secondary">Price:</span>
                <span>
                  {parseFloat(price).toFixed(2)} {instrument.quote}
                </span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-exchange-text-secondary">Amount:</span>
              <span>
                {parseFloat(amount).toFixed(6)} {instrument.base}
              </span>
            </div>
            {orderType !== "market" && total && (
              <div className="flex justify-between font-medium">
                <span className="text-exchange-text-secondary">
                  Est. Total:
                </span>
                <span>
                  {parseFloat(total).toFixed(2)} {instrument.quote}
                </span>
              </div>
            )}
          </div>
        )}
      </div>
    </ClientOnly>
  );
}
