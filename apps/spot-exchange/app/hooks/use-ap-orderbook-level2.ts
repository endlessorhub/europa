import { useEffect, useRef, useState, useCallback } from "react";
import type { OrderbookEntry } from "@europa/types";
import { orderbookManager } from "@/app/context/orderbook-manager";
import useIsClient from "./use-isclient";

// Lightweight hook that uses centralized orderbook manager
export default function useAPOrderbookLevel2(instrumentId: number) {
  const isClient = useIsClient();
  const [asks, setAsks] = useState<OrderbookEntry[]>([]);
  const [bids, setBids] = useState<OrderbookEntry[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdate, setLastUpdate] = useState<number>(0);
  const [isInitialized, setIsInitialized] = useState<boolean>(false);

  const listenerRef = useRef<((state: any) => void) | null>(null);

  // Create stable listener function
  const handleStateUpdate = useCallback((state: any) => {
    setAsks(state.asks);
    setBids(state.bids);
    setError(state.error);
    setLastUpdate(state.lastUpdate);
    setIsInitialized(state.isInitialized);
  }, []);

  // Subscribe/unsubscribe effect
  useEffect(() => {
    if (!instrumentId || !isClient) return;

    // Store listener reference for cleanup
    listenerRef.current = handleStateUpdate;

    // Subscribe to orderbook manager
    orderbookManager.subscribe(instrumentId, handleStateUpdate).catch(err => {
      console.error(`❌ Error in orderbook subscription for InstrumentId: ${instrumentId}:`, err);
      setError(err instanceof Error ? err.message : "Subscription error");
    });

    return () => {
      // Cleanup subscription
      if (listenerRef.current) {
        orderbookManager.unsubscribe(instrumentId, listenerRef.current).catch(err => {
          console.error("Unsubscribe error:", err);
        });
      }
    };
  }, [instrumentId, isClient, handleStateUpdate]);

  // Manual subscribe/unsubscribe functions (for compatibility)
  const subscribe = useCallback(async () => {
    if (!instrumentId || !listenerRef.current) return;
    await orderbookManager.subscribe(instrumentId, listenerRef.current);
  }, [instrumentId]);

  const unsubscribe = useCallback(async () => {
    if (!instrumentId || !listenerRef.current) return;
    await orderbookManager.unsubscribe(instrumentId, listenerRef.current);
  }, [instrumentId]);

  return {
    asks,
    bids,
    error,
    lastUpdate,
    isInitialized,
    subscribe,
    unsubscribe,
  };
}