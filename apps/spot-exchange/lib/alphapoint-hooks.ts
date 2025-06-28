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
    // Handle the case where data is a flat array of objects with numeric properties
    if (Array.isArray(data)) {
      const asks: OrderbookEntry[] = [];
      const bids: OrderbookEntry[] = [];

      data.forEach((entry: any) => {
        // Extract data from the flat structure according to AlphaPoint API documentation
        const price = entry[6] || 0;
        const quantity = entry[8] || 0;
        const side = entry[9] || 0; // 0 = buy/bid, 1 = sell/ask

        // Only process entries with valid price and quantity
        if (price > 0 && quantity > 0) {
          const orderbookEntry: OrderbookEntry = {
            price: Number(price),
            amount: Number(quantity),
            total: 0,
            side: side === 0 ? "buy" : "sell",
            timestamp: Date.now(),
          };

          // Categorize by side according to AlphaPoint documentation
          if (side === 1) {
            // Side 1 = sell/ask
            asks.push(orderbookEntry);
          } else if (side === 0) {
            // Side 0 = buy/bid
            bids.push(orderbookEntry);
          }
        }
      });

      // Sort asks (lowest price first) and bids (highest price first)
      asks.sort((a, b) => a.price - b.price);
      bids.sort((a, b) => b.price - a.price);

      // Calculate cumulative totals
      let askTotal = 0;
      asks.forEach((ask) => {
        askTotal += ask.amount;
        ask.total = askTotal;
      });

      let bidTotal = 0;
      bids.forEach((bid) => {
        bidTotal += bid.amount;
        bid.total = bidTotal;
      });

      return { asks, bids };
    }

    return { asks: [], bids: [] };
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

      // First, let's get available instruments to verify our InstrumentId is correct
      alphaPointAPI.getInstruments(params.OMSId).then(response => {
        if (response.success && response.data) {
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
  const transformTradeData = useCallback((data: any): Trade[] => {
    // Handle AlphaPoint SubscribeTrades format where data is an object with numeric properties
    // 0: TradeId, 1: InstrumentId, 2: Quantity, 3: Price, 4: Order1, 5: Order2, 
    // 6: Tradetime, 7: Direction, 8: TakerSide, 9: BlockTrade, 10: order1ClientId or order2ClientId
    if (!Array.isArray(data)) return [];

    const trades: Trade[] = data.map((trade) => {
      return {
        id: trade[0],
        price: trade[3],
        amount: trade[2],
        side: trade[8] === 0 ? "buy" : "sell",
        timestamp: trade[6],
      } as Trade;
    });

    return trades;
  }, []);

  // Subscribe to real-time trades
  const subscribe = useCallback(async () => {
    try {
      if (subscribedRef.current) {
        console.log("Already subscribed to trades, skipping...");
        return;
      }

      setStatus("connecting");
      setError(null);

      const response = await alphaPointAPI.subscribeTrades(
        {
          OMSId: params.OMSId,
          InstrumentId: params.InstrumentId,
          IncludeLastCount: 50, // Get last 50 trades
        },
        (data: any) => {
          const trades: Trade[] = transformTradeData(data);
          setTrades(trades); // Keep last 100 trades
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
      await alphaPointAPI.unsubscribeTrades(params);
      subscribedRef.current = false;
    } catch (err) {
      console.error("Unsubscribe error:", err);
    }
  }, [params.OMSId, params.InstrumentId]);

  // Auto-subscribe effect
  useEffect(() => {
    if (autoSubscribe && typeof window !== "undefined" && !subscribedRef.current) {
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
        return;
      }

      setStatus("connecting");
      setError(null);

      const response = await alphaPointAPI.subscribeLevel1(
        params,
        (data: any) => {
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
        return;
      }

      setStatus("connecting");
      setError(null);

      const response = await alphaPointAPI.subscribeLevel1(
        params,
        (data: any) => {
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
