"use client"

import { useAlphaPointTicker } from './alphapoint-hooks'
import { ALPHAPOINT_CONFIG, ALPHAPOINT_INSTRUMENTS } from './alphapoint-config'

// Hook that only subscribes to the current asset ticker
export function useCurrentAssetTicker(assetId: string) {
  const instrumentId = ALPHAPOINT_INSTRUMENTS[assetId as keyof typeof ALPHAPOINT_INSTRUMENTS] || 2
  
  return useAlphaPointTicker({
    OMSId: ALPHAPOINT_CONFIG.OMS_ID,
    InstrumentId: instrumentId,
    autoSubscribe: true,
  })
}

// Static asset data for display (no websocket needed)
export const STATIC_ASSET_DATA = {
  "btc-eur": { baseAsset: "BTC", quoteAsset: "EUR", name: "Bitcoin" },
  "eth-eur": { baseAsset: "ETH", quoteAsset: "EUR", name: "Ethereum" },
  "sol-eur": { baseAsset: "SOL", quoteAsset: "EUR", name: "Solana" },
  "ada-eur": { baseAsset: "ADA", quoteAsset: "EUR", name: "Cardano" },
  "dot-eur": { baseAsset: "DOT", quoteAsset: "EUR", name: "Polkadot" },
} as const 