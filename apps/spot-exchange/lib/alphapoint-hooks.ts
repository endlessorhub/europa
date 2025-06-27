"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import type { OrderbookEntry, Trade, OrderbookStatus, Asset } from "@europa/types";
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
  const transformL2Data = useCallback((data: any) => {
    console.log("🔄 Transforming L2 data:", data);
    
    if (!data || !data.Asks || !data.Bids) {
      console.warn("⚠️ Invalid L2 data structure:", data);
      return { asks: [], bids: [] };
    }

    // AlphaPoint L2 format: [MDUpdateId, AccountId, Price, Quantity]
    // But let's be flexible and handle different array lengths
    const transformedAsks: OrderbookEntry[] = data.Asks.map((entry: number[]) => {
      // Handle different possible array formats
      let price: number, quantity: number;
      
      if (entry.length >= 4) {
        // Format: [MDUpdateId, AccountId, Price, Quantity]
        price = entry[2] ?? 0;
        quantity = entry[3] ?? 0;
      } else if (entry.length >= 2) {
        // Format: [Price, Quantity]
        price = entry[0] ?? 0;
        quantity = entry[1] ?? 0;
      } else {
        console.warn("⚠️ Unknown ask entry format:", entry);
        return { price: 0, amount: 0, total: 0 };
      }

      return {
        price: Number(price),
        amount: Number(quantity),
        total: 0, // Will be calculated below
      };
    }).filter((entry: OrderbookEntry) => entry.price > 0 && entry.amount > 0);

    const transformedBids: OrderbookEntry[] = data.Bids.map((entry: number[]) => {
      // Handle different possible array formats
      let price: number, quantity: number;
      
      if (entry.length >= 4) {
        // Format: [MDUpdateId, AccountId, Price, Quantity]
        price = entry[2] ?? 0;
        quantity = entry[3] ?? 0;
      } else if (entry.length >= 2) {
        // Format: [Price, Quantity]
        price = entry[0] ?? 0;
        quantity = entry[1] ?? 0;
      } else {
        console.warn("⚠️ Unknown bid entry format:", entry);
        return { price: 0, amount: 0, total: 0 };
      }

      return {
        price: Number(price),
        amount: Number(quantity),
        total: 0, // Will be calculated below
      };
    }).filter((entry: OrderbookEntry) => entry.price > 0 && entry.amount > 0);

    // Sort asks (lowest price first) and bids (highest price first)
    transformedAsks.sort((a, b) => a.price - b.price);
    transformedBids.sort((a, b) => b.price - a.price);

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

    console.log(`✅ L2 transformation complete - Asks: ${transformedAsks.length}, Bids: ${transformedBids.length}`);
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
      console.log(`🔄 Orderbook hook effect - InstrumentId: ${params.InstrumentId}, autoSubscribe: ${autoSubscribe}`);
      
      // First, let's get available instruments to verify our InstrumentId is correct
      alphaPointAPI.getInstruments(params.OMSId).then(response => {
        if (response.success && response.data) {
          console.log(`📋 Available instruments:`, response.data);
          const targetInstrument = response.data.find(inst => inst.InstrumentId === params.InstrumentId);
          if (targetInstrument) {
            console.log(`✅ Found target instrument:`, targetInstrument);
          } else {
            console.warn(`⚠️ InstrumentId ${params.InstrumentId} not found in available instruments`);
          }
        }
      });
      
      getSnapshot().then(() => {
        if (autoSubscribe && !subscribedRef.current) {
          console.log(`🔄 About to subscribe to orderbook for InstrumentId: ${params.InstrumentId}`);
          subscribe();
        }
      }).catch(error => {
        console.error(`❌ Error in orderbook subscription for InstrumentId: ${params.InstrumentId}:`, error);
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
  const transformTradeData = useCallback((data: any): Trade => {
    console.log("🔄 Transforming trade data:", data);
    
    // Handle different possible trade data formats
    const tradeId = data.TradeId || data.id || Math.random().toString();
    const price = Number(data.Price || data.price || 0);
    const amount = Number(data.Quantity || data.quantity || data.amount || 0);
    const timestamp = data.Tradetime || data.timestamp || Date.now();
    
    // Determine side - AlphaPoint uses TakerSide where 0 = buy, 1 = sell
    let side: "buy" | "sell" = "buy";
    if (data.TakerSide !== undefined) {
      side = data.TakerSide === 0 ? "buy" : "sell";
    } else if (data.Side !== undefined) {
      side = data.Side === 0 ? "buy" : "sell";
    } else if (data.side) {
      side = data.side;
    }
    
    return {
      id: tradeId.toString(),
      price,
      amount,
      side,
      timestamp,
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
      console.log(`🔄 Trades hook effect - InstrumentId: ${params.InstrumentId}, autoSubscribe: ${autoSubscribe}`);
      subscribe().catch(error => {
        console.error(`❌ Error in trades subscription for InstrumentId: ${params.InstrumentId}:`, error);
      });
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

// Hook for Level1 data (like demo app - generates Level1UpdateEvent)
export function useAlphaPointLevel1(params: {
  OMSId: number;
  InstrumentId: number;
  autoSubscribe?: boolean;
}) {
  const [level1Data, setLevel1Data] = useState<any | null>(null);
  const [status, setStatus] = useState<OrderbookStatus>("connecting");
  const [error, setError] = useState<string | null>(null);
  const [lastUpdate, setLastUpdate] = useState<number>(0);

  const subscribedRef = useRef(false);
  const { autoSubscribe = true } = params;

  // Subscribe to real-time Level1 updates (like demo app)
  const subscribe = useCallback(async () => {
    try {
      if (subscribedRef.current) {
        console.log("Already subscribed to Level1, skipping...");
        return;
      }

      console.log("Subscribing to Level1 for instrument:", params.InstrumentId);
      setStatus("connecting");
      setError(null);

      const response = await alphaPointAPI.subscribeLevel1(
        params,
        (data: any) => {
          console.log("Level1UpdateEvent received:", data);
          setLevel1Data(data);
          setLastUpdate(Date.now());
        }
      );

      if (response.success) {
        subscribedRef.current = true;
        setStatus("connected");
        console.log("Level1 subscription successful");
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
      console.log("Unsubscribing from Level1 for instrument:", params.InstrumentId);
      await alphaPointAPI.unsubscribeLevel1(params);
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
    level1Data,
    status,
    error,
    lastUpdate,
    subscribe,
    unsubscribe,
  };
}

// Hook for ticker data (uses SubscribeLevel1 like demo app)
export function useAlphaPointTicker(params: {
  OMSId: number;
  InstrumentId: number;
  autoSubscribe?: boolean;
}) {
  const [ticker, setTicker] = useState<any | null>(null);
  const [status, setStatus] = useState<OrderbookStatus>("connecting");
  const [error, setError] = useState<string | null>(null);
  const [lastUpdate, setLastUpdate] = useState<number>(0);

  const subscribedRef = useRef(false);
  const { autoSubscribe = true } = params;

  // Subscribe to real-time Level1 updates (like demo app)
  const subscribe = useCallback(async () => {
    try {
      if (subscribedRef.current) {
        console.log("Already subscribed to Level1, skipping...");
        return;
      }

      console.log("Subscribing to Level1 for instrument:", params.InstrumentId);
      setStatus("connecting");
      setError(null);

      const response = await alphaPointAPI.subscribeLevel1(
        params,
        (data: any) => {
          console.log("Level1UpdateEvent received:", data);
          setTicker(data);
          setLastUpdate(Date.now());
        }
      );

      if (response.success) {
        subscribedRef.current = true;
        setStatus("connected");
        console.log("Level1 subscription successful");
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
      console.log("Unsubscribing from Level1 for instrument:", params.InstrumentId);
      await alphaPointAPI.unsubscribeLevel1(params);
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

// Hook to provide real instrument data for Asset Selector
export function useAlphaPointInstruments() {
  const [assets, setAssets] = useState<Asset[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Get ticker data for all available instruments
  const btcTicker = useAlphaPointTicker({
    OMSId: ALPHAPOINT_CONFIG.OMS_ID,
    InstrumentId: ALPHAPOINT_INSTRUMENTS["btc-eur"],
    autoSubscribe: true,
  })

  const ethTicker = useAlphaPointTicker({
    OMSId: ALPHAPOINT_CONFIG.OMS_ID,
    InstrumentId: ALPHAPOINT_INSTRUMENTS["eth-eur"],
    autoSubscribe: true,
  })

  const solTicker = useAlphaPointTicker({
    OMSId: ALPHAPOINT_CONFIG.OMS_ID,
    InstrumentId: ALPHAPOINT_INSTRUMENTS["sol-eur"],
    autoSubscribe: true,
  })

  const adaTicker = useAlphaPointTicker({
    OMSId: ALPHAPOINT_CONFIG.OMS_ID,
    InstrumentId: ALPHAPOINT_INSTRUMENTS["ada-eur"],
    autoSubscribe: true,
  })

  const dotTicker = useAlphaPointTicker({
    OMSId: ALPHAPOINT_CONFIG.OMS_ID,
    InstrumentId: ALPHAPOINT_INSTRUMENTS["dot-eur"],
    autoSubscribe: true,
  })

  // Transform ticker data to Asset format
  useEffect(() => {
    const tickers = [
      { id: "btc-eur", name: "Bitcoin", baseAsset: "BTC", quoteAsset: "EUR", ticker: btcTicker },
      { id: "eth-eur", name: "Ethereum", baseAsset: "ETH", quoteAsset: "EUR", ticker: ethTicker },
      { id: "sol-eur", name: "Solana", baseAsset: "SOL", quoteAsset: "EUR", ticker: solTicker },
      { id: "ada-eur", name: "Cardano", baseAsset: "ADA", quoteAsset: "EUR", ticker: adaTicker },
      { id: "dot-eur", name: "Polkadot", baseAsset: "DOT", quoteAsset: "EUR", ticker: dotTicker },
    ]

    const transformedAssets: Asset[] = tickers.map(({ id, name, baseAsset, quoteAsset, ticker }) => {
      const tickerData = ticker.ticker
      
      return {
        id,
        baseAsset,
        quoteAsset,
        name,
        price: tickerData?.LastTradedPx || 0,
        priceChangePercent: tickerData?.CurrentDayPxChangePercent || 0,
        priceChange24h: tickerData?.CurrentDayPxChange || 0,
        volume: tickerData?.CurrentDayVolume || 0,
        turnover24h: (tickerData?.Rolling24HrVolume || 0) * (tickerData?.LastTradedPx || 0),
        high24h: tickerData?.SessionHigh || 0,
        low24h: tickerData?.SessionLow || 0,
        logo: `/crypto-logos/${baseAsset.toLowerCase()}.png`,
      }
    })

    setAssets(transformedAssets)

    // Check if any ticker is still loading
    const isLoading = tickers.some(({ ticker }) => ticker.status === "connecting")
    setLoading(isLoading)

    // Check for errors
    const hasError = tickers.some(({ ticker }) => ticker.error !== null)
    if (hasError) {
      const errorMessages = tickers
        .filter(({ ticker }) => ticker.error)
        .map(({ id, ticker }) => `${id}: ${ticker.error}`)
      setError(errorMessages.join(', '))
    } else {
      setError(null)
    }
  }, [
    btcTicker.ticker, btcTicker.status, btcTicker.error,
    ethTicker.ticker, ethTicker.status, ethTicker.error,
    solTicker.ticker, solTicker.status, solTicker.error,
    adaTicker.ticker, adaTicker.status, adaTicker.error,
    dotTicker.ticker, dotTicker.status, dotTicker.error,
  ])

  return {
    instruments: assets,
    loading,
    error,
  }
}
