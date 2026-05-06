export interface Token {
  address: string;
  name: string;
  ticker: string;
  image_url: string | null;
  market_cap: number;
  last_updated: string;
}

export interface WhaleBuy {
  id: string;
  token_address: string;
  buyer_wallet: string;
  buy_amount_sol: number;
  buy_amount_usd: number;
  market_cap: number;
  tx_signature: string;
  created_at: string;
  tokens?: Token;
}

export interface DexPair {
  chainId: string;
  dexId: string;
  pairAddress: string;
  baseToken: {
    address: string;
    name: string;
    symbol: string;
  };
  quoteToken: {
    address: string;
    symbol: string;
  };
  marketCap: number | null;
  fdv: number | null;
  liquidity: { usd: number };
  volume: { h24: number };
  info?: {
    imageUrl?: string;
  };
}

export interface HeliusEnhancedTx {
  signature: string;
  timestamp: number;
  type: string;
  source: string;
  fee: number;
  feePayer: string;
  description: string;
  events: {
    swap?: {
      nativeInput?: { account: string; amount: string };
      nativeOutput?: { account: string; amount: string };
      tokenInputs: Array<{
        userAccount: string;
        mint: string;
        rawTokenAmount: { tokenAmount: string; decimals: number };
      }>;
      tokenOutputs: Array<{
        userAccount: string;
        tokenAccount: string;
        mint: string;
        rawTokenAmount: { tokenAmount: string; decimals: number };
      }>;
    };
  };
}

export interface FilterState {
  minBuyUsd: number;
  minMarketCap: number;
  timeRange: "1h" | "6h" | "24h" | "7d" | "all";
}
