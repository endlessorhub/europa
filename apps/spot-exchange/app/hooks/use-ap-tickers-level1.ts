import { useState, useEffect, useRef, useCallback } from 'react';
import { Asset } from '@europa/types';
import { alphaPointAPI } from '@/lib/alphapoint-api';
import useAPInstruments from './use-ap-instruments';

export interface UseTickersReturn {
  tickers: Asset[];
  isLoading: boolean;
  error: string | null;
}

export default function useAPTickersLevel1(): UseTickersReturn {
  const [tickers, setTickers] = useState<Asset[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const isActiveRef = useRef(true);

  // Get instruments
  const { instruments, isLoading: instrumentsLoading, error: instrumentsError } = useAPInstruments();

  // Transform Level1 data to Asset format
  const transformLevel1ToAsset = useCallback((instrument: any, level1Data: any): Asset => {
    return {
      id: instrument.InstrumentId,
      baseAsset: instrument.Product1Symbol,
      quoteAsset: instrument.Product2Symbol,
      name: `${instrument.Product1Symbol}/${instrument.Product2Symbol}`,
      price: level1Data?.LastTradedPx || 0,
      priceChangePercent: level1Data?.LastTradedPx && level1Data?.CurrentDayPxChange
        ? parseFloat((level1Data.CurrentDayPxChange / level1Data.LastTradedPx * 100).toFixed(2))
        : 0,
      priceChange24h: level1Data?.CurrentDayPxChange || 0,
      volume: level1Data?.CurrentDayVolume || 0,
      turnover24h: level1Data?.Rolling24HrVolume && level1Data?.LastTradedPx
        ? level1Data.Rolling24HrVolume * level1Data.LastTradedPx
        : 0,
      high24h: level1Data?.SessionHigh || 0,
      low24h: level1Data?.SessionLow || 0,
    };
  }, []);

  // Fetch Level1 data for all instruments
  const fetchAllLevel1Data = useCallback(async () => {
    if (instruments.length === 0 || !isActiveRef.current) return;

    setIsLoading(true);
    setError(null);

    try {
      // Fetch Level1 data for all instruments in parallel
      const level1Promises = instruments.map(async (instrument) => {
        const result = await alphaPointAPI.getLevel1({
          OMSId: instrument.OMSId,
          InstrumentId: instrument.InstrumentId,
        });

        if (result.success) {
          return transformLevel1ToAsset(instrument, result.data);
        } else {
          console.warn(`Failed to fetch Level1 for instrument ${instrument.InstrumentId}:`, result.error);
          // Return basic asset structure if API call fails
          return transformLevel1ToAsset(instrument, null);
        }
      });

      const updatedTickers = await Promise.all(level1Promises);

      if (isActiveRef.current) {
        setTickers(updatedTickers);
        setError(null);
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch ticker data';
      console.error('Error fetching Level1 data:', err);
      if (isActiveRef.current) {
        setError(errorMessage);
      }
    } finally {
      if (isActiveRef.current) {
        setIsLoading(false);
      }
    }
  }, [instruments, transformLevel1ToAsset]);

  // Initialize basic assets from instruments and fetch data once
  useEffect(() => {
    if (instruments.length === 0) return;

    // Fetch data immediately
    fetchAllLevel1Data();

    // Set up polling every 5 minutes
    const pollInterval = setInterval(() => {
      fetchAllLevel1Data();
    }, 300000);

    // Cleanup interval on unmount or when dependencies change
    return () => {
      clearInterval(pollInterval);
    };
  }, [instruments, fetchAllLevel1Data]);

  // Handle component unmount
  useEffect(() => {
    return () => {
      isActiveRef.current = false;
    };
  }, []);

  // Handle instruments loading and error states
  useEffect(() => {
    if (instrumentsLoading) {
      setIsLoading(true);
    }
    if (instrumentsError) {
      setError(instrumentsError);
    }
  }, [instrumentsLoading, instrumentsError]);

  return {
    tickers,
    isLoading,
    error,
  };
} 