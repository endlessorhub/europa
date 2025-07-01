import { useEffect, useState } from "react";
import { Asset } from "@europa/types";
import useAlphaPointTicker from "./alpha-point-ticker";
import { ALPHAPOINT_CONFIG, ALPHAPOINT_INSTRUMENTS } from "@/config/alphapoint-config";



// Hook to provide real instrument data for Asset Selector
export default function useAlphaPointInstruments() {
  const [assets, setAssets] = useState<Asset[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Get ticker data for all available instruments
  const btcTicker = useAlphaPointTicker({
    OMSId: ALPHAPOINT_CONFIG.OMS_ID,
    InstrumentId: ALPHAPOINT_INSTRUMENTS["btc-eur"],
    autoSubscribe: true,
  })

  const ethTicker = useAlphaPointTicker({
    OMSId: ALPHAPOINT_CONFIG.OMS_ID,
    InstrumentId: ALPHAPOINT_INSTRUMENTS["eth-eur"],
    autoSubscribe: true,
  })

  const solTicker = useAlphaPointTicker({
    OMSId: ALPHAPOINT_CONFIG.OMS_ID,
    InstrumentId: ALPHAPOINT_INSTRUMENTS["sol-eur"],
    autoSubscribe: true,
  })

  const adaTicker = useAlphaPointTicker({
    OMSId: ALPHAPOINT_CONFIG.OMS_ID,
    InstrumentId: ALPHAPOINT_INSTRUMENTS["ada-eur"],
    autoSubscribe: true,
  })

  const dotTicker = useAlphaPointTicker({
    OMSId: ALPHAPOINT_CONFIG.OMS_ID,
    InstrumentId: ALPHAPOINT_INSTRUMENTS["dot-eur"],
    autoSubscribe: true,
  })

  // Transform ticker data to Asset format
  useEffect(() => {
    const tickers = [
      { id: "btc-eur", name: "Bitcoin", baseAsset: "BTC", quoteAsset: "EUR", ticker: btcTicker },
      { id: "eth-eur", name: "Ethereum", baseAsset: "ETH", quoteAsset: "EUR", ticker: ethTicker },
      { id: "sol-eur", name: "Solana", baseAsset: "SOL", quoteAsset: "EUR", ticker: solTicker },
      { id: "ada-eur", name: "Cardano", baseAsset: "ADA", quoteAsset: "EUR", ticker: adaTicker },
      { id: "dot-eur", name: "Polkadot", baseAsset: "DOT", quoteAsset: "EUR", ticker: dotTicker },
    ]

    const transformedAssets: Asset[] = tickers.map(({ id, name, baseAsset, quoteAsset, ticker }) => {
      const tickerData = ticker.ticker

      return {
        id,
        baseAsset,
        quoteAsset,
        name,
        price: tickerData?.LastTradedPx || 0,
        priceChangePercent: tickerData?.CurrentDayPxChangePercent || 0,
        priceChange24h: tickerData?.CurrentDayPxChange || 0,
        volume: tickerData?.CurrentDayVolume || 0,
        turnover24h: (tickerData?.Rolling24HrVolume || 0) * (tickerData?.LastTradedPx || 0),
        high24h: tickerData?.SessionHigh || 0,
        low24h: tickerData?.SessionLow || 0,
        logo: `/crypto-logos/${baseAsset.toLowerCase()}.png`,
      }
    })

    setAssets(transformedAssets)

    // Check if any ticker is still loading
    const isLoading = tickers.some(({ ticker }) => ticker.status === "connecting")
    setLoading(isLoading)

    // Check for errors
    const hasError = tickers.some(({ ticker }) => ticker.error !== null)
    if (hasError) {
      const errorMessages = tickers
        .filter(({ ticker }) => ticker.error)
        .map(({ id, ticker }) => `${id}: ${ticker.error}`)
      setError(errorMessages.join(', '))
    } else {
      setError(null)
    }
  }, [
    btcTicker.ticker, btcTicker.status, btcTicker.error,
    ethTicker.ticker, ethTicker.status, ethTicker.error,
    solTicker.ticker, solTicker.status, solTicker.error,
    adaTicker.ticker, adaTicker.status, adaTicker.error,
    dotTicker.ticker, dotTicker.status, dotTicker.error,
  ])

  return {
    instruments: assets,
    loading,
    error,
  }
}
