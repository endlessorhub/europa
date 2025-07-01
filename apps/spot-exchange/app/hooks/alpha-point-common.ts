"use client";

import { useEffect, useState } from "react";
import { ALPHAPOINT_CONFIG, ALPHAPOINT_INSTRUMENTS } from "@/config/alphapoint-config";
import useAlphaPointOrderbook from "./alpha-point-orderbook";
import useAlphaPointTrades from "./alpha-point-trades";

// Global subscription manager to prevent duplicate subscriptions
export const subscriptionManager = {
  l2Subscriptions: new Set<number>(),
  tradeSubscriptions: new Set<number>(),
  tickerSubscriptions: new Set<number>(),

  isL2Subscribed: (instrumentId: number) => subscriptionManager.l2Subscriptions.has(instrumentId),
  addL2Subscription: (instrumentId: number) => subscriptionManager.l2Subscriptions.add(instrumentId),
  removeL2Subscription: (instrumentId: number) => subscriptionManager.l2Subscriptions.delete(instrumentId),

  isTradeSubscribed: (instrumentId: number) => subscriptionManager.tradeSubscriptions.has(instrumentId),
  addTradeSubscription: (instrumentId: number) => subscriptionManager.tradeSubscriptions.add(instrumentId),
  removeTradeSubscription: (instrumentId: number) => subscriptionManager.tradeSubscriptions.delete(instrumentId),

  isTickerSubscribed: (instrumentId: number) => subscriptionManager.tickerSubscriptions.has(instrumentId),
  addTickerSubscription: (instrumentId: number) => subscriptionManager.tickerSubscriptions.add(instrumentId),
  removeTickerSubscription: (instrumentId: number) => subscriptionManager.tickerSubscriptions.delete(instrumentId),
};

// Hook to check if component is mounted on client
function useIsClient() {
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  return isClient;
}

// High-level hook for orderbook WebSocket connection
export function useOrderbookWebsocket(symbol: string) {
  const isClient = useIsClient();
  const instrumentId =
    ALPHAPOINT_INSTRUMENTS[symbol as keyof typeof ALPHAPOINT_INSTRUMENTS] || 2; // Default to BTC

  // Use the AlphaPoint hook for real data only
  const { asks, bids, status } = useAlphaPointOrderbook({
    OMSId: ALPHAPOINT_CONFIG.OMS_ID,
    InstrumentId: instrumentId,
    Depth: 15,
    autoSubscribe: isClient, // Only subscribe when on client
  });

  // No manual connect function - auto-subscription handles everything
  return { asks, bids, status };
}

// High-level hook for trades WebSocket connection
export function useTradesWebsocket(symbol: string) {
  const isClient = useIsClient();
  const instrumentId =
    ALPHAPOINT_INSTRUMENTS[symbol as keyof typeof ALPHAPOINT_INSTRUMENTS] || 2; // Default to BTC

  // Use the AlphaPoint hook for real trades data only
  const { trades, status } = useAlphaPointTrades({
    OMSId: ALPHAPOINT_CONFIG.OMS_ID,
    InstrumentId: instrumentId,
    autoSubscribe: isClient, // Only subscribe when on client
  });

  // No manual connect function - auto-subscription handles everything
  return { trades, status };
}