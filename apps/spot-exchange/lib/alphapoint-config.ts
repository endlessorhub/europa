// AlphaPoint API Configuration
export const ALPHAPOINT_CONFIG = {
  // WebSocket URL - replace with your production endpoint
  WS_URL:
    process.env.NEXT_PUBLIC_ALPHAPOINT_WS_URL ||
    "wss://api.demo.alphaprod.net/WSGateway",

  // OMS Configuration
  OMS_ID: Number(process.env.NEXT_PUBLIC_ALPHAPOINT_OMS_ID) || 1,

  // Connection settings
  CONNECTION_TIMEOUT: 5000,
  RECONNECT_DELAY: 3000,
  MAX_RECONNECT_ATTEMPTS: 5,

  // Debug mode
  DEBUG:
    process.env.NODE_ENV === "development" ||
    process.env.NEXT_PUBLIC_DEBUG_ALPHAPOINT === "true",

  // Mock fallback
  ENABLE_MOCK_FALLBACK:
    process.env.NEXT_PUBLIC_ENABLE_MOCK_FALLBACK !== "false",
};

// Instrument mappings for different symbols
export const ALPHAPOINT_INSTRUMENTS = {
  "btc-eur": 2,
  "eth-eur": 3,
  "sol-eur": 4,
  "ada-eur": 5,
  "dot-eur": 6,
} as const;

// Configuration validation
export function validateAlphaPointConfig() {
  const config = ALPHAPOINT_CONFIG;

  if (!config.WS_URL) {
    console.warn("AlphaPoint WebSocket URL not configured");
    return false;
  }

  if (!config.OMS_ID) {
    console.warn("AlphaPoint OMS ID not configured");
    return false;
  }

  if (config.DEBUG) {
    console.log("AlphaPoint Configuration:", {
      wsUrl: config.WS_URL,
      omsId: config.OMS_ID,
      debug: config.DEBUG,
      mockFallback: config.ENABLE_MOCK_FALLBACK,
    });
  }

  return true;
}

export type AlphaPointSymbol = keyof typeof ALPHAPOINT_INSTRUMENTS;
