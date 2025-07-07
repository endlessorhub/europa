import { useEffect, useRef, useState, useCallback } from "react";
import type { Asset, TickerData } from "@europa/types";
import { alphaPointAPI } from "@/lib/alphapoint-api";
import { ALPHAPOINT_CONFIG } from "@/config/alphapoint-config";
import useIsClient from "./use-isclient";
import { transformLevel1ToAsset, parseLevel1Data } from "@/lib/instrument-utils";

// Hook for Level1 ticker data with real-time updates
export default function useAPTickerLevel1(selectedAsset: Asset) {
  const isClient = useIsClient();
  const { OMS_ID } = ALPHAPOINT_CONFIG;
  const [assetLevel1, setAssetLevel1] = useState<Asset | null>(null);
  const selectedInstrumentId = selectedAsset.id;

  useEffect(() => {
    if (!selectedInstrumentId) return;
    if (!isClient) return;

    let cancelled = false;

    const subscribe = async () => {
      console.log("📡 Subscribing to Level1 for", selectedInstrumentId);

      await alphaPointAPI.subscribeLevel1(
        {
          OMSId: OMS_ID,
          InstrumentId: selectedInstrumentId,
        },
        (data) => {
          if (!cancelled) {
            // Parse the Level1 data from the WebSocket message
            const level1Data: TickerData | null = parseLevel1Data(data);
            if (level1Data) {
              setAssetLevel1(transformLevel1ToAsset(selectedAsset, level1Data));
            } else {
              console.warn("Failed to parse Level1 data from WebSocket message");
            }
          }
        }
      );
    };

    subscribe();

    return () => {
      cancelled = true;
      alphaPointAPI.unsubscribeLevel1({
        OMSId: OMS_ID,
        InstrumentId: selectedInstrumentId,
      });
    };
  }, [selectedInstrumentId, isClient]);

  return assetLevel1;
} 