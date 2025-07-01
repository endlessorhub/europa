import { useEffect, useState, useCallback } from "react";
import { OrderbookStatus } from "@europa/types";
import { alphaPointAPI } from "@/lib/alphapoint-api";

// Hook for connection status
export default function useAlphaPointConnection() {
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