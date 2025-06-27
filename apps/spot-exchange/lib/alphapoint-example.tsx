"use client"

import React from "react"
import {
  useAlphaPointConnection,
  useAlphaPointOrderbook,
  useAlphaPointTrades,
  useAlphaPointTicker,
  useAlphaPointInstrument
} from "./alphapoint-hooks"

export function AlphaPointExample() {
  // Connection status
  const { status: connectionStatus, error: connectionError, connect, disconnect } = useAlphaPointConnection()

  // Orderbook data for BTC/EUR (InstrumentId: 2)
  const {
    asks,
    bids,
    status: orderbookStatus,
    error: orderbookError,
    lastUpdate: orderbookLastUpdate,
    getSnapshot
  } = useAlphaPointOrderbook({
    OMSId: 1,
    InstrumentId: 2,
    Depth: 10,
    autoSubscribe: true
  })

  // Trades data for BTC/EUR
  const {
    trades,
    status: tradesStatus,
    error: tradesError
  } = useAlphaPointTrades({
    OMSId: 1,
    InstrumentId: 2,
    autoSubscribe: true
  })

  // Ticker data for BTC/EUR
  const {
    ticker,
    status: tickerStatus,
    error: tickerError,
    lastUpdate: tickerLastUpdate
  } = useAlphaPointTicker({
    OMSId: 1,
    InstrumentId: 2,
    autoSubscribe: true
  })

  // Instrument data
  const {
    instrument,
    instruments,
    loading: instrumentLoading,
    error: instrumentError,
    getInstruments
  } = useAlphaPointInstrument({
    OMSId: 1,
    InstrumentId: 2
  })

  return (
    <div className="p-6 space-y-8 max-w-6xl mx-auto">
      <h1 className="text-3xl font-bold">AlphaPoint API Integration Example</h1>
      
      {/* Connection Status */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-semibold mb-4">Connection Status</h2>
        <div className="flex items-center gap-4">
          <div className={`w-3 h-3 rounded-full ${
            connectionStatus === "connected" ? "bg-green-500" : 
            connectionStatus === "connecting" ? "bg-yellow-500" : "bg-red-500"
          }`} />
          <span className="font-medium">{connectionStatus}</span>
          {connectionError && <span className="text-red-500 text-sm">Error: {connectionError}</span>}
        </div>
        <div className="mt-4 space-x-2">
          <button 
            onClick={connect}
            className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
          >
            Connect
          </button>
          <button 
            onClick={disconnect}
            className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600"
          >
            Disconnect
          </button>
        </div>
      </div>

      {/* Instrument Information */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-semibold mb-4">Instrument Information</h2>
        {instrumentLoading ? (
          <div>Loading instrument data...</div>
        ) : instrumentError ? (
          <div className="text-red-500">Error: {instrumentError}</div>
        ) : instrument ? (
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div><strong>Symbol:</strong> {instrument.Symbol}</div>
            <div><strong>Instrument ID:</strong> {instrument.InstrumentId}</div>
            <div><strong>Product 1:</strong> {instrument.Product1Symbol}</div>
            <div><strong>Product 2:</strong> {instrument.Product2Symbol}</div>
            <div><strong>Price Increment:</strong> {instrument.PriceIncrement}</div>
            <div><strong>Quantity Increment:</strong> {instrument.QuantityIncrement}</div>
            <div><strong>Min Quantity:</strong> {instrument.MinimumQuantity}</div>
            <div><strong>Min Price:</strong> {instrument.MinimumPrice}</div>
          </div>
        ) : null}
        <button 
          onClick={getInstruments}
          className="mt-4 px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600"
        >
          Refresh All Instruments ({instruments.length} loaded)
        </button>
      </div>

      {/* Ticker */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-semibold mb-4">
          Ticker Data 
          <span className={`ml-2 w-2 h-2 rounded-full inline-block ${
            tickerStatus === "connected" ? "bg-green-500" : 
            tickerStatus === "connecting" ? "bg-yellow-500" : "bg-red-500"
          }`} />
        </h2>
        {tickerError && <div className="text-red-500 mb-2">Error: {tickerError}</div>}
        {ticker ? (
          <div className="grid grid-cols-3 gap-4 text-sm">
            <div><strong>Best Bid:</strong> €{ticker.BestBid?.toFixed(2)}</div>
            <div><strong>Best Ask:</strong> €{ticker.BestOffer?.toFixed(2)}</div>
            <div><strong>Last Price:</strong> €{ticker.LastTradedPx?.toFixed(2)}</div>
            <div><strong>24h Volume:</strong> {ticker.Rolling24HrVolume?.toFixed(4)}</div>
            <div><strong>24h Change:</strong> {ticker.Rolling24HrPxChangePercent?.toFixed(2)}%</div>
            <div><strong>Last Update:</strong> {new Date(tickerLastUpdate).toLocaleTimeString()}</div>
          </div>
        ) : (
          <div>No ticker data available</div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Orderbook */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold mb-4">
            Order Book 
            <span className={`ml-2 w-2 h-2 rounded-full inline-block ${
              orderbookStatus === "connected" ? "bg-green-500" : 
              orderbookStatus === "connecting" ? "bg-yellow-500" : "bg-red-500"
            }`} />
          </h2>
          {orderbookError && <div className="text-red-500 mb-2">Error: {orderbookError}</div>}
          <div className="text-xs text-gray-500 mb-4">
            Last update: {new Date(orderbookLastUpdate).toLocaleTimeString()}
          </div>
          <button 
            onClick={getSnapshot}
            className="mb-4 px-3 py-1 bg-blue-500 text-white text-sm rounded hover:bg-blue-600"
          >
            Refresh Snapshot
          </button>
          
          <div className="grid grid-cols-2 gap-4">
            {/* Asks */}
            <div>
              <h3 className="font-medium text-red-600 mb-2">Asks (Sell Orders)</h3>
              <div className="space-y-1 text-xs">
                {asks.slice(0, 5).map((ask, i) => (
                  <div key={i} className="flex justify-between bg-red-50 p-1 rounded">
                    <span>€{ask.price.toFixed(2)}</span>
                    <span>{ask.amount.toFixed(4)}</span>
                  </div>
                ))}
              </div>
            </div>
            
            {/* Bids */}
            <div>
              <h3 className="font-medium text-green-600 mb-2">Bids (Buy Orders)</h3>
              <div className="space-y-1 text-xs">
                {bids.slice(0, 5).map((bid, i) => (
                  <div key={i} className="flex justify-between bg-green-50 p-1 rounded">
                    <span>€{bid.price.toFixed(2)}</span>
                    <span>{bid.amount.toFixed(4)}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Recent Trades */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold mb-4">
            Recent Trades 
            <span className={`ml-2 w-2 h-2 rounded-full inline-block ${
              tradesStatus === "connected" ? "bg-green-500" : 
              tradesStatus === "connecting" ? "bg-yellow-500" : "bg-red-500"
            }`} />
          </h2>
          {tradesError && <div className="text-red-500 mb-2">Error: {tradesError}</div>}
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {trades.slice(0, 10).map((trade) => (
              <div key={trade.id} className="flex justify-between items-center text-sm border-b pb-1">
                <div className="flex items-center gap-2">
                  <span className={`w-2 h-2 rounded-full ${
                    trade.side === "buy" ? "bg-green-500" : "bg-red-500"
                  }`} />
                  <span>{trade.side.toUpperCase()}</span>
                </div>
                <div>€{trade.price.toFixed(2)}</div>
                <div>{trade.amount.toFixed(4)}</div>
                <div className="text-xs text-gray-500">
                  {new Date(trade.timestamp).toLocaleTimeString()}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* All Instruments List */}
      {instruments.length > 0 && (
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold mb-4">All Available Instruments</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2 text-sm">
            {instruments.map((inst) => (
              <div key={inst.InstrumentId} className="border rounded p-2">
                <div className="font-medium">{inst.Symbol}</div>
                <div className="text-gray-600">ID: {inst.InstrumentId}</div>
                <div className="text-gray-600">{inst.Product1Symbol}/{inst.Product2Symbol}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
} 