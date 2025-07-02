import { useState, useEffect, useCallback } from 'react';
import { alphaPointAPI } from '@/lib/alphapoint-api';
import { InstrumentData, Asset } from '@europa/types';
import { instrumentsToAssets } from '@/lib/instrument-utils';

export interface UseInstrumentsReturn {
  instruments: InstrumentData[];
  assets: Asset[];
  isLoading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

export default function useAlphaPointInstruments(): UseInstrumentsReturn {
  const [instruments, setInstruments] = useState<InstrumentData[]>([]);
  const [assets, setAssets] = useState<Asset[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchInstruments = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      const response = await alphaPointAPI.getInstruments(1); // OMS ID 1 for demo
      
      if (response.success && response.data) {
        setInstruments(response.data);
        setAssets(instrumentsToAssets(response.data));
      } else {
        setError(response.error || 'Failed to fetch instruments');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error occurred');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchInstruments();
  }, [fetchInstruments]);

  return {
    instruments,
    assets,
    isLoading,
    error,
    refetch: fetchInstruments,
  };
} 