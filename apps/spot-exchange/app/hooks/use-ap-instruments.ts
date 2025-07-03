import { useState, useEffect, useCallback } from 'react';
import { alphaPointAPI } from '@/lib/alphapoint-api';
import { InstrumentData, Asset } from '@europa/types';
import { instrumentsToAssets } from '@/lib/instrument-utils';
import { ALPHAPOINT_CONFIG } from '@/config/alphapoint-config';

export interface UseInstrumentsReturn {
  instruments: InstrumentData[];
  assets: Asset[];
  isLoading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

export default function useAPInstruments(): UseInstrumentsReturn {
  const [instruments, setInstruments] = useState<InstrumentData[]>([]);
  const [assets, setAssets] = useState<Asset[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchInstruments = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      const response = await alphaPointAPI.getInstruments(ALPHAPOINT_CONFIG.OMS_ID);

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