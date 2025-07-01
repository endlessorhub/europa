import { useEffect, useRef, useState, useCallback } from "react";
import type { Trade, OrderbookStatus } from "@europa/types";
import { alphaPointAPI } from "@/lib/alphapoint-api";

// Hook for trades data
export default function useAlphaPointTrades(params: {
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
