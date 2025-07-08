import { useEffect, useRef, useState, useCallback } from "react";
import type { Level2DataEntry, OrderbookEntry } from "@europa/types";
import { alphaPointAPI } from "@/lib/alphapoint-api";
import { subscriptionManager } from "@/app/context/subscription";
import useIsClient from "./use-isclient";
import { parseLevel2Data } from "@/lib/instrument-utils";
import { ALPHAPOINT_CONFIG } from "@/config/alphapoint-config";

// Hook for Level 2 (Order Book) data
export default function useAPOrderbookLevel2(instrumentId: number) {
  const isClient = useIsClient();
  const { OMS_ID, DEFAULT_DEPTH } = ALPHAPOINT_CONFIG;
  const autoSubscribe = isClient;

  const [asks, setAsks] = useState<OrderbookEntry[]>([]);
  const [bids, setBids] = useState<OrderbookEntry[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdate, setLastUpdate] = useState<number>(0);
  const [isInitialized, setIsInitialized] = useState<boolean>(false);

  const subscribedRef = useRef(false);

  // Function to transform AlphaPoint L2 data to our OrderbookEntry format
  const transformL2Data = useCallback((data: Level2DataEntry[]) => {
    const asks: OrderbookEntry[] = [];
    const bids: OrderbookEntry[] = [];

    if (!Array.isArray(data)) {
      console.warn('Invalid Level2 data - expected array:', data);
      return { asks, bids };
    }

    data.forEach((entry: Level2DataEntry) => {
      const actionType = entry.ActionType; // 0 (New), 1 (Update), 2 (Delete)
      const price = entry.Price;
      const quantity = entry.Quantity;
      const side = entry.Side; // 0 = buy/bid, 1 = sell/ask

      // Only process entries with valid price
      if (price > 0) {
        const orderbookEntry: OrderbookEntry = {
          price: Number(price),
          amount: Number(quantity), // Will be 0 for delete operations
          total: 0, // Will be calculated after sorting
          side: side === 0 ? "buy" : "sell",
          timestamp: Date.now(),
        };

        // Categorize by side
        if (side === 1) {
          // Side 1 = sell/ask
          asks.push(orderbookEntry);
        } else if (side === 0) {
          // Side 0 = buy/bid
          bids.push(orderbookEntry);
        }

        // // Log action types for debugging (only in development)
        // if (process.env.NODE_ENV === 'development') {
        //   if (actionType === 2) {
        //     console.log(`🗑️ Delete Level2 entry: ${side === 0 ? 'BID' : 'ASK'} ${price}`);
        //   } else if (actionType === 0) {
        //     console.log(`➕ New Level2 entry: ${side === 0 ? 'BID' : 'ASK'} ${price} @ ${quantity}`);
        //   } else if (actionType === 1) {
        //     console.log(`🔄 Update Level2 entry: ${side === 0 ? 'BID' : 'ASK'} ${price} @ ${quantity}`);
        //   }
        // }
      }
    });

    return { asks, bids };
  }, []);

  // Optimized function to merge incoming orderbook data with existing data
  const mergeOrderbookData = useCallback((
    existingEntries: OrderbookEntry[],
    newEntries: OrderbookEntry[],
    side: "buy" | "sell",
    maxSize: number = 50
  ) => {
    // If no new entries, return existing with recalculated totals
    if (newEntries.length === 0) {
      return existingEntries.slice(0, maxSize);
    }

    // Create a map of existing entries by price for O(1) lookups
    const priceMap = new Map<number, OrderbookEntry>();

    existingEntries.forEach(entry => {
      priceMap.set(entry.price, entry);
    });

    // Apply updates
    newEntries.forEach(entry => {
      if (entry.amount > 0) {
        // Add or update the entry
        priceMap.set(entry.price, entry);
      } else {
        // Remove the entry if quantity is 0 (delete operation)
        priceMap.delete(entry.price);
      }
    });

    // Convert back to array and sort
    const result = Array.from(priceMap.values());
    result.sort((a, b) => side === "buy" ? b.price - a.price : a.price - b.price);

    // Limit the size to prevent memory issues
    const limitedResult = result.slice(0, maxSize);

    // Calculate cumulative totals efficiently
    let cumulative = 0;
    limitedResult.forEach(entry => {
      cumulative += entry.amount;
      entry.total = cumulative;
    });

    return limitedResult;
  }, []);

  // Get initial snapshot of orderbook
  const getInitialSnapshot = useCallback(async () => {
    try {
      console.log("📸 Getting initial L2 snapshot for", instrumentId);

      const response = await alphaPointAPI.getL2Snapshot({
        OMSId: OMS_ID,
        InstrumentId: instrumentId,
        Depth: DEFAULT_DEPTH,
      });

      if (response.success && response.data) {
        // Transform snapshot data to our format
        const snapshotData = Array.isArray(response.data) ? response.data : [];
        const level2Entries: Level2DataEntry[] = snapshotData.map((entry: any[]) => ({
          MDUpdateId: entry[0] || 0,
          NumberOfAccounts: entry[1] || 0,
          ActionDateTime: (entry[2] || 0) * 1000,
          ActionType: 0, // Treat snapshot entries as new
          LastTradePrice: entry[4] || 0,
          NumberOfOrders: entry[5] || 0,
          Price: entry[6] || 0,
          ProductPairCode: entry[7] || 0,
          Quantity: entry[8] || 0,
          Side: entry[9] || 0,
        }));

        const { asks: initialAsks, bids: initialBids } = transformL2Data(level2Entries);

        setAsks(mergeOrderbookData([], initialAsks, "sell", 50));
        setBids(mergeOrderbookData([], initialBids, "buy", 50));
        setIsInitialized(true);
        setLastUpdate(Date.now());

        // console.log("✅ Initial L2 snapshot loaded:", {
        //   asks: initialAsks.length,
        //   bids: initialBids.length
        // });
      }
    } catch (err) {
      console.error("❌ Failed to get initial L2 snapshot:", err);
      setError(err instanceof Error ? err.message : "Snapshot error");
    }
  }, [OMS_ID, instrumentId, DEFAULT_DEPTH, transformL2Data, mergeOrderbookData]);

  // Subscribe to real-time updates (incremental Level2UpdateEvent messages)
  const subscribe = useCallback(async () => {
    try {
      if (subscribedRef.current || subscriptionManager.isL2Subscribed(instrumentId)) {
        console.log("Already subscribed to L2 data for instrument", instrumentId, "skipping...");
        return;
      }

      console.log("📡 Subscribing to Level2 for", instrumentId);
      setError(null);

      // Get initial snapshot first
      await getInitialSnapshot();

      subscriptionManager.addL2Subscription(instrumentId);

      const response = await alphaPointAPI.subscribeL2({
        OMSId: OMS_ID,
        InstrumentId: instrumentId,
        Depth: DEFAULT_DEPTH,
      }, (wsMessage: any) => {
        // Parse the Level2 data from the WebSocket message
        const level2Data: Level2DataEntry[] | null = parseLevel2Data(wsMessage);
        if (level2Data && level2Data.length > 0) {
          const { asks: newAsks, bids: newBids } = transformL2Data(level2Data);

          // Merge new data with existing data - with size limits
          setAsks(prevAsks => mergeOrderbookData(prevAsks, newAsks, "sell", 50));
          setBids(prevBids => mergeOrderbookData(prevBids, newBids, "buy", 50));
          setLastUpdate(Date.now());

          // if (process.env.NODE_ENV === 'development') {
          //   console.log(`📊 Level2 update received for ${instrumentId}:`, {
          //     newAsks: newAsks.length,
          //     newBids: newBids.length,
          //     timestamp: new Date().toISOString()
          //   });
          // }
        }
      });

      if (response.success) {
        subscribedRef.current = true;
        console.log("✅ L2 subscription successful for instrument:", instrumentId);
      } else {
        subscriptionManager.removeL2Subscription(instrumentId);
        throw new Error(response.error || "Subscription failed");
      }
    } catch (err) {
      subscriptionManager.removeL2Subscription(instrumentId);
      setError(err instanceof Error ? err.message : "Subscription error");
      console.error("❌ L2 subscription error:", err);
    }
  }, [OMS_ID, instrumentId, DEFAULT_DEPTH, transformL2Data, mergeOrderbookData, getInitialSnapshot]);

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
    if (!instrumentId) return;

    if (autoSubscribe && typeof window !== "undefined") {
      subscribe().catch(error => {
        console.error(`❌ Error in orderbook subscription for InstrumentId: ${instrumentId}:`, error);
      });
    }

    return () => {
      unsubscribe();
    };
  }, [autoSubscribe, OMS_ID, instrumentId, DEFAULT_DEPTH, subscribe, unsubscribe]);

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