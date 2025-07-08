import { OrderbookEntry, Level2DataEntry } from "@europa/types";
import { alphaPointAPI } from "@/lib/alphapoint-api";
import { parseLevel2Data } from "@/lib/instrument-utils";
import { ALPHAPOINT_CONFIG } from "@/config/alphapoint-config";

interface OrderbookState {
  asks: OrderbookEntry[];
  bids: OrderbookEntry[];
  lastUpdate: number;
  isInitialized: boolean;
  error: string | null;
}

interface SubscriptionInfo {
  count: number; // Reference count
  unsubscribe?: () => Promise<void>;
}

class OrderbookManager {
  private orderbookStates: Map<number, OrderbookState> = new Map();
  private subscriptions: Map<number, SubscriptionInfo> = new Map();
  private listeners: Map<number, Set<(state: OrderbookState) => void>> = new Map();
  private snapshotPromises: Map<number, Promise<void>> = new Map();

  // Transform AlphaPoint L2 data to our OrderbookEntry format
  private transformL2Data(data: Level2DataEntry[]): { asks: OrderbookEntry[]; bids: OrderbookEntry[] } {
    const asks: OrderbookEntry[] = [];
    const bids: OrderbookEntry[] = [];

    if (!Array.isArray(data)) {
      console.warn('Invalid Level2 data - expected array:', data);
      return { asks, bids };
    }

    data.forEach((entry: Level2DataEntry) => {
      const price = entry.Price;
      const quantity = entry.Quantity;
      const side = entry.Side; // 0 = buy/bid, 1 = sell/ask

      if (price > 0) {
        const orderbookEntry: OrderbookEntry = {
          price: Number(price),
          amount: Number(quantity),
          total: 0,
          side: side === 0 ? "buy" : "sell",
          timestamp: Date.now(),
        };

        if (side === 1) {
          asks.push(orderbookEntry);
        } else if (side === 0) {
          bids.push(orderbookEntry);
        }
      }
    });

    return { asks, bids };
  }

  // Merge incoming orderbook data with existing data
  private mergeOrderbookData(
    existingEntries: OrderbookEntry[],
    newEntries: OrderbookEntry[],
    side: "buy" | "sell",
    maxSize: number = 50
  ): OrderbookEntry[] {
    if (newEntries.length === 0) {
      return existingEntries.slice(0, maxSize);
    }

    const priceMap = new Map<number, OrderbookEntry>();
    
    existingEntries.forEach(entry => {
      priceMap.set(entry.price, entry);
    });

    newEntries.forEach(entry => {
      if (entry.amount > 0) {
        priceMap.set(entry.price, entry);
      } else {
        priceMap.delete(entry.price);
      }
    });

    const result = Array.from(priceMap.values());
    result.sort((a, b) => side === "buy" ? b.price - a.price : a.price - b.price);

    const limitedResult = result.slice(0, maxSize);
    let cumulative = 0;
    limitedResult.forEach(entry => {
      cumulative += entry.amount;
      entry.total = cumulative;
    });

    return limitedResult;
  }

  // Get or create orderbook state
  private getOrCreateState(instrumentId: number): OrderbookState {
    if (!this.orderbookStates.has(instrumentId)) {
      this.orderbookStates.set(instrumentId, {
        asks: [],
        bids: [],
        lastUpdate: 0,
        isInitialized: false,
        error: null,
      });
    }
    return this.orderbookStates.get(instrumentId)!;
  }

  // Update state and notify listeners
  private updateState(instrumentId: number, updates: Partial<OrderbookState>) {
    const state = this.getOrCreateState(instrumentId);
    Object.assign(state, updates);
    
    const listeners = this.listeners.get(instrumentId);
    if (listeners) {
      listeners.forEach(listener => listener(state));
    }
  }

  // Get initial snapshot (with deduplication)
  private async getInitialSnapshot(instrumentId: number): Promise<void> {
    // Check if snapshot is already being fetched
    if (this.snapshotPromises.has(instrumentId)) {
      return this.snapshotPromises.get(instrumentId);
    }

    const { OMS_ID, DEFAULT_DEPTH } = ALPHAPOINT_CONFIG;
    
    const snapshotPromise = (async () => {
      try {
        console.log("📸 Getting initial L2 snapshot for", instrumentId);
        
        const response = await alphaPointAPI.getL2Snapshot({
          OMSId: OMS_ID,
          InstrumentId: instrumentId,
          Depth: DEFAULT_DEPTH,
        });

        if (response.success && response.data) {
          const snapshotData = Array.isArray(response.data) ? response.data : [];
          const level2Entries: Level2DataEntry[] = snapshotData.map((entry: any[]) => ({
            MDUpdateId: entry[0] || 0,
            NumberOfAccounts: entry[1] || 0,
            ActionDateTime: (entry[2] || 0) * 1000,
            ActionType: 0,
            LastTradePrice: entry[4] || 0,
            NumberOfOrders: entry[5] || 0,
            Price: entry[6] || 0,
            ProductPairCode: entry[7] || 0,
            Quantity: entry[8] || 0,
            Side: entry[9] || 0,
          }));

          const { asks: initialAsks, bids: initialBids } = this.transformL2Data(level2Entries);
          
          this.updateState(instrumentId, {
            asks: this.mergeOrderbookData([], initialAsks, "sell", 50),
            bids: this.mergeOrderbookData([], initialBids, "buy", 50),
            isInitialized: true,
            lastUpdate: Date.now(),
            error: null,
          });
        }
      } catch (err) {
        console.error("❌ Failed to get initial L2 snapshot:", err);
        this.updateState(instrumentId, {
          error: err instanceof Error ? err.message : "Snapshot error"
        });
      } finally {
        // Remove the promise after completion
        this.snapshotPromises.delete(instrumentId);
      }
    })();

    this.snapshotPromises.set(instrumentId, snapshotPromise);
    return snapshotPromise;
  }

  // Subscribe to orderbook updates
  async subscribe(instrumentId: number, listener: (state: OrderbookState) => void): Promise<void> {
    // Add listener
    if (!this.listeners.has(instrumentId)) {
      this.listeners.set(instrumentId, new Set());
    }
    this.listeners.get(instrumentId)!.add(listener);

    // Get current state
    const currentState = this.getOrCreateState(instrumentId);
    listener(currentState); // Immediate callback with current state

    // Check if already subscribed
    const subscription = this.subscriptions.get(instrumentId);
    if (subscription) {
      subscription.count++;
      return; // Already subscribed, just increment reference count
    }

    const { OMS_ID, DEFAULT_DEPTH } = ALPHAPOINT_CONFIG;

    try {
      console.log("📡 Creating new Level2 subscription for", instrumentId);

      // Get initial snapshot if not initialized
      if (!currentState.isInitialized) {
        await this.getInitialSnapshot(instrumentId);
      }

      // Create WebSocket subscription
      const response = await alphaPointAPI.subscribeL2({
        OMSId: OMS_ID,
        InstrumentId: instrumentId,
        Depth: DEFAULT_DEPTH,
      }, (wsMessage: any) => {
        const level2Data: Level2DataEntry[] | null = parseLevel2Data(wsMessage);
        if (level2Data && level2Data.length > 0) {
          const { asks: newAsks, bids: newBids } = this.transformL2Data(level2Data);
          const state = this.getOrCreateState(instrumentId);

          this.updateState(instrumentId, {
            asks: this.mergeOrderbookData(state.asks, newAsks, "sell", 50),
            bids: this.mergeOrderbookData(state.bids, newBids, "buy", 50),
            lastUpdate: Date.now(),
          });
        }
      });

      if (response.success) {
        // Store subscription info
        this.subscriptions.set(instrumentId, {
          count: 1,
          unsubscribe: async () => {
            await alphaPointAPI.unsubscribeL2({
              OMSId: OMS_ID,
              InstrumentId: instrumentId,
            });
          }
        });
        console.log("✅ Level2 subscription created for", instrumentId);
      } else {
        throw new Error(response.error || "Subscription failed");
      }
    } catch (err) {
      console.error("❌ Level2 subscription error:", err);
      this.updateState(instrumentId, {
        error: err instanceof Error ? err.message : "Subscription error"
      });
    }
  }

  // Unsubscribe from orderbook updates
  async unsubscribe(instrumentId: number, listener: (state: OrderbookState) => void): Promise<void> {
    // Remove listener
    const listeners = this.listeners.get(instrumentId);
    if (listeners) {
      listeners.delete(listener);
      
      // If no more listeners, clean up
      if (listeners.size === 0) {
        this.listeners.delete(instrumentId);
      }
    }

    // Handle subscription reference counting
    const subscription = this.subscriptions.get(instrumentId);
    if (subscription) {
      subscription.count--;
      
      if (subscription.count <= 0) {
        // No more references, actually unsubscribe
        console.log("🔌 Unsubscribing from Level2 for", instrumentId);
        if (subscription.unsubscribe) {
          await subscription.unsubscribe();
        }
        this.subscriptions.delete(instrumentId);
        
        // Clean up state if no listeners
        if (!this.listeners.has(instrumentId)) {
          this.orderbookStates.delete(instrumentId);
        }
      }
    }
  }

  // Get current state without subscribing
  getState(instrumentId: number): OrderbookState {
    return this.getOrCreateState(instrumentId);
  }
}

// Export singleton instance
export const orderbookManager = new OrderbookManager(); 