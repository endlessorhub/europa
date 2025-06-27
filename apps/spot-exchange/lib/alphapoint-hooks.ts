"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import type { OrderbookEntry, Trade, OrderbookStatus } from "@europa/types";
import {
  alphaPointAPI,
  type L2SnapshotData,
  type TradeData,
  type TickerData,
  type InstrumentData,
} from "./alphapoint-api";
import { ALPHAPOINT_CONFIG, ALPHAPOINT_INSTRUMENTS } from "./alphapoint-config";

// Global subscription manager to prevent duplicate subscriptions
const subscriptionManager = {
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

// Hook for connection status
export function useAlphaPointConnection() {
  const [status, setStatus] = useState<OrderbookStatus>("connecting");
  const [error, setError] = useState<string | null>(null);

  const connect = useCallback(async () => {
    try {
      setStatus("connecting");
      setError(null);
      await alphaPointAPI.connect();
      setStatus("connected");
    } catch (err) {
      setStatus("disconnected");
      setError(err instanceof Error ? err.message : "Connection failed");
    }
  }, []);

  const disconnect = useCallback(() => {
    alphaPointAPI.disconnect();
    setStatus("disconnected");
    setError(null);
  }, []);

  useEffect(() => {
    // Auto-connect on mount - only on client
    if (typeof window !== "undefined") {
      connect();
    }

    return () => {
      // Auto-disconnect on unmount
      disconnect();
    };
  }, [connect, disconnect]);

  return {
    status,
    error,
    connect,
    disconnect,
    isConnected: alphaPointAPI.getConnectionStatus(),
  };
}

// Hook for Level 2 (Order Book) data
export function useAlphaPointOrderbook(params: {
  OMSId: number;
  InstrumentId: number;
  Depth?: number;
  autoSubscribe?: boolean;
}) {
  const [asks, setAsks] = useState<OrderbookEntry[]>([]);
  const [bids, setBids] = useState<OrderbookEntry[]>([]);
  const [status, setStatus] = useState<OrderbookStatus>("connecting");
  const [error, setError] = useState<string | null>(null);
  const [lastUpdate, setLastUpdate] = useState<number>(0);

  const subscribedRef = useRef(false);
  const { autoSubscribe = true } = params;

  // Function to transform AlphaPoint L2 data to our OrderbookEntry format
  const transformL2Data = useCallback((data: L2SnapshotData) => {
    const transformedAsks: OrderbookEntry[] = data.Asks.map(
      ([, , price, quantity]) => ({
        price,
        amount: quantity,
        total: 0, // Will be calculated below
      })
    );

    const transformedBids: OrderbookEntry[] = data.Bids.map(
      ([, , price, quantity]) => ({
        price,
        amount: quantity,
        total: 0, // Will be calculated below
      })
    );

    // Calculate cumulative totals
    let askTotal = 0;
    transformedAsks.forEach((ask) => {
      askTotal += ask.amount;
      ask.total = askTotal;
    });

    let bidTotal = 0;
    transformedBids.forEach((bid) => {
      bidTotal += bid.amount;
      bid.total = bidTotal;
    });

    return { asks: transformedAsks, bids: transformedBids };
  }, []);

  // Get initial snapshot
  const getSnapshot = useCallback(async () => {
    try {
      setStatus("connecting");
      setError(null);

      const response = await alphaPointAPI.getL2Snapshot(params);

      if (response.success && response.data) {
        const { asks, bids } = transformL2Data(response.data);
        setAsks(asks);
        setBids(bids);
        setStatus("connected");
        setLastUpdate(Date.now());
      } else {
        throw new Error(response.error || "Failed to get L2 snapshot");
      }
    } catch (err) {
      setStatus("disconnected");
      setError(err instanceof Error ? err.message : "Unknown error");
    }
  }, [params.OMSId, params.InstrumentId, params.Depth, transformL2Data]);

  // Subscribe to real-time updates
  const subscribe = useCallback(async () => {
    try {
      if (subscribedRef.current || subscriptionManager.isL2Subscribed(params.InstrumentId)) {
        console.log("Already subscribed to L2 data for instrument", params.InstrumentId, "skipping...");
        return;
      }

      console.log("Subscribing to L2 data for instrument:", params.InstrumentId);
      subscriptionManager.addL2Subscription(params.InstrumentId);
      
      const response = await alphaPointAPI.subscribeL2(params, (data: any) => {
        // Handle real-time L2 updates
        if (data) {
          const { asks, bids } = transformL2Data(data);
          setAsks(asks);
          setBids(bids);
          setLastUpdate(Date.now());
        }
      });

      if (response.success) {
        subscribedRef.current = true;
        setStatus("connected");
        console.log("L2 subscription successful for instrument:", params.InstrumentId);
      } else {
        subscriptionManager.removeL2Subscription(params.InstrumentId);
        throw new Error(response.error || "Subscription failed");
      }
    } catch (err) {
      subscriptionManager.removeL2Subscription(params.InstrumentId);
      setStatus("disconnected");
      setError(err instanceof Error ? err.message : "Subscription error");
    }
  }, [params.OMSId, params.InstrumentId, params.Depth, transformL2Data]);

  // Unsubscribe
  const unsubscribe = useCallback(async () => {
    if (!subscribedRef.current) return;

    try {
      console.log("Unsubscribing from L2 data for instrument:", params.InstrumentId);
      await alphaPointAPI.unsubscribeL2(params);
      subscribedRef.current = false;
      subscriptionManager.removeL2Subscription(params.InstrumentId);
    } catch (err) {
      console.error("Unsubscribe error:", err);
    }
  }, [params.OMSId, params.InstrumentId]);

  // Auto-subscribe effect
  useEffect(() => {
    if (autoSubscribe && typeof window !== "undefined") {
      getSnapshot().then(() => {
        if (autoSubscribe && !subscribedRef.current) {
          subscribe();
        }
      });
    }

    return () => {
      unsubscribe();
    };
  }, [autoSubscribe, params.OMSId, params.InstrumentId, params.Depth]);

  return {
    asks,
    bids,
    status,
    error,
    lastUpdate,
    getSnapshot,
    subscribe,
    unsubscribe,
  };
}

// Hook for trades data
export function useAlphaPointTrades(params: {
  OMSId: number;
  InstrumentId: number;
  autoSubscribe?: boolean;
}) {
  const [trades, setTrades] = useState<Trade[]>([]);
  const [status, setStatus] = useState<OrderbookStatus>("connecting");
  const [error, setError] = useState<string | null>(null);

  const subscribedRef = useRef(false);
  const { autoSubscribe = true } = params;

  // Transform AlphaPoint trade data to our Trade format
  const transformTradeData = useCallback((data: TradeData): Trade => {
    return {
      id: data.TradeId.toString(),
      price: data.Price,
      amount: data.Quantity,
      side: data.TakerSide === 0 ? "buy" : "sell", // Assuming 0 = buy, 1 = sell
      timestamp: data.Tradetime,
    };
  }, []);

  // Subscribe to real-time trades
  const subscribe = useCallback(async () => {
    try {
      if (subscribedRef.current) {
        console.log("Already subscribed to trades, skipping...");
        return;
      }

      console.log("Subscribing to trades for instrument:", params.InstrumentId);
      setStatus("connecting");
      setError(null);

      const response = await alphaPointAPI.subscribeTrades(
        params,
        (data: TradeData) => {
          const trade = transformTradeData(data);
          setTrades((prev) => [trade, ...prev].slice(0, 100)); // Keep last 100 trades
        }
      );

      if (response.success) {
        subscribedRef.current = true;
        setStatus("connected");
        console.log("Trades subscription successful");
      } else {
        throw new Error(response.error || "Subscription failed");
      }
    } catch (err) {
      setStatus("disconnected");
      setError(err instanceof Error ? err.message : "Subscription error");
    }
  }, [params.OMSId, params.InstrumentId, transformTradeData]);

  // Unsubscribe
  const unsubscribe = useCallback(async () => {
    if (!subscribedRef.current) return;

    try {
      console.log("Unsubscribing from trades for instrument:", params.InstrumentId);
      await alphaPointAPI.unsubscribeTrades(params);
      subscribedRef.current = false;
    } catch (err) {
      console.error("Unsubscribe error:", err);
    }
  }, [params.OMSId, params.InstrumentId]);

  // Auto-subscribe effect
  useEffect(() => {
    if (autoSubscribe && typeof window !== "undefined" && !subscribedRef.current) {
      subscribe();
    }

    return () => {
      unsubscribe();
    };
  }, [autoSubscribe, params.OMSId, params.InstrumentId]);

  return {
    trades,
    status,
    error,
    subscribe,
    unsubscribe,
  };
}

// Hook for ticker data
export function useAlphaPointTicker(params: {
  OMSId: number;
  InstrumentId: number;
  autoSubscribe?: boolean;
}) {
  const [ticker, setTicker] = useState<TickerData | null>(null);
  const [status, setStatus] = useState<OrderbookStatus>("connecting");
  const [error, setError] = useState<string | null>(null);
  const [lastUpdate, setLastUpdate] = useState<number>(0);

  const subscribedRef = useRef(false);
  const { autoSubscribe = true } = params;

  // Subscribe to real-time ticker updates
  const subscribe = useCallback(async () => {
    try {
      if (subscribedRef.current) {
        console.log("Already subscribed to ticker, skipping...");
        return;
      }

      console.log("Subscribing to ticker for instrument:", params.InstrumentId);
      setStatus("connecting");
      setError(null);

      const response = await alphaPointAPI.subscribeTicker(
        params,
        (data: TickerData) => {
          setTicker(data);
          setLastUpdate(Date.now());
        }
      );

      if (response.success) {
        subscribedRef.current = true;
        setStatus("connected");
        console.log("Ticker subscription successful");
      } else {
        throw new Error(response.error || "Subscription failed");
      }
    } catch (err) {
      setStatus("disconnected");
      setError(err instanceof Error ? err.message : "Subscription error");
    }
  }, [params.OMSId, params.InstrumentId]);

  // Unsubscribe
  const unsubscribe = useCallback(async () => {
    if (!subscribedRef.current) return;

    try {
      console.log("Unsubscribing from ticker for instrument:", params.InstrumentId);
      await alphaPointAPI.unsubscribeTicker(params);
      subscribedRef.current = false;
    } catch (err) {
      console.error("Unsubscribe error:", err);
    }
  }, [params.OMSId, params.InstrumentId]);

  // Auto-subscribe effect
  useEffect(() => {
    if (autoSubscribe && typeof window !== "undefined" && !subscribedRef.current) {
      subscribe();
    }

    return () => {
      unsubscribe();
    };
  }, [autoSubscribe, params.OMSId, params.InstrumentId]);

  return {
    ticker,
    status,
    error,
    lastUpdate,
    subscribe,
    unsubscribe,
  };
}

// Hook for instrument data
export function useAlphaPointInstrument(params: {
  OMSId: number;
  InstrumentId?: number;
}) {
  const [instrument, setInstrument] = useState<InstrumentData | null>(null);
  const [instruments, setInstruments] = useState<InstrumentData[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Get single instrument
  const getInstrument = useCallback(
    async (instrumentId: number) => {
      try {
        setLoading(true);
        setError(null);

        const response = await alphaPointAPI.getInstrument({
          OMSId: params.OMSId,
          InstrumentId: instrumentId,
        });

        if (response.success && response.data) {
          setInstrument(response.data);
        } else {
          throw new Error(response.error || "Failed to get instrument");
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unknown error");
      } finally {
        setLoading(false);
      }
    },
    [params.OMSId]
  );

  // Get all instruments
  const getInstruments = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await alphaPointAPI.getInstruments(params.OMSId);

      if (response.success && response.data) {
        setInstruments(response.data);
      } else {
        throw new Error(response.error || "Failed to get instruments");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  }, [params.OMSId]);

  // Auto-fetch on mount
  useEffect(() => {
    if (typeof window !== "undefined") {
      if (params.InstrumentId) {
        getInstrument(params.InstrumentId);
      } else {
        getInstruments();
      }
    }
  }, [params.InstrumentId, getInstrument, getInstruments]);

  return {
    instrument,
    instruments,
    loading,
    error,
    getInstrument,
    getInstruments,
  };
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

  console.log("asks", asks);
  console.log("bids", bids);
  console.log("status", status);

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
