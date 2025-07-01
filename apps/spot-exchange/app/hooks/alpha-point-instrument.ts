import { InstrumentData } from "@europa/types";
import { useState, useCallback, useEffect } from "react";
import { alphaPointAPI } from "@/lib/alphapoint-api";


// Hook for instrument data
export default function useAlphaPointInstrument(params: {
  OMSId: number;
  InstrumentId?: number;
}) {
  const [instrument, setInstrument] = useState<InstrumentData | null>(null);
  const [instruments, setInstruments] = useState<InstrumentData[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Get single instrument
  const getInstrument = useCallback(
    async (instrumentId: number) => {
      try {
        setLoading(true);
        setError(null);

        const response = await alphaPointAPI.getInstrument({
          OMSId: params.OMSId,
          InstrumentId: instrumentId,
        });

        if (response.success && response.data) {
          setInstrument(response.data);
        } else {
          throw new Error(response.error || "Failed to get instrument");
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unknown error");
      } finally {
        setLoading(false);
      }
    },
    [params.OMSId]
  );

  // Get all instruments
  const getInstruments = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await alphaPointAPI.getInstruments(params.OMSId);

      if (response.success && response.data) {
        setInstruments(response.data);
      } else {
        throw new Error(response.error || "Failed to get instruments");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  }, [params.OMSId]);

  // Auto-fetch on mount
  useEffect(() => {
    if (typeof window !== "undefined") {
      if (params.InstrumentId) {
        getInstrument(params.InstrumentId);
      } else {
        getInstruments();
      }
    }
  }, [params.InstrumentId, getInstrument, getInstruments]);

  return {
    instrument,
    instruments,
    loading,
    error,
    getInstrument,
    getInstruments,
  };
}