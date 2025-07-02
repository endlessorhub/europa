import * as alphapoint from "alphapoint-apex-api";
import { ALPHAPOINT_CONFIG } from "@/config/alphapoint-config";
import { ApiResponse, L2SnapshotData, TickerData, InstrumentData } from "@europa/types";
import { EventEmitter } from "events";

export class AlphaPointAPI extends EventEmitter {
  private apex: any;
  private wsUrl: string;
  private isConnected: boolean = false;
  private isAuthenticated: boolean = false;
  private connectionPromise: Promise<void> | null = null;
  private maxRetries = 5;
  private baseDelay = 1000; // 1 second

  constructor(wsUrl: string = ALPHAPOINT_CONFIG.WS_URL) {
    super();
    this.wsUrl = wsUrl;
    this.apex = null;
  }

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
        if (!alphapoint || !alphapoint.default || !alphapoint.default.APEX) {
          throw new Error("AlphaPoint SDK not properly loaded");
        }
        this.apex = new alphapoint.default.APEX(this.wsUrl);

        setTimeout(async () => {
          try {
            this.isConnected = true;
            // Use getInstruments as a simple public call to verify connection
            const result = await this.getInstruments(ALPHAPOINT_CONFIG.OMS_ID);
            if (!result.success) throw new Error(result.error || "Unknown error");

            this.emit("connected");
            resolve();
          } catch (testError) {
            this.isConnected = false;
            attempt++;
            if (attempt > this.maxRetries) {
              this.emit("failed", testError);
              console.error("❌ AlphaPoint API connection failed after max retries:", testError);
              reject(testError);
            } else {
              const delay = this.baseDelay * Math.pow(2, attempt - 1);
              this.emit("retrying", { attempt, delay });
              console.warn(`Retrying AlphaPoint connection in ${delay}ms (attempt ${attempt})`);
              setTimeout(() => tryConnect(resolve, reject), delay);
            }
          }
        }, 2000);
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

  /**
   * Authenticate user
   */
  async authenticateUser(params: {
    APIKey: string;
    Signature: string;
    UserId: string;
    Nonce: string;
  }): Promise<ApiResponse<void>> {
    try {
      if (!this.isConnected) {
        await this.connect();
      }

      await this.apex.AuthenticateUser(params);

      return {
        success: true,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      };
    }
  }

  /**
   * Get Level 2 (Order Book) snapshot
   */
  async getL2Snapshot(params: {
    OMSId: number;
    InstrumentId: number;
    Depth?: number;
  }): Promise<ApiResponse<L2SnapshotData>> {
    try {
      if (!this.isConnected) {
        await this.connect();
      }

      const data = await this.apex.GetL2Snapshot({
        OMSId: params.OMSId,
        InstrumentId: params.InstrumentId,
        Depth: params.Depth || 100,
      });

      return {
        success: true,
        data,
      };
    } catch (error) {
      console.error(`❌ GetL2Snapshot failed for InstrumentId: ${params.InstrumentId}:`, error);
      return {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      };
    }
  }

  /**
   * Subscribe to Level 2 updates (orderbook)
   */
  async subscribeL2(
    params: {
      OMSId: number;
      InstrumentId: number;
      Depth?: number;
    },
    callback: (data: any) => void
  ): Promise<ApiResponse<void>> {
    try {
      if (!this.isConnected) {
        await this.connect();
      }

      await this.apex.SubscribeLevel2(
        {
          OMSId: params.OMSId,
          InstrumentId: params.InstrumentId,
          Depth: params.Depth || 100,
        },
        (data: any) => {
          callback(data);
        }
      );

      return {
        success: true,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      };
    }
  }

  /**
   * Subscribe to trades
   */
  async subscribeTrades(
    params: {
      OMSId: number;
      InstrumentId: number;
      IncludeLastCount?: number;
    },
    callback: (data: any) => void
  ): Promise<ApiResponse<void>> {
    try {
      if (!this.isConnected) {
        await this.connect();
      }

      await this.apex.SubscribeTrades(
        {
          OMSId: params.OMSId,
          InstrumentId: params.InstrumentId,
          IncludeLastCount: params.IncludeLastCount || 10,
        }).then((data: any) => {
          callback(data);
        }).catch((error: any) => {
          console.error(`❌ SubscribeTrades failed:`, error);
        });

      return {
        success: true,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      };
    }
  }

  /**
   * Subscribe to Level1 updates (like demo app)
   * This generates Level1UpdateEvent messages
   */
  async subscribeLevel1(
    params: {
      OMSId: number;
      InstrumentId: number;
    },
    callback: (data: any) => void
  ): Promise<ApiResponse<void>> {
    try {
      if (!this.isConnected) {
        await this.connect();
      }

      await this.apex.SubscribeLevel1(
        {
          OMSId: params.OMSId,
          InstrumentId: params.InstrumentId,
        })
        .then((data: any) => {
          callback(data);
        })
        .catch((error: any) => {
          console.error(`❌ SubscribeLevel1 failed:`, error);
        });

      return {
        success: true,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      };
    }
  }

  /**
   * Subscribe to ticker updates (legacy method)
   */
  async subscribeTicker(
    params: {
      OMSId: number;
      InstrumentId: number;
    },
    callback: (data: TickerData) => void
  ): Promise<ApiResponse<void>> {
    try {
      if (!this.isConnected) {
        await this.connect();
      }

      await this.apex.SubscribeTicker(
        {
          OMSId: params.OMSId,
          InstrumentId: params.InstrumentId,
        },
        callback
      );

      return {
        success: true,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      };
    }
  }

  /**
   * Get instrument data
   */
  async getInstrument(params: {
    OMSId: number;
    InstrumentId: number;
  }): Promise<ApiResponse<InstrumentData>> {
    try {
      if (!this.isConnected) {
        await this.connect();
      }

      const data = await this.apex.GetInstrument({
        OMSId: params.OMSId,
        InstrumentId: params.InstrumentId,
      });

      return {
        success: true,
        data,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      };
    }
  }

  /**
   * Get all instruments
   */
  async getInstruments(OMSId: number): Promise<ApiResponse<InstrumentData[]>> {
    try {
      if (!this.isConnected) {
        await this.connect();
      }

      const data = await this.apex.GetInstruments({ OMSId });

      return {
        success: true,
        data,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      };
    }
  }

  /**
   * Unsubscribe from Level 2 updates
   */
  async unsubscribeL2(params: {
    OMSId: number;
    InstrumentId: number;
  }): Promise<ApiResponse<void>> {
    try {
      if (!this.isConnected) {
        return { success: false, error: "Not connected" };
      }

      await this.apex.UnsubscribeLevel2({
        OMSId: params.OMSId,
        InstrumentId: params.InstrumentId,
      });

      return {
        success: true,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      };
    }
  }

  /**
   * Unsubscribe from trades
   */
  async unsubscribeTrades(params: {
    OMSId: number;
    InstrumentId: number;
  }): Promise<ApiResponse<void>> {
    try {
      if (!this.isConnected) {
        return { success: false, error: "Not connected" };
      }

      await this.apex.UnsubscribeTrades({
        OMSId: params.OMSId,
        InstrumentId: params.InstrumentId,
      });

      return {
        success: true,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      };
    }
  }

  /**
   * Unsubscribe from Level1 updates
   */
  async unsubscribeLevel1(params: {
    OMSId: number;
    InstrumentId: number;
  }): Promise<ApiResponse<void>> {
    try {
      if (!this.isConnected) {
        return { success: false, error: "Not connected" };
      }

      await this.apex.UnsubscribeLevel1({
        OMSId: params.OMSId,
        InstrumentId: params.InstrumentId,
      });

      return {
        success: true,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      };
    }
  }

  /**
   * Unsubscribe from ticker updates (legacy method)
   */
  async unsubscribeTicker(params: {
    OMSId: number;
    InstrumentId: number;
  }): Promise<ApiResponse<void>> {
    try {
      if (!this.isConnected) {
        return { success: false, error: "Not connected" };
      }

      await this.apex.UnsubscribeTicker({
        OMSId: params.OMSId,
        InstrumentId: params.InstrumentId,
      });

      return {
        success: true,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      };
    }
  }
}

// Singleton instance with proper configuration
export const alphaPointAPI = new AlphaPointAPI(ALPHAPOINT_CONFIG.WS_URL);
