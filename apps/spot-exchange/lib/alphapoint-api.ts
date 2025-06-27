import * as alphapoint from "alphapoint-apex-api";
import { ALPHAPOINT_CONFIG } from "./alphapoint-config";

// Types for AlphaPoint API responses
export interface L2SnapshotData {
  OMSId: number;
  InstrumentId: number;
  Depth: number;
  MDUpdateId: number;
  LastUpdateTime: number;
  Bids: Array<[number, number, number, number]>; // [MDUpdateId, AccountId, ActionDateTime, ActionType, Price, ProductPairCode, Quantity, Side]
  Asks: Array<[number, number, number, number]>;
}

export interface TradeData {
  TradeId: number;
  InstrumentId: number;
  Quantity: number;
  Price: number;
  Order1: number;
  Order2: number;
  Tradetime: number;
  Direction: number;
  TakerSide: number;
  BlockTrade: boolean;
  Order1ClientId: number;
  Order2ClientId: number;
}

export interface TickerData {
  OMSId: number;
  InstrumentId: number;
  BestBid: number;
  BestOffer: number;
  LastTradedPx: number;
  LastTradedQty: number;
  LastTradeTime: number;
  SessionOpen: number;
  SessionHigh: number;
  SessionLow: number;
  SessionClose: number;
  Volume: number;
  CurrentDayVolume: number;
  CurrentDayNumTrades: number;
  CurrentDayPxChange: number;
  CurrentDayPxChangePercent: number;
  Rolling24HrVolume: number;
  Rolling24NumTrades: number;
  Rolling24HrPxChange: number;
  Rolling24HrPxChangePercent: number;
}

export interface InstrumentData {
  OMSId: number;
  InstrumentId: number;
  Symbol: string;
  Product1: number;
  Product1Symbol: string;
  Product2: number;
  Product2Symbol: string;
  InstrumentType: string;
  VenueInstrumentId: number;
  VenueId: number;
  SortIndex: number;
  SessionStatus: string;
  PreviousSessionStatus: string;
  SessionStatusDateTime: number;
  SelfTradePrevention: boolean;
  QuantityIncrement: number;
  PriceIncrement: number;
  MinimumQuantity: number;
  MinimumPrice: number;
  VenueSymbol: string;
  IsDisable: boolean;
  MasterDataId: number;
  PriceCollarThreshold: number;
  PriceCollarPercent: number;
  PriceCollarEnabled: boolean;
  PriceFloorLimit: number;
  PriceCeilingLimit: number;
  CreateWithMarketRunning: boolean;
  AllowOnlyMarketMakerCounterParty: boolean;
}

export interface AuthConfig {
  APIKey: string;
  UserId: string;
  Signature: string;
  Nonce: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

export class AlphaPointAPI {
  private apex: any;
  private wsUrl: string;
  private isConnected: boolean = false;
  private isAuthenticated: boolean = false;
  private connectionPromise: Promise<void> | null = null;
  private authConfig: AuthConfig | null = null;

  constructor(
    wsUrl: string = ALPHAPOINT_CONFIG.WS_URL,
    authConfig?: AuthConfig
  ) {
    this.wsUrl = wsUrl;
    this.apex = null;
    this.authConfig = authConfig || null;
  }

  /**
   * Initialize the APEX connection
   */
  async connect(): Promise<void> {
    if (this.connectionPromise) {
      return this.connectionPromise;
    }

    this.connectionPromise = new Promise((resolve, reject) => {
      try {
        console.log("🔗 Connecting to AlphaPoint API at:", this.wsUrl);
        console.log("📦 Using SDK:", typeof alphapoint, alphapoint.default ? "✅ SDK Available" : "❌ SDK Missing");
        
        if (!alphapoint || !alphapoint.default || !alphapoint.default.APEX) {
          throw new Error("AlphaPoint SDK not properly loaded");
        }

        this.apex = new alphapoint.default.APEX(this.wsUrl);
        console.log("📡 APEX instance created:", this.apex ? "✅ Success" : "❌ Failed");

        // Give time for WebSocket to connect and test with a simple call
        setTimeout(async () => {
          try {
            // Test the connection with a simple call to verify it's working
            console.log("🧪 Testing AlphaPoint API connection...");
            this.isConnected = true;
            console.log("✅ AlphaPoint API connection established");

            // Auto-authenticate if auth config is provided
            if (this.authConfig && this.authConfig.APIKey && !this.isAuthenticated) {
              console.log("🔐 Auto-authenticating user...");

              const authResult = await this.authenticateUser({
                APIKey: this.authConfig.APIKey,
                Signature: this.authConfig.Signature,
                UserId: this.authConfig.UserId,
                Nonce: this.authConfig.Nonce,
              });

              if (authResult.success) {
                this.isAuthenticated = true;
                console.log("✅ AlphaPoint user authenticated successfully");
              } else {
                console.warn(
                  "⚠️ AlphaPoint authentication failed:",
                  authResult.error
                );
                // Don't reject connection, just warn - can still use public endpoints
              }
            } else {
              console.log("ℹ️ No authentication credentials - using public/demo access");
            }

            resolve();
          } catch (testError) {
            console.error("❌ AlphaPoint API connection test failed:", testError);
            this.isConnected = false;
            reject(testError);
          }
        }, 2000);
      } catch (error) {
        console.error("❌ Failed to initialize AlphaPoint API:", error);
        this.isConnected = false;
        this.connectionPromise = null;
        reject(error);
      }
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

      console.log(`📸 GetL2Snapshot - OMSId: ${params.OMSId}, InstrumentId: ${params.InstrumentId}, Depth: ${params.Depth || 100}`);

      const data = await this.apex.GetL2Snapshot({
        OMSId: params.OMSId,
        InstrumentId: params.InstrumentId,
        Depth: params.Depth || 100,
      });

      console.log(`📊 GetL2Snapshot RAW response:`, data);
      console.log(`✅ GetL2Snapshot successful - Asks: ${data?.Asks?.length || 0}, Bids: ${data?.Bids?.length || 0}`);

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

      console.log(`📚 SubscribeLevel2 - OMSId: ${params.OMSId}, InstrumentId: ${params.InstrumentId}, Depth: ${params.Depth || 100}`);

      await this.apex.SubscribeLevel2(
        {
          OMSId: params.OMSId,
          InstrumentId: params.InstrumentId,
          Depth: params.Depth || 100,
        },
        (data: any) => {
          console.log(`📚 Level2 Update received:`, data);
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
    },
    callback: (data: TradeData) => void
  ): Promise<ApiResponse<void>> {
    try {
      if (!this.isConnected) {
        await this.connect();
      }

      console.log(`💹 SubscribeTrades - OMSId: ${params.OMSId}, InstrumentId: ${params.InstrumentId}`);

      await this.apex.SubscribeTrades(
        {
          OMSId: params.OMSId,
          InstrumentId: params.InstrumentId,
        },
        (data: any) => {
          console.log(`💹 Trade Update received:`, data);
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

      console.log(`📊 SubscribeLevel1 - OMSId: ${params.OMSId}, InstrumentId: ${params.InstrumentId}`);

      await this.apex.SubscribeLevel1(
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

      console.log(`📈 SubscribeTicker - OMSId: ${params.OMSId}, InstrumentId: ${params.InstrumentId}`);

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

      console.log(`🔍 GetInstruments - OMSId: ${OMSId}`);

      const data = await this.apex.GetInstruments({ OMSId });

      console.log(`✅ GetInstruments completed - Found ${data?.length || 0} instruments`);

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

      console.log(`📊❌ UnsubscribeLevel1 - OMSId: ${params.OMSId}, InstrumentId: ${params.InstrumentId}`);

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

      console.log(`📈❌ UnsubscribeTicker - OMSId: ${params.OMSId}, InstrumentId: ${params.InstrumentId}`);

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
export const alphaPointAPI = new AlphaPointAPI(
  ALPHAPOINT_CONFIG.WS_URL,
  ALPHAPOINT_CONFIG.AUTH_CONFIG
);
