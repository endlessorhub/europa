import { useState, useEffect, useCallback, useRef } from "react";
import { alphaPointAPI } from "@/lib/alphapoint-api";
import { ALPHAPOINT_CONFIG } from "@/config/alphapoint-config";

export interface ConnectionStatus {
  connected: boolean;
  latency?: number;
  status: "connecting" | "connected" | "disconnected" | "retrying" | "failed";
  retryAttempt?: number;
  retryDelay?: number;
  error?: string | null;
}

export default function useAPWebsocketConnectionStatus() {
  const [status, setStatus] = useState<ConnectionStatus>({
    connected: false,
    status: "disconnected",
    error: null,
  });
  const latencyIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const measureLatency = useCallback(async () => {
    if (!alphaPointAPI.getConnectionStatus()) return;

    try {
      const startTime = Date.now();
      // Use a simple API call to measure latency
      await alphaPointAPI.getInstruments(ALPHAPOINT_CONFIG.OMS_ID);
      const endTime = Date.now();
      const latency = endTime - startTime;

      setStatus((prev) => ({ ...prev, latency }));
    } catch (error) {
      // If latency measurement fails, connection might be unstable
      setStatus((prev) => ({ ...prev, latency: undefined }));
    }
  }, []);

  const startLatencyMeasurement = useCallback(() => {
    // Measure latency immediately
    measureLatency();

    // Then measure every 5 seconds
    latencyIntervalRef.current = setInterval(measureLatency, 5000);
  }, [measureLatency]);

  const stopLatencyMeasurement = useCallback(() => {
    if (latencyIntervalRef.current) {
      clearInterval(latencyIntervalRef.current);
      latencyIntervalRef.current = null;
    }
  }, []);

  const connect = useCallback(async () => {
    try {
      setStatus((prev) => ({ ...prev, status: "connecting", error: null }));
      await alphaPointAPI.connect();
      // Success will be handled by event
    } catch (err) {
      setStatus((prev) => ({
        ...prev,
        status: "disconnected",
        error: err instanceof Error ? err.message : "Connection failed",
      }));
    }
  }, []);

  const disconnect = useCallback(() => {
    alphaPointAPI.disconnect();
    // Disconnection will be handled by event
  }, []);

  useEffect(() => {
    // Initial status check
    setStatus((prev) => ({
      ...prev,
      connected: alphaPointAPI.getConnectionStatus(),
      status: alphaPointAPI.getConnectionStatus() ? "connected" : "disconnected",
    }));

    // Event handlers
    const handleConnecting = () => {
      setStatus((prev) => ({ ...prev, connected: false, status: "connecting" }));
      stopLatencyMeasurement();
    };
    const handleConnected = () => {
      setStatus((prev) => ({ ...prev, connected: true, status: "connected", error: null }));
      startLatencyMeasurement();
    };
    const handleDisconnected = () => {
      setStatus((prev) => ({ ...prev, connected: false, status: "disconnected", latency: undefined }));
      stopLatencyMeasurement();
    };
    const handleRetrying = (data: { attempt: number; delay: number }) => {
      setStatus((prev) => ({
        ...prev,
        connected: false,
        status: "retrying",
        retryAttempt: data.attempt,
        retryDelay: data.delay,
      }));
      stopLatencyMeasurement();
    };
    const handleFailed = (error: any) => {
      setStatus((prev) => ({ ...prev, connected: false, status: "failed", error: error?.message || null, latency: undefined }));
      stopLatencyMeasurement();
    };

    alphaPointAPI.on("connecting", handleConnecting);
    alphaPointAPI.on("connected", handleConnected);
    alphaPointAPI.on("disconnected", handleDisconnected);
    alphaPointAPI.on("retrying", handleRetrying);
    alphaPointAPI.on("failed", handleFailed);

    // Auto-connect on mount (client only)
    if (typeof window !== "undefined") {
      connect();
    }

    return () => {
      alphaPointAPI.off("connecting", handleConnecting);
      alphaPointAPI.off("connected", handleConnected);
      alphaPointAPI.off("disconnected", handleDisconnected);
      alphaPointAPI.off("retrying", handleRetrying);
      alphaPointAPI.off("failed", handleFailed);
      stopLatencyMeasurement();
      disconnect();
    };
  }, [connect, disconnect, startLatencyMeasurement, stopLatencyMeasurement]);

  return {
    ...status,
    connect,
    disconnect,
    isConnected: status.connected,
  };
}