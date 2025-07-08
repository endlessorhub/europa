import * as alphapoint from "alphapoint-apex-api";
import { ALPHAPOINT_CONFIG } from "@/config/alphapoint-config";
import { ApiResponse, L2SnapshotData, TickerData, InstrumentData } from "@europa/types";
import { EventEmitter } from "events";

// Enhanced types for better type safety
interface SubscriptionParams {
  OMSId: number;
  InstrumentId: number;
}

interface L2SubscriptionParams extends SubscriptionParams {
  Depth?: number;
}

interface TradesSubscriptionParams extends SubscriptionParams {
  IncludeLastCount?: number;
}

interface WebSocketMessage {
  n: string; // message type
  [key: string]: any;
}

type SubscriptionCallback<T = any> = (data: T) => void;

// Message types for WebSocket filtering
const MESSAGE_TYPES = {
  LEVEL1_UPDATE: 'Level1UpdateEvent',
  LEVEL2_UPDATE: 'Level2UpdateEvent',
  TRADE_UPDATE: 'TradeDataUpdateEvent',
} as const;

export class AlphaPointAPI extends EventEmitter {
  private apex: any;
  private wsUrl: string;
  private isConnected: boolean = false;
  private isAuthenticated: boolean = false;
  private connectionPromise: Promise<void> | null = null;
  private readonly maxRetries = 5;
  private readonly baseDelay = 1000; // 1 second
  private readonly connectionTimeout = 2000; // 2 seconds

  constructor(wsUrl: string = ALPHAPOINT_CONFIG.WS_URL) {
    super();
    this.wsUrl = wsUrl;
    this.apex = null;
  }

  // ==================== CONNECTION MANAGEMENT ====================

  /**
   * Initialize the APEX connection with retry and exponential backoff
   */
  async connect(): Promise<void> {
    if (this.connectionPromise) {
      return this.connectionPromise;
    }

    let attempt = 0;
    const tryConnect = async (resolve: () => void, reject: (err: any) => void) => {
      try {
        this.emit("connecting");
        if (!alphapoint?.default?.APEX) {
          throw new Error("AlphaPoint SDK not properly loaded");
        }
        this.apex = new alphapoint.default.APEX(this.wsUrl);

        setTimeout(async () => {
          try {
            this.isConnected = true;
            // Verify connection with a simple public call
            const result = await this.getInstruments(ALPHAPOINT_CONFIG.OMS_ID);
            if (!result.success) throw new Error(result.error || "Connection verification failed");

            this.emit("connected");
            resolve();
          } catch (testError) {
            this.isConnected = false;
            attempt++;
            if (attempt > this.maxRetries) {
              this.emit("failed", testError);
              this.logError("Connection failed after max retries", testError);
              reject(testError);
            } else {
              const delay = this.baseDelay * Math.pow(2, attempt - 1);
              this.emit("retrying", { attempt, delay });
              console.warn(`Retrying AlphaPoint connection in ${delay}ms (attempt ${attempt})`);
              setTimeout(() => tryConnect(resolve, reject), delay);
            }
          }
        }, this.connectionTimeout);
      } catch (error) {
        this.isConnected = false;
        this.connectionPromise = null;
        this.emit("failed", error);
        reject(error);
      }
    };

    this.connectionPromise = new Promise((resolve, reject) => {
      tryConnect(resolve, reject);
    });

    return this.connectionPromise;
  }

  /**
   * Disconnect from APEX
   */
  disconnect(): void {
    if (this.apex) {
      this.apex = null;
      this.isConnected = false;
      this.isAuthenticated = false;
      this.connectionPromise = null;
      this.emit("disconnected");
    }
  }

  /**
   * Check if connected
   */
  getConnectionStatus(): boolean {
    return this.isConnected;
  }

  /**
   * Check if authenticated
   */
  getAuthenticationStatus(): boolean {
    return this.isAuthenticated;
  }

  // ==================== UTILITY METHODS ====================

  /**
   * Ensures connection before API calls
   */
  private async ensureConnected(): Promise<void> {
    if (!this.isConnected) {
      await this.connect();
    }
  }

  /**
   * Standardized error logging
   */
  private logError(message: string, error: any, context?: Record<string, any>): void {
    const errorMessage = error instanceof Error ? error.message : String(error);
    const logContext = context ? ` - Context: ${JSON.stringify(context)}` : '';
    console.error(`❌ AlphaPoint API: ${message}: ${errorMessage}${logContext}`);
  }

  /**
   * Creates standardized API response
   */
  private createResponse<T>(success: boolean, data?: T, error?: string): ApiResponse<T> {
    return success
      ? { success: true, data: data! }
      : { success: false, error: error || "Unknown error" };
  }

  /**
   * Standardized API call wrapper with error handling
   */
  private async executeApiCall<T>(
    operation: () => Promise<T>,
    errorContext: string,
    contextData?: Record<string, any>
  ): Promise<ApiResponse<T>> {
    try {
      await this.ensureConnected();
      const data = await operation();
      return this.createResponse(true, data);
    } catch (error) {
      this.logError(errorContext, error, contextData);
      return this.createResponse<T>(false, undefined, error instanceof Error ? error.message : "Unknown error");
    }
  }

  /**
   * Sets up WebSocket subscription with filtering
   */
  private setupWebSocketSubscription<T>(
    messageType: string,
    callback: SubscriptionCallback<T>,
    context?: string
  ): void {
    if (this.apex?.ws) {
      this.apex.ws
        .filter((msg: WebSocketMessage) => msg.n === messageType)
        .subscribe((data: T) => {
          callback(data);
        });
    } else {
      console.warn(`⚠️ WebSocket observable not available for ${context || messageType}`);
    }
  }

  // ==================== AUTHENTICATION ====================

  /**
   * Authenticate user
   */
  async authenticateUser(params: {
    APIKey: string;
    Signature: string;
    UserId: string;
    Nonce: string;
  }): Promise<ApiResponse<void>> {
    return this.executeApiCall(
      async () => {
        await this.apex.AuthenticateUser(params);
        this.isAuthenticated = true;
      },
      "Authentication failed",
      { userId: params.UserId }
    );
  }

  // ==================== DATA RETRIEVAL ====================

  /**
   * Get Level 2 (Order Book) snapshot
   */
  async getL2Snapshot(params: L2SubscriptionParams): Promise<ApiResponse<L2SnapshotData>> {
    return this.executeApiCall(
      () => this.apex.GetL2Snapshot({
        OMSId: params.OMSId,
        InstrumentId: params.InstrumentId,
        Depth: params.Depth || 100,
      }),
      "GetL2Snapshot failed",
      { instrumentId: params.InstrumentId }
    );
  }

  /**
   * Get Level 1 snapshot (one-time data fetch)
   */
  async getLevel1(params: SubscriptionParams): Promise<ApiResponse<any>> {
    return this.executeApiCall(
      () => this.apex.GetLevel1({
        OMSId: params.OMSId,
        InstrumentId: params.InstrumentId,
      }),
      "GetLevel1 failed",
      { instrumentId: params.InstrumentId }
    );
  }

  /**
   * Get instrument data
   */
  async getInstrument(params: SubscriptionParams): Promise<ApiResponse<InstrumentData>> {
    return this.executeApiCall(
      () => this.apex.GetInstrument({
        OMSId: params.OMSId,
        InstrumentId: params.InstrumentId,
      }),
      "GetInstrument failed",
      { instrumentId: params.InstrumentId }
    );
  }

  /**
   * Get all instruments
   */
  async getInstruments(OMSId: number): Promise<ApiResponse<InstrumentData[]>> {
    return this.executeApiCall(
      () => this.apex.GetInstruments({ OMSId }),
      "GetInstruments failed",
      { omsId: OMSId }
    );
  }

  // ==================== SUBSCRIPTIONS ====================

  /**
   * Subscribe to Level 2 updates (orderbook)
   */
  async subscribeL2(
    params: L2SubscriptionParams,
    callback: SubscriptionCallback
  ): Promise<ApiResponse<void>> {
    return this.executeApiCall(
      async () => {
        this.setupWebSocketSubscription(
          MESSAGE_TYPES.LEVEL2_UPDATE,
          callback,
          `Level2 for instrument ${params.InstrumentId}`
        );

        await this.apex.SubscribeLevel2({
          OMSId: params.OMSId,
          InstrumentId: params.InstrumentId,
          Depth: params.Depth || 100,
        });
      },
      "SubscribeL2 failed",
      { instrumentId: params.InstrumentId }
    );
  }

  /**
   * Subscribe to trades
   */
  async subscribeTrades(
    params: TradesSubscriptionParams,
    callback: SubscriptionCallback
  ): Promise<ApiResponse<void>> {
    return this.executeApiCall(
      async () => {
        this.setupWebSocketSubscription(
          MESSAGE_TYPES.TRADE_UPDATE,
          callback,
          `Trades for instrument ${params.InstrumentId}`
        );

        await this.apex.SubscribeTrades({
          OMSId: params.OMSId,
          InstrumentId: params.InstrumentId,
          IncludeLastCount: params.IncludeLastCount || 10,
        });
      },
      "SubscribeTrades failed",
      { instrumentId: params.InstrumentId }
    );
  }

  /**
   * Subscribe to Level1 updates (ticker data)
   */
  async subscribeLevel1(
    params: SubscriptionParams,
    callback: SubscriptionCallback
  ): Promise<ApiResponse<void>> {
    return this.executeApiCall(
      async () => {
        this.setupWebSocketSubscription(
          MESSAGE_TYPES.LEVEL1_UPDATE,
          callback,
          `Level1 for instrument ${params.InstrumentId}`
        );

        await this.apex.SubscribeLevel1({
          OMSId: params.OMSId,
          InstrumentId: params.InstrumentId,
        });
      },
      "SubscribeLevel1 failed",
      { instrumentId: params.InstrumentId }
    );
  }

  // ==================== UNSUBSCRIPTIONS ====================

  /**
   * Generic unsubscribe method to reduce code duplication
   */
  private async executeUnsubscribe(
    operation: () => Promise<void>,
    methodName: string,
    params: SubscriptionParams
  ): Promise<ApiResponse<void>> {
    try {
      if (!this.isConnected) {
        return this.createResponse<void>(false, undefined, "Not connected");
      }

      await operation();
      return this.createResponse<void>(true);
    } catch (error) {
      this.logError(`${methodName} failed`, error, { instrumentId: params.InstrumentId });
      return this.createResponse<void>(false, undefined, error instanceof Error ? error.message : "Unknown error");
    }
  }

  /**
   * Unsubscribe from Level 2 updates
   */
  async unsubscribeL2(params: SubscriptionParams): Promise<ApiResponse<void>> {
    return this.executeUnsubscribe(
      () => this.apex.UnsubscribeLevel2({
        OMSId: params.OMSId,
        InstrumentId: params.InstrumentId,
      }),
      "UnsubscribeL2",
      params
    );
  }

  /**
   * Unsubscribe from trades
   */
  async unsubscribeTrades(params: SubscriptionParams): Promise<ApiResponse<void>> {
    return this.executeUnsubscribe(
      () => this.apex.UnSubscribeTrades({
        OMSId: params.OMSId,
        InstrumentId: params.InstrumentId,
      }),
      "UnsubscribeTrades",
      params
    );
  }

  /**
   * Unsubscribe from Level1 updates
   */
  async unsubscribeLevel1(params: SubscriptionParams): Promise<ApiResponse<void>> {
    return this.executeUnsubscribe(
      () => this.apex.UnSubscribeLevel1({
        OMSId: params.OMSId,
        InstrumentId: params.InstrumentId,
      }),
      "UnsubscribeLevel1",
      params
    );
  }
}

// Singleton instance with proper configuration
export const alphaPointAPI = new AlphaPointAPI(ALPHAPOINT_CONFIG.WS_URL);
