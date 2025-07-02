import { useState, useEffect, useRef } from 'react';
import { Asset } from '@europa/types';
import { alphaPointAPI } from '@/lib/alphapoint-api';
import useAlphaPointInstruments from './alpha-point-instruments';

export interface UseTickersReturn {
  tickers: Asset[];
  isLoading: boolean;
  error: string | null;
}

export default function useAlphaPointTickers(): UseTickersReturn {
  const [tickers, setTickers] = useState<Asset[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const subscribedRef = useRef<Set<string>>(new Set());

  // Get instruments
  const { instruments, isLoading: instrumentsLoading, error: instrumentsError } = useAlphaPointInstruments();

  // Initialize basic assets from instruments
  useEffect(() => {
    if (instruments.length === 0) return;

    const basicAssets: Asset[] = instruments.map((instrument) => ({
      id: instrument.InstrumentId,
      baseAsset: instrument.Product1Symbol,
      quoteAsset: instrument.Product2Symbol,
      name: `${instrument.Product1Symbol}/${instrument.Product2Symbol}`,
      price: 0,
      priceChangePercent: 0,
      priceChange24h: 0,
      volume: 0,
      turnover24h: 0,
      high24h: 0,
      low24h: 0,
    }));

    setTickers(basicAssets);
  }, [instruments]);

  // Subscribe to ticker data for each instrument
  useEffect(() => {
    if (instruments.length === 0) return;

    instruments.forEach((instrument) => {
      const instrumentKey = `${instrument.OMSId}-${instrument.InstrumentId}`;

      // Skip if already subscribed
      if (subscribedRef.current.has(instrumentKey)) return;

      alphaPointAPI.subscribeLevel1(
        {
          OMSId: instrument.OMSId,
          InstrumentId: instrument.InstrumentId,
        },
        (data: any) => {
          const tickerData = data.ticker || data;

          setTickers(prevTickers => {
            const updatedTickers = prevTickers.map(ticker => {
              if (ticker.id === instrument.InstrumentId) {
                return {
                  ...ticker,
                  price: tickerData?.LastTradedPx || 0,
                  priceChangePercent: tickerData ? parseFloat((tickerData.CurrentDayPxChange / tickerData.LastTradedPx * 100).toFixed(2)) : 0,
                  priceChange24h: tickerData?.CurrentDayPxChange || 0,
                  volume: tickerData?.CurrentDayVolume || 0,
                  turnover24h: tickerData ? tickerData.Rolling24HrVolume * tickerData.LastTradedPx : 0,
                  high24h: tickerData?.SessionHigh || 0,
                  low24h: tickerData?.SessionLow || 0,
                };
              }
              return ticker;
            });
            return updatedTickers;
          });
        }
      );

      subscribedRef.current.add(instrumentKey);
    });

    // Cleanup function
    return () => {
      instruments.forEach((instrument) => {
        alphaPointAPI.unsubscribeLevel1({
          OMSId: instrument.OMSId,
          InstrumentId: instrument.InstrumentId,
        });
      });
      subscribedRef.current.clear();
    };
  }, [instruments]);

  // Check loading and error states
  useEffect(() => {
    setIsLoading(instrumentsLoading);
    setError(instrumentsError);
  }, [instrumentsLoading, instrumentsError]);

  return {
    tickers,
    isLoading,
    error,
  };
} 