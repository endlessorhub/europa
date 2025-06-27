"use client";

import { useOrderbookWebsocket, useTradesWebsocket } from "@/lib/alphapoint-hooks";
import { useState, useEffect } from "react";

interface WebSocketDebugProps {
  symbol?: string;
}

export default function WebSocketDebug({ symbol = "btc-eur" }: WebSocketDebugProps) {
  // Get orderbook and trades data
  const { asks, bids, status: orderbookStatus } = useOrderbookWebsocket(symbol);
  const { trades, status: tradesStatus } = useTradesWebsocket(symbol);

  // Track data updates
  const [lastOrderbookUpdate, setLastOrderbookUpdate] = useState(0);
  const [lastTradesUpdate, setLastTradesUpdate] = useState(0);
  const [orderbookCount, setOrderbookCount] = useState(0);
  const [tradesCount, setTradesCount] = useState(0);

  // Update counters when data changes
  useEffect(() => {
    if (asks.length > 0 || bids.length > 0) {
      setLastOrderbookUpdate(Date.now());
      setOrderbookCount((prev) => prev + 1);
    }
  }, [asks, bids]);

  useEffect(() => {
    if (trades.length > 0) {
      setLastTradesUpdate(Date.now());
      setTradesCount((prev) => prev + 1);
    }
  }, [trades]);

  // Console logging for debugging
  useEffect(() => {
    console.log("🐛 Debug - Orderbook Status:", orderbookStatus, "Asks:", asks.length, "Bids:", bids.length);
  }, [orderbookStatus, asks, bids]);

  useEffect(() => {
    console.log("🐛 Debug - Trades Status:", tradesStatus, "Trades:", trades.length);
  }, [tradesStatus, trades]);

  if (process.env.NODE_ENV !== "development") {
    return null;
  }

  return (
    <div className="fixed top-20 right-4 bg-gray-900 text-white p-4 rounded-lg shadow-lg text-xs font-mono z-50 max-w-xs">
      <div className="text-yellow-400 font-bold mb-2">WebSocket Debug ({symbol})</div>
      
      {/* Orderbook Status */}
      <div className="mb-3">
        <div className="text-blue-400 font-semibold">Orderbook</div>
        <div>Status: <span className={`font-bold ${orderbookStatus === 'connected' ? 'text-green-400' : orderbookStatus === 'connecting' ? 'text-yellow-400' : 'text-red-400'}`}>{orderbookStatus}</span></div>
        <div>Asks: <span className="text-green-400">{asks.length}</span></div>
        <div>Bids: <span className="text-red-400">{bids.length}</span></div>
        <div>Updates: <span className="text-blue-400">{orderbookCount}</span></div>
        {lastOrderbookUpdate > 0 && (
          <div>Last: <span className="text-gray-400">{new Date(lastOrderbookUpdate).toLocaleTimeString()}</span></div>
        )}
      </div>

      {/* Trades Status */}
      <div className="mb-3">
        <div className="text-purple-400 font-semibold">Trades</div>
        <div>Status: <span className={`font-bold ${tradesStatus === 'connected' ? 'text-green-400' : tradesStatus === 'connecting' ? 'text-yellow-400' : 'text-red-400'}`}>{tradesStatus}</span></div>
        <div>Count: <span className="text-purple-400">{trades.length}</span></div>
        <div>Updates: <span className="text-blue-400">{tradesCount}</span></div>
        {lastTradesUpdate > 0 && (
          <div>Last: <span className="text-gray-400">{new Date(lastTradesUpdate).toLocaleTimeString()}</span></div>
        )}
      </div>

      {/* Sample Data */}
      {asks.length > 0 && (
        <div className="mb-2">
          <div className="text-green-400 text-xs">Best Ask: €{asks[0]?.price?.toFixed(2)}</div>
        </div>
      )}
      
      {bids.length > 0 && (
        <div className="mb-2">
          <div className="text-red-400 text-xs">Best Bid: €{bids[0]?.price?.toFixed(2)}</div>
        </div>
      )}

      {trades.length > 0 && (
        <div className="mb-2">
          <div className="text-purple-400 text-xs">Latest Trade: €{trades[0]?.price?.toFixed(2)} ({trades[0]?.side})</div>
        </div>
      )}
    </div>
  );
} 