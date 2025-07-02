import { useState, useEffect } from 'react';
import { alphaPointAPI } from '@/lib/alphapoint-api';

export interface ConnectionStatus {
  connected: boolean;
  latency?: number;
  status: 'connecting' | 'connected' | 'disconnected' | 'retrying' | 'failed';
  retryAttempt?: number;
  retryDelay?: number;
}

export default function useConnectionStatus(): ConnectionStatus {
  const [status, setStatus] = useState<ConnectionStatus>({
    connected: false,
    status: 'disconnected',
  });

  useEffect(() => {
    // Initial status check
    setStatus({
      connected: alphaPointAPI.getConnectionStatus(),
      status: alphaPointAPI.getConnectionStatus() ? 'connected' : 'disconnected',
    });

    // Event handlers
    const handleConnecting = () => {
      setStatus({
        connected: false,
        status: 'connecting',
      });
    };

    const handleConnected = () => {
      setStatus({
        connected: true,
        status: 'connected',
      });
    };

    const handleDisconnected = () => {
      setStatus({
        connected: false,
        status: 'disconnected',
      });
    };

    const handleRetrying = (data: { attempt: number; delay: number }) => {
      setStatus({
        connected: false,
        status: 'retrying',
        retryAttempt: data.attempt,
        retryDelay: data.delay,
      });
    };

    const handleFailed = (error: any) => {
      setStatus({
        connected: false,
        status: 'failed',
      });
    };

    // Add event listeners
    alphaPointAPI.on('connecting', handleConnecting);
    alphaPointAPI.on('connected', handleConnected);
    alphaPointAPI.on('disconnected', handleDisconnected);
    alphaPointAPI.on('retrying', handleRetrying);
    alphaPointAPI.on('failed', handleFailed);

    return () => {
      // Remove event listeners
      alphaPointAPI.off('connecting', handleConnecting);
      alphaPointAPI.off('connected', handleConnected);
      alphaPointAPI.off('disconnected', handleDisconnected);
      alphaPointAPI.off('retrying', handleRetrying);
      alphaPointAPI.off('failed', handleFailed);
    };
  }, []);

  return status;
} 