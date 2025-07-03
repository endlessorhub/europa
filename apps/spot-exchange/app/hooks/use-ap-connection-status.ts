import { useState, useEffect, useCallback } from "react";
import { alphaPointAPI } from "@/lib/alphapoint-api";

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
		};
		const handleConnected = () => {
			setStatus((prev) => ({ ...prev, connected: true, status: "connected", error: null }));
		};
		const handleDisconnected = () => {
			setStatus((prev) => ({ ...prev, connected: false, status: "disconnected" }));
		};
		const handleRetrying = (data: { attempt: number; delay: number }) => {
			setStatus((prev) => ({
				...prev,
				connected: false,
				status: "retrying",
				retryAttempt: data.attempt,
				retryDelay: data.delay,
			}));
		};
		const handleFailed = (error: any) => {
			setStatus((prev) => ({ ...prev, connected: false, status: "failed", error: error?.message || null }));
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
			disconnect();
		};
	}, [connect, disconnect]);

	return {
		...status,
		connect,
		disconnect,
		isConnected: status.connected,
	};
}