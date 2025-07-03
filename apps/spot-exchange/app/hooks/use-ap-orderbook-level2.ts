import { useEffect, useRef, useState, useCallback } from "react";
import type { OrderbookEntry, OrderbookStatus } from "@europa/types";
import { alphaPointAPI } from "@/lib/alphapoint-api";
import { subscriptionManager } from "@/app/context/subscription";
import useIsClient from "./use-isclient";
import { ALPHAPOINT_CONFIG } from "@/config/alphapoint-config";

// Hook for Level 2 (Order Book) data
export default function useAPOrderbookLevel2(instrumentId: number) {
  const isClient = useIsClient();
  const { OMS_ID, DEFAULT_DEPTH } = ALPHAPOINT_CONFIG;
  const autoSubscribe = isClient;

  const [asks, setAsks] = useState<OrderbookEntry[]>([]);
  const [bids, setBids] = useState<OrderbookEntry[]>([]);
  const [status, setStatus] = useState<OrderbookStatus>("connecting");
  const [error, setError] = useState<string | null>(null);
  const [lastUpdate, setLastUpdate] = useState<number>(0);

  const subscribedRef = useRef(false);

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
            total: Number(price) * Number(quantity),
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

      return { asks, bids };
    }

    return { asks: [], bids: [] };
  }, []);

  // Get initial snapshot
  const getSnapshot = useCallback(async () => {
    try {
      setStatus("connecting");
      setError(null);

      const response = await alphaPointAPI.getL2Snapshot({
        OMSId: OMS_ID,
        InstrumentId: instrumentId,
        Depth: DEFAULT_DEPTH,
      });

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
  }, [OMS_ID, instrumentId, DEFAULT_DEPTH, transformL2Data]);

  // Subscribe to real-time updates
  const subscribe = useCallback(async () => {
    try {
      if (subscribedRef.current || subscriptionManager.isL2Subscribed(instrumentId)) {
        console.log("Already subscribed to L2 data for instrument", instrumentId, "skipping...");
        return;
      }

      subscriptionManager.addL2Subscription(instrumentId);

      const response = await alphaPointAPI.subscribeL2({
        OMSId: OMS_ID,
        InstrumentId: instrumentId,
        Depth: DEFAULT_DEPTH,
      }, (data: any) => {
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
        console.log("L2 subscription successful for instrument:", instrumentId);
      } else {
        subscriptionManager.removeL2Subscription(instrumentId);
        throw new Error(response.error || "Subscription failed");
      }
    } catch (err) {
      subscriptionManager.removeL2Subscription(instrumentId);
      setStatus("disconnected");
      setError(err instanceof Error ? err.message : "Subscription error");
    }
  }, [OMS_ID, instrumentId, DEFAULT_DEPTH, transformL2Data]);

  // Unsubscribe
  const unsubscribe = useCallback(async () => {
    if (!subscribedRef.current) return;

    try {
      await alphaPointAPI.unsubscribeL2({
        OMSId: OMS_ID,
        InstrumentId: instrumentId,
      });
      subscribedRef.current = false;
      subscriptionManager.removeL2Subscription(instrumentId);
    } catch (err) {
      console.error("Unsubscribe error:", err);
    }
  }, [OMS_ID, instrumentId]);

  // Auto-subscribe effect
  useEffect(() => {
    if (autoSubscribe && typeof window !== "undefined") {
      getSnapshot().then(() => {
        if (autoSubscribe && !subscribedRef.current) {
          subscribe();
        }
      }).catch(error => {
        console.error(`❌ Error in orderbook subscription for InstrumentId: ${instrumentId}:`, error);
      });
    }

    return () => {
      unsubscribe();
    };
  }, [autoSubscribe, OMS_ID, instrumentId, DEFAULT_DEPTH]);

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