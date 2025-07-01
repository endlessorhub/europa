import { OrderbookStatus } from "@europa/types";
import { useState, useCallback, useEffect, useRef } from "react";
import { alphaPointAPI } from "@/lib/alphapoint-api";


// Hook for Level1 data (like demo app - generates Level1UpdateEvent)
export default function useAlphaPointLevel1(params: {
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