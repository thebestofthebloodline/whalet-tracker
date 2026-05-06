# Whalet Tracker Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Build a real-time whale tracker for Solana/PumpFun coins above $1M market cap, showing a live feed of $1K+ buys with token and whale profile pages.

**Architecture:** Next.js 14 (App Router) with Supabase for storage + real-time subscriptions. Helius enhanced webhooks push PumpFun/Raydium swap data to an API route. The route filters for whale buys ($1K+ USD) on tokens with $1M+ market cap (via DexScreener API). Dark-themed crypto dashboard deployed on Vercel.

**Tech Stack:** Next.js 14, TypeScript, Tailwind CSS, Supabase (PostgreSQL + Realtime), Helius API (enhanced webhooks), DexScreener API, Jupiter Price API, Framer Motion, Vercel

**Project Path:** `C:\Users\rlisi\Desktop\whalet-tracker`

---

## File Map

```
whalet-tracker/
├── src/
│   ├── app/
│   │   ├── layout.tsx              # Root layout + fonts + metadata
│   │   ├── page.tsx                # Homepage: live whale feed
│   │   ├── globals.css             # Global styles + dark theme vars
│   │   ├── token/[address]/
│   │   │   └── page.tsx            # Token detail page
│   │   ├── whale/[wallet]/
│   │   │   └── page.tsx            # Whale profile page
│   │   └── api/
│   │       └── webhook/
│   │           └── route.ts        # Helius webhook receiver
│   ├── components/
│   │   ├── Header.tsx              # Top nav bar
│   │   ├── LiveFeed.tsx            # Real-time whale buy feed
│   │   ├── WhaleBuyCard.tsx        # Single whale buy entry
│   │   ├── FilterBar.tsx           # Min buy / min mcap / time filters
│   │   ├── StatsBar.tsx            # Summary stats row
│   │   ├── WhaleTable.tsx          # Sortable table for token/whale pages
│   │   ├── WalletAddress.tsx       # Shortened address + copy button
│   │   └── EmptyState.tsx          # Empty state placeholder
│   ├── lib/
│   │   ├── supabase.ts             # Browser Supabase client
│   │   ├── supabase-server.ts      # Server Supabase client (service role)
│   │   ├── helius.ts               # Webhook payload parser
│   │   ├── dexscreener.ts          # Token market cap + data fetcher
│   │   ├── sol-price.ts            # SOL/USD price cache
│   │   └── utils.ts                # Formatting helpers
│   └── types/
│       └── index.ts                # All TypeScript interfaces
├── supabase/
│   └── migrations/
│       └── 001_initial_schema.sql  # DB schema
├── public/
│   └── whale-icon.svg              # Favicon / logo
├── tailwind.config.ts
├── next.config.js
├── .env.local.example
├── .gitignore
└── package.json
```

---

## Task 1: Project Scaffold

**Files:**
- Create: `package.json` (via create-next-app)
- Modify: `tailwind.config.ts`
- Create: `src/app/globals.css`
- Create: `.env.local.example`
- Create: `.gitignore`

**Step 1: Create Next.js project**

```bash
cd /c/Users/rlisi/Desktop
npx create-next-app@latest whalet-tracker --typescript --tailwind --eslint --app --src-dir --import-alias "@/*" --use-npm
```

**Step 2: Install dependencies**

```bash
cd /c/Users/rlisi/Desktop/whalet-tracker
npm install @supabase/supabase-js framer-motion
```

**Step 3: Create `.env.local.example`**

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
HELIUS_WEBHOOK_SECRET=your-webhook-secret
```

**Step 4: Update `tailwind.config.ts`**

```typescript
import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        bg: {
          DEFAULT: "#0a0e17",
          surface: "#111827",
          "surface-hover": "#1a2235",
        },
        border: {
          DEFAULT: "#1f2937",
          light: "#374151",
        },
        whale: {
          green: "#10b981",
          blue: "#3b82f6",
          gold: "#f59e0b",
          red: "#ef4444",
        },
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "Fira Code", "monospace"],
      },
      animation: {
        "fade-in": "fadeIn 0.4s ease-out",
        "slide-in": "slideIn 0.3s ease-out",
        pulse: "pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: "0", transform: "translateY(-8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        slideIn: {
          "0%": { opacity: "0", transform: "translateX(-12px)" },
          "100%": { opacity: "1", transform: "translateX(0)" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
```

**Step 5: Write `src/app/globals.css`**

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

* {
  scrollbar-width: thin;
  scrollbar-color: #1f2937 transparent;
}

*::-webkit-scrollbar {
  width: 6px;
}

*::-webkit-scrollbar-track {
  background: transparent;
}

*::-webkit-scrollbar-thumb {
  background: #1f2937;
  border-radius: 3px;
}

::selection {
  background: rgba(59, 130, 246, 0.3);
}

body {
  background: #0a0e17;
  color: #e5e7eb;
  -webkit-font-smoothing: antialiased;
}

@layer utilities {
  .text-gradient {
    @apply bg-clip-text text-transparent bg-gradient-to-r;
  }

  .glow-green {
    box-shadow: 0 0 20px rgba(16, 185, 129, 0.15),
                0 0 6px rgba(16, 185, 129, 0.1);
  }

  .glow-blue {
    box-shadow: 0 0 20px rgba(59, 130, 246, 0.15),
                0 0 6px rgba(59, 130, 246, 0.1);
  }
}
```

**Step 6: Commit**

```bash
git init
git add -A
git commit -m "feat: scaffold Next.js project with Tailwind dark theme"
```

---

## Task 2: Database Schema + Types + Supabase Clients

**Files:**
- Create: `supabase/migrations/001_initial_schema.sql`
- Create: `src/types/index.ts`
- Create: `src/lib/supabase.ts`
- Create: `src/lib/supabase-server.ts`

**Step 1: Write SQL schema** (`supabase/migrations/001_initial_schema.sql`)

```sql
-- Tokens table (cache layer for DexScreener data)
create table tokens (
  address text primary key,
  name text not null,
  ticker text not null,
  image_url text,
  market_cap numeric not null default 0,
  last_updated timestamptz default now()
);

-- Whale buys table
create table whale_buys (
  id uuid default gen_random_uuid() primary key,
  token_address text not null references tokens(address) on delete cascade,
  buyer_wallet text not null,
  buy_amount_sol numeric not null,
  buy_amount_usd numeric not null,
  market_cap numeric not null,
  tx_signature text unique not null,
  created_at timestamptz default now()
);

-- Indexes for fast queries
create index idx_whale_buys_token on whale_buys(token_address);
create index idx_whale_buys_wallet on whale_buys(buyer_wallet);
create index idx_whale_buys_created on whale_buys(created_at desc);
create index idx_whale_buys_amount on whale_buys(buy_amount_usd desc);
create index idx_tokens_mcap on tokens(market_cap desc);

-- Enable Realtime for whale_buys
alter publication supabase_realtime add table whale_buys;

-- RLS policies (public read, service-role write)
alter table tokens enable row level security;
alter table whale_buys enable row level security;

create policy "Public read tokens" on tokens for select using (true);
create policy "Service write tokens" on tokens for all using (true);

create policy "Public read whale_buys" on whale_buys for select using (true);
create policy "Service write whale_buys" on whale_buys for all using (true);
```

**Step 2: Run this SQL in Supabase dashboard** (SQL Editor > New Query > paste > Run)

**Step 3: Write TypeScript types** (`src/types/index.ts`)

```typescript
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
```

**Step 4: Write browser Supabase client** (`src/lib/supabase.ts`)

```typescript
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
```

**Step 5: Write server Supabase client** (`src/lib/supabase-server.ts`)

```typescript
import { createClient } from "@supabase/supabase-js";

export function createServerClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );
}
```

**Step 6: Commit**

```bash
git add -A
git commit -m "feat: add Supabase schema, types, and client setup"
```

---

## Task 3: Backend Utilities

**Files:**
- Create: `src/lib/helius.ts`
- Create: `src/lib/dexscreener.ts`
- Create: `src/lib/sol-price.ts`
- Create: `src/lib/utils.ts`

**Step 1: Write Helius webhook parser** (`src/lib/helius.ts`)

```typescript
import { HeliusEnhancedTx } from "@/types";

export interface ParsedBuy {
  buyerWallet: string;
  solAmount: number;
  tokenMint: string;
  txSignature: string;
  timestamp: number;
}

export function parseWhaleBuy(tx: HeliusEnhancedTx): ParsedBuy | null {
  if (tx.type !== "SWAP") return null;

  const swap = tx.events?.swap;
  if (!swap) return null;

  // A buy = SOL goes in, token comes out
  if (!swap.nativeInput || !swap.tokenOutputs?.length) return null;

  const solAmount = parseInt(swap.nativeInput.amount) / 1e9;
  if (solAmount <= 0) return null;

  const tokenMint = swap.tokenOutputs[0].mint;
  const buyerWallet = tx.feePayer;

  return {
    buyerWallet,
    solAmount,
    tokenMint,
    txSignature: tx.signature,
    timestamp: tx.timestamp,
  };
}
```

**Step 2: Write DexScreener fetcher** (`src/lib/dexscreener.ts`)

```typescript
import { DexPair } from "@/types";

interface CacheEntry {
  data: DexPair;
  expiry: number;
}

const cache = new Map<string, CacheEntry>();
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

export async function getTokenData(
  address: string
): Promise<DexPair | null> {
  const cached = cache.get(address);
  if (cached && cached.expiry > Date.now()) return cached.data;

  try {
    const res = await fetch(
      `https://api.dexscreener.com/latest/dex/tokens/${address}`,
      { next: { revalidate: 300 } }
    );
    if (!res.ok) return null;

    const data = await res.json();
    // Find the highest-liquidity Solana pair
    const pair = data.pairs
      ?.filter((p: DexPair) => p.chainId === "solana")
      ?.sort((a: DexPair, b: DexPair) => (b.liquidity?.usd || 0) - (a.liquidity?.usd || 0))
      ?.[0];

    if (!pair) return null;

    cache.set(address, { data: pair, expiry: Date.now() + CACHE_TTL });
    return pair;
  } catch {
    return null;
  }
}

// Batch cleanup stale cache entries every 10 minutes
if (typeof setInterval !== "undefined") {
  setInterval(() => {
    const now = Date.now();
    for (const [key, entry] of cache) {
      if (entry.expiry < now) cache.delete(key);
    }
  }, 10 * 60 * 1000);
}
```

**Step 3: Write SOL price cache** (`src/lib/sol-price.ts`)

```typescript
let cachedPrice: number | null = null;
let lastFetch = 0;
const CACHE_TTL = 60_000; // 60 seconds

export async function getSolPrice(): Promise<number> {
  if (cachedPrice && Date.now() - lastFetch < CACHE_TTL) return cachedPrice;

  try {
    const res = await fetch(
      "https://api.jup.ag/price/v2?ids=So11111111111111111111111111111111111111112"
    );
    const data = await res.json();
    cachedPrice =
      parseFloat(data.data["So11111111111111111111111111111111111111112"]?.price) || 150;
    lastFetch = Date.now();
    return cachedPrice;
  } catch {
    return cachedPrice || 150; // fallback
  }
}
```

**Step 4: Write formatting utilities** (`src/lib/utils.ts`)

```typescript
export function shortenAddress(address: string, chars = 4): string {
  return `${address.slice(0, chars)}...${address.slice(-chars)}`;
}

export function formatUsd(amount: number): string {
  if (amount >= 1_000_000) return `$${(amount / 1_000_000).toFixed(2)}M`;
  if (amount >= 1_000) return `$${(amount / 1_000).toFixed(1)}K`;
  return `$${amount.toFixed(0)}`;
}

export function formatSol(amount: number): string {
  if (amount >= 1000) return `${(amount / 1000).toFixed(1)}K SOL`;
  return `${amount.toFixed(2)} SOL`;
}

export function timeAgo(date: string): string {
  const seconds = Math.floor(
    (Date.now() - new Date(date).getTime()) / 1000
  );
  if (seconds < 60) return `${seconds}s ago`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

export function getTimeRangeMs(range: string): number {
  const map: Record<string, number> = {
    "1h": 3_600_000,
    "6h": 21_600_000,
    "24h": 86_400_000,
    "7d": 604_800_000,
  };
  return map[range] || Infinity;
}

export function solscanTxUrl(signature: string): string {
  return `https://solscan.io/tx/${signature}`;
}

export function solscanAddressUrl(address: string): string {
  return `https://solscan.io/account/${address}`;
}

export function dexscreenerUrl(address: string): string {
  return `https://dexscreener.com/solana/${address}`;
}
```

**Step 5: Commit**

```bash
git add -A
git commit -m "feat: add Helius parser, DexScreener client, SOL price cache, and utils"
```

---

## Task 4: Webhook API Route

**Files:**
- Create: `src/app/api/webhook/route.ts`

**Step 1: Write the webhook handler**

```typescript
import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@/lib/supabase-server";
import { parseWhaleBuy } from "@/lib/helius";
import { getTokenData } from "@/lib/dexscreener";
import { getSolPrice } from "@/lib/sol-price";
import { HeliusEnhancedTx } from "@/types";

const MIN_BUY_USD = 1_000;
const MIN_MARKET_CAP = 1_000_000;

export async function POST(req: NextRequest) {
  // Verify webhook auth
  const authHeader = req.headers.get("authorization");
  if (authHeader !== `Bearer ${process.env.HELIUS_WEBHOOK_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let transactions: HeliusEnhancedTx[];
  try {
    transactions = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  if (!Array.isArray(transactions)) {
    return NextResponse.json({ error: "Expected array" }, { status: 400 });
  }

  const supabase = createServerClient();
  const solPrice = await getSolPrice();
  let processed = 0;

  for (const tx of transactions) {
    const parsed = parseWhaleBuy(tx);
    if (!parsed) continue;

    // Quick filter: check USD value before expensive API call
    const buyUsd = parsed.solAmount * solPrice;
    if (buyUsd < MIN_BUY_USD) continue;

    // Fetch token data from DexScreener (cached 5min)
    const tokenData = await getTokenData(parsed.tokenMint);
    if (!tokenData) continue;

    const marketCap = tokenData.marketCap || tokenData.fdv || 0;
    if (marketCap < MIN_MARKET_CAP) continue;

    // Upsert token info
    await supabase.from("tokens").upsert(
      {
        address: parsed.tokenMint,
        name: tokenData.baseToken.name,
        ticker: tokenData.baseToken.symbol,
        image_url: tokenData.info?.imageUrl || null,
        market_cap: marketCap,
        last_updated: new Date().toISOString(),
      },
      { onConflict: "address" }
    );

    // Insert whale buy (ignore duplicates via unique tx_signature)
    const { error } = await supabase.from("whale_buys").insert({
      token_address: parsed.tokenMint,
      buyer_wallet: parsed.buyerWallet,
      buy_amount_sol: parsed.solAmount,
      buy_amount_usd: buyUsd,
      market_cap: marketCap,
      tx_signature: parsed.txSignature,
    });

    if (!error) processed++;
  }

  return NextResponse.json({ processed });
}
```

**Step 2: Verify build**

```bash
cd /c/Users/rlisi/Desktop/whalet-tracker
npm run build
```

Expected: builds without errors (pages may warn about missing env vars, that's fine).

**Step 3: Commit**

```bash
git add -A
git commit -m "feat: add Helius webhook API route with whale buy detection"
```

---

## Task 5: App Layout + Header

**Files:**
- Modify: `src/app/layout.tsx`
- Create: `src/components/Header.tsx`
- Create: `public/whale-icon.svg`

**Step 1: Write whale icon SVG** (`public/whale-icon.svg`)

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none">
  <path d="M8 32c0-12 8-20 24-20s24 8 24 20-8 16-24 20C16 56 8 44 8 32z" fill="#3b82f6" opacity="0.9"/>
  <path d="M48 28c0 0 4-8 8-6s-2 10-4 12" stroke="#60a5fa" stroke-width="2" fill="none" stroke-linecap="round"/>
  <circle cx="22" cy="28" r="3" fill="#0a0e17"/>
  <path d="M12 36c8 4 24 4 36-2" stroke="#1e40af" stroke-width="1.5" fill="none" stroke-linecap="round"/>
</svg>
```

**Step 2: Write root layout** (`src/app/layout.tsx`)

```tsx
import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
});

export const metadata: Metadata = {
  title: "Whalet Tracker | Real-Time Solana Whale Intelligence",
  description:
    "Track whale buys on Solana in real-time. Monitor $1K+ purchases on PumpFun tokens above $1M market cap.",
  icons: { icon: "/whale-icon.svg" },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} ${jetbrainsMono.variable}`}>
      <body className="font-sans min-h-screen bg-bg antialiased">
        <Header />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          {children}
        </main>
      </body>
    </html>
  );
}
```

**Step 3: Write Header component** (`src/components/Header.tsx`)

```tsx
import Link from "next/link";

export default function Header() {
  return (
    <header className="sticky top-0 z-50 border-b border-border bg-bg/80 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-3 group">
            <div className="w-9 h-9 rounded-xl bg-whale-blue/10 flex items-center justify-center group-hover:bg-whale-blue/20 transition-colors">
              <img src="/whale-icon.svg" alt="" className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-white">
                Whalet
                <span className="text-whale-blue ml-0.5">Tracker</span>
              </h1>
            </div>
          </Link>

          <div className="flex items-center gap-2">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-whale-green/10 border border-whale-green/20">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-whale-green opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-whale-green" />
              </span>
              <span className="text-xs font-medium text-whale-green">
                Live
              </span>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
```

**Step 4: Commit**

```bash
git add -A
git commit -m "feat: add app layout with dark theme and header"
```

---

## Task 6: Homepage / Live Feed

**Files:**
- Modify: `src/app/page.tsx`
- Create: `src/components/LiveFeed.tsx`
- Create: `src/components/WhaleBuyCard.tsx`
- Create: `src/components/FilterBar.tsx`
- Create: `src/components/StatsBar.tsx`
- Create: `src/components/EmptyState.tsx`

**Step 1: Write EmptyState** (`src/components/EmptyState.tsx`)

```tsx
export default function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-24 text-center">
      <div className="w-16 h-16 rounded-2xl bg-whale-blue/10 flex items-center justify-center mb-4">
        <svg className="w-8 h-8 text-whale-blue/50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
      </div>
      <h3 className="text-lg font-semibold text-gray-300 mb-1">
        No whale activity yet
      </h3>
      <p className="text-sm text-gray-500 max-w-sm">
        Waiting for whale buys to come in. Large purchases on tokens above $1M
        market cap will appear here in real-time.
      </p>
    </div>
  );
}
```

**Step 2: Write WalletAddress** (`src/components/WalletAddress.tsx`)

```tsx
"use client";

import { useState } from "react";
import { shortenAddress } from "@/lib/utils";

interface Props {
  address: string;
  chars?: number;
  className?: string;
}

export default function WalletAddress({ address, chars = 4, className = "" }: Props) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    await navigator.clipboard.writeText(address);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <button
      onClick={copy}
      className={`font-mono text-sm hover:text-whale-blue transition-colors ${className}`}
      title={address}
    >
      {copied ? (
        <span className="text-whale-green">Copied!</span>
      ) : (
        shortenAddress(address, chars)
      )}
    </button>
  );
}
```

**Step 3: Write FilterBar** (`src/components/FilterBar.tsx`)

```tsx
"use client";

import { FilterState } from "@/types";

interface Props {
  filters: FilterState;
  onChange: (filters: FilterState) => void;
}

const TIME_OPTIONS = [
  { label: "1H", value: "1h" as const },
  { label: "6H", value: "6h" as const },
  { label: "24H", value: "24h" as const },
  { label: "7D", value: "7d" as const },
  { label: "All", value: "all" as const },
];

const BUY_OPTIONS = [
  { label: "$1K+", value: 1_000 },
  { label: "$5K+", value: 5_000 },
  { label: "$10K+", value: 10_000 },
  { label: "$50K+", value: 50_000 },
];

const MCAP_OPTIONS = [
  { label: "$1M+", value: 1_000_000 },
  { label: "$5M+", value: 5_000_000 },
  { label: "$10M+", value: 10_000_000 },
  { label: "$50M+", value: 50_000_000 },
];

export default function FilterBar({ filters, onChange }: Props) {
  return (
    <div className="flex flex-wrap items-center gap-6">
      {/* Time range */}
      <div className="flex items-center gap-1">
        <span className="text-xs text-gray-500 mr-2 uppercase tracking-wider font-medium">
          Time
        </span>
        <div className="flex rounded-lg border border-border overflow-hidden">
          {TIME_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              onClick={() => onChange({ ...filters, timeRange: opt.value })}
              className={`px-3 py-1.5 text-xs font-medium transition-all ${
                filters.timeRange === opt.value
                  ? "bg-whale-blue text-white"
                  : "text-gray-400 hover:text-white hover:bg-bg-surface-hover"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Min buy */}
      <div className="flex items-center gap-1">
        <span className="text-xs text-gray-500 mr-2 uppercase tracking-wider font-medium">
          Min Buy
        </span>
        <div className="flex rounded-lg border border-border overflow-hidden">
          {BUY_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              onClick={() => onChange({ ...filters, minBuyUsd: opt.value })}
              className={`px-3 py-1.5 text-xs font-medium transition-all ${
                filters.minBuyUsd === opt.value
                  ? "bg-whale-green/20 text-whale-green border-whale-green/30"
                  : "text-gray-400 hover:text-white hover:bg-bg-surface-hover"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Min market cap */}
      <div className="flex items-center gap-1">
        <span className="text-xs text-gray-500 mr-2 uppercase tracking-wider font-medium">
          Min MCap
        </span>
        <div className="flex rounded-lg border border-border overflow-hidden">
          {MCAP_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              onClick={() => onChange({ ...filters, minMarketCap: opt.value })}
              className={`px-3 py-1.5 text-xs font-medium transition-all ${
                filters.minMarketCap === opt.value
                  ? "bg-whale-gold/20 text-whale-gold"
                  : "text-gray-400 hover:text-white hover:bg-bg-surface-hover"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
```

**Step 4: Write StatsBar** (`src/components/StatsBar.tsx`)

```tsx
import { WhaleBuy } from "@/types";
import { formatUsd } from "@/lib/utils";

interface Props {
  buys: WhaleBuy[];
}

export default function StatsBar({ buys }: Props) {
  const totalVolume = buys.reduce((sum, b) => sum + b.buy_amount_usd, 0);
  const uniqueWhales = new Set(buys.map((b) => b.buyer_wallet)).size;
  const uniqueTokens = new Set(buys.map((b) => b.token_address)).size;
  const biggestBuy = buys.length > 0 ? Math.max(...buys.map((b) => b.buy_amount_usd)) : 0;

  const stats = [
    { label: "Whale Volume", value: formatUsd(totalVolume), color: "text-whale-green" },
    { label: "Unique Whales", value: uniqueWhales.toString(), color: "text-whale-blue" },
    { label: "Tokens Tracked", value: uniqueTokens.toString(), color: "text-whale-gold" },
    { label: "Biggest Buy", value: formatUsd(biggestBuy), color: "text-whale-green" },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      {stats.map((stat) => (
        <div
          key={stat.label}
          className="rounded-xl border border-border bg-bg-surface p-4"
        >
          <p className="text-xs text-gray-500 uppercase tracking-wider font-medium">
            {stat.label}
          </p>
          <p className={`text-xl font-bold mt-1 ${stat.color}`}>
            {stat.value}
          </p>
        </div>
      ))}
    </div>
  );
}
```

**Step 5: Write WhaleBuyCard** (`src/components/WhaleBuyCard.tsx`)

```tsx
import Link from "next/link";
import { WhaleBuy } from "@/types";
import { formatUsd, formatSol, timeAgo, solscanTxUrl } from "@/lib/utils";
import WalletAddress from "./WalletAddress";

interface Props {
  buy: WhaleBuy;
}

export default function WhaleBuyCard({ buy }: Props) {
  const token = buy.tokens;

  return (
    <div className="group relative rounded-xl border border-border bg-bg-surface hover:bg-bg-surface-hover hover:border-border-light transition-all duration-200">
      {/* Green accent line */}
      <div className="absolute left-0 top-0 bottom-0 w-0.5 rounded-l-xl bg-whale-green/60" />

      <div className="flex items-center gap-4 p-4">
        {/* Token image + info */}
        <Link
          href={`/token/${buy.token_address}`}
          className="flex items-center gap-3 min-w-0 flex-1"
        >
          <div className="relative flex-shrink-0">
            {token?.image_url ? (
              <img
                src={token.image_url}
                alt={token.name}
                className="w-10 h-10 rounded-full bg-bg-surface-hover"
              />
            ) : (
              <div className="w-10 h-10 rounded-full bg-whale-blue/10 flex items-center justify-center">
                <span className="text-sm font-bold text-whale-blue">
                  {token?.ticker?.charAt(0) || "?"}
                </span>
              </div>
            )}
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-white truncate">
                {token?.name || "Unknown"}
              </span>
              <span className="text-xs font-medium text-gray-500 bg-bg/50 px-1.5 py-0.5 rounded">
                ${token?.ticker || "???"}
              </span>
            </div>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="text-xs text-gray-500">
                MCap {formatUsd(buy.market_cap)}
              </span>
            </div>
          </div>
        </Link>

        {/* Buy amount */}
        <div className="text-right flex-shrink-0">
          <p className="text-lg font-bold text-whale-green">
            {formatUsd(buy.buy_amount_usd)}
          </p>
          <p className="text-xs text-gray-500 font-mono">
            {formatSol(buy.buy_amount_sol)}
          </p>
        </div>

        {/* Buyer wallet */}
        <div className="flex-shrink-0 hidden sm:block">
          <Link href={`/whale/${buy.buyer_wallet}`}>
            <WalletAddress
              address={buy.buyer_wallet}
              className="text-gray-400 hover:text-whale-blue"
            />
          </Link>
        </div>

        {/* Time + TX link */}
        <div className="flex-shrink-0 text-right min-w-[70px]">
          <a
            href={solscanTxUrl(buy.tx_signature)}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-gray-500 hover:text-whale-blue transition-colors"
          >
            {timeAgo(buy.created_at)}
            <span className="ml-1 opacity-0 group-hover:opacity-100 transition-opacity">
              &#8599;
            </span>
          </a>
        </div>
      </div>
    </div>
  );
}
```

**Step 6: Write LiveFeed** (`src/components/LiveFeed.tsx`)

```tsx
"use client";

import { useEffect, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { supabase } from "@/lib/supabase";
import { WhaleBuy, FilterState } from "@/types";
import { getTimeRangeMs } from "@/lib/utils";
import WhaleBuyCard from "./WhaleBuyCard";
import FilterBar from "./FilterBar";
import StatsBar from "./StatsBar";
import EmptyState from "./EmptyState";

export default function LiveFeed() {
  const [buys, setBuys] = useState<WhaleBuy[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState<FilterState>({
    minBuyUsd: 1_000,
    minMarketCap: 1_000_000,
    timeRange: "24h",
  });

  const fetchBuys = useCallback(async () => {
    const rangeMs = getTimeRangeMs(filters.timeRange);
    const since =
      rangeMs === Infinity
        ? undefined
        : new Date(Date.now() - rangeMs).toISOString();

    let query = supabase
      .from("whale_buys")
      .select("*, tokens(*)")
      .gte("buy_amount_usd", filters.minBuyUsd)
      .gte("market_cap", filters.minMarketCap)
      .order("created_at", { ascending: false })
      .limit(200);

    if (since) {
      query = query.gte("created_at", since);
    }

    const { data } = await query;
    if (data) setBuys(data);
    setLoading(false);
  }, [filters]);

  useEffect(() => {
    fetchBuys();
  }, [fetchBuys]);

  // Realtime subscription
  useEffect(() => {
    const channel = supabase
      .channel("whale_buys_realtime")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "whale_buys" },
        async (payload) => {
          // Fetch the full record with token join
          const { data } = await supabase
            .from("whale_buys")
            .select("*, tokens(*)")
            .eq("id", payload.new.id)
            .single();

          if (!data) return;

          // Apply client-side filters
          if (
            data.buy_amount_usd < filters.minBuyUsd ||
            data.market_cap < filters.minMarketCap
          ) {
            return;
          }

          setBuys((prev) => [data, ...prev].slice(0, 200));
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [filters]);

  return (
    <div className="space-y-6">
      <StatsBar buys={buys} />
      <FilterBar filters={filters} onChange={setFilters} />

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div
              key={i}
              className="h-[72px] rounded-xl bg-bg-surface animate-pulse border border-border"
            />
          ))}
        </div>
      ) : buys.length === 0 ? (
        <EmptyState />
      ) : (
        <div className="space-y-2">
          <AnimatePresence initial={false}>
            {buys.map((buy) => (
              <motion.div
                key={buy.id}
                initial={{ opacity: 0, y: -10, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.3, ease: "easeOut" }}
                layout
              >
                <WhaleBuyCard buy={buy} />
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
```

**Step 7: Write homepage** (`src/app/page.tsx`)

```tsx
import LiveFeed from "@/components/LiveFeed";

export default function Home() {
  return (
    <div>
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-white">
          Live Whale Feed
        </h2>
        <p className="text-sm text-gray-500 mt-1">
          Real-time $1K+ buys on Solana tokens above $1M market cap
        </p>
      </div>
      <LiveFeed />
    </div>
  );
}
```

**Step 8: Verify dev server**

```bash
cd /c/Users/rlisi/Desktop/whalet-tracker
npm run dev
```

Expected: opens on localhost:3000, shows the dark UI with empty state (no data yet).

**Step 9: Commit**

```bash
git add -A
git commit -m "feat: add live feed homepage with real-time whale buy cards and filters"
```

---

## Task 7: Token Detail Page

**Files:**
- Create: `src/app/token/[address]/page.tsx`
- Create: `src/components/WhaleTable.tsx`

**Step 1: Write WhaleTable** (`src/components/WhaleTable.tsx`)

```tsx
import Link from "next/link";
import { WhaleBuy } from "@/types";
import { formatUsd, formatSol, timeAgo, solscanTxUrl } from "@/lib/utils";
import WalletAddress from "./WalletAddress";

interface Props {
  buys: WhaleBuy[];
  showToken?: boolean;
}

export default function WhaleTable({ buys, showToken = false }: Props) {
  return (
    <div className="rounded-xl border border-border overflow-hidden">
      <table className="w-full">
        <thead>
          <tr className="border-b border-border bg-bg-surface">
            {showToken && (
              <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                Token
              </th>
            )}
            <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
              Wallet
            </th>
            <th className="text-right px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
              Amount
            </th>
            <th className="text-right px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
              MCap
            </th>
            <th className="text-right px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
              Time
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {buys.map((buy) => (
            <tr
              key={buy.id}
              className="hover:bg-bg-surface-hover transition-colors"
            >
              {showToken && (
                <td className="px-4 py-3">
                  <Link
                    href={`/token/${buy.token_address}`}
                    className="flex items-center gap-2 hover:text-whale-blue transition-colors"
                  >
                    {buy.tokens?.image_url ? (
                      <img
                        src={buy.tokens.image_url}
                        alt=""
                        className="w-6 h-6 rounded-full"
                      />
                    ) : (
                      <div className="w-6 h-6 rounded-full bg-whale-blue/10" />
                    )}
                    <span className="font-medium text-sm">
                      ${buy.tokens?.ticker || "???"}
                    </span>
                  </Link>
                </td>
              )}
              <td className="px-4 py-3">
                <Link href={`/whale/${buy.buyer_wallet}`}>
                  <WalletAddress
                    address={buy.buyer_wallet}
                    className="text-gray-400 hover:text-whale-blue"
                  />
                </Link>
              </td>
              <td className="px-4 py-3 text-right">
                <span className="text-whale-green font-semibold text-sm">
                  {formatUsd(buy.buy_amount_usd)}
                </span>
                <span className="block text-xs text-gray-500 font-mono">
                  {formatSol(buy.buy_amount_sol)}
                </span>
              </td>
              <td className="px-4 py-3 text-right text-sm text-gray-400">
                {formatUsd(buy.market_cap)}
              </td>
              <td className="px-4 py-3 text-right">
                <a
                  href={solscanTxUrl(buy.tx_signature)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-gray-500 hover:text-whale-blue transition-colors"
                >
                  {timeAgo(buy.created_at)} &#8599;
                </a>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
```

**Step 2: Write Token detail page** (`src/app/token/[address]/page.tsx`)

```tsx
import Link from "next/link";
import { createServerClient } from "@/lib/supabase-server";
import { formatUsd, dexscreenerUrl } from "@/lib/utils";
import WhaleTable from "@/components/WhaleTable";
import WalletAddress from "@/components/WalletAddress";

interface Props {
  params: Promise<{ address: string }>;
}

export default async function TokenPage({ params }: Props) {
  const { address } = await params;
  const supabase = createServerClient();

  const [{ data: token }, { data: buys }] = await Promise.all([
    supabase.from("tokens").select("*").eq("address", address).single(),
    supabase
      .from("whale_buys")
      .select("*, tokens(*)")
      .eq("token_address", address)
      .order("created_at", { ascending: false })
      .limit(500),
  ]);

  if (!token) {
    return (
      <div className="text-center py-20">
        <h2 className="text-xl font-bold text-gray-300">Token not found</h2>
        <Link href="/" className="text-whale-blue text-sm mt-2 inline-block">
          Back to feed
        </Link>
      </div>
    );
  }

  const totalVolume = (buys || []).reduce(
    (sum, b) => sum + b.buy_amount_usd,
    0
  );
  const uniqueWhales = new Set((buys || []).map((b) => b.buyer_wallet)).size;
  const biggestBuy =
    buys && buys.length > 0
      ? Math.max(...buys.map((b) => b.buy_amount_usd))
      : 0;

  return (
    <div>
      {/* Back link */}
      <Link
        href="/"
        className="text-sm text-gray-500 hover:text-white transition-colors mb-6 inline-flex items-center gap-1"
      >
        &#8592; Back to feed
      </Link>

      {/* Token header */}
      <div className="rounded-xl border border-border bg-bg-surface p-6 mb-6">
        <div className="flex items-center gap-4 mb-6">
          {token.image_url ? (
            <img
              src={token.image_url}
              alt={token.name}
              className="w-14 h-14 rounded-full"
            />
          ) : (
            <div className="w-14 h-14 rounded-full bg-whale-blue/10 flex items-center justify-center">
              <span className="text-xl font-bold text-whale-blue">
                {token.ticker.charAt(0)}
              </span>
            </div>
          )}
          <div>
            <h1 className="text-2xl font-bold text-white">{token.name}</h1>
            <div className="flex items-center gap-3 mt-1">
              <span className="text-sm font-medium text-gray-400">
                ${token.ticker}
              </span>
              <WalletAddress address={address} chars={6} className="text-gray-500" />
              <a
                href={dexscreenerUrl(address)}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-whale-blue hover:underline"
              >
                DexScreener &#8599;
              </a>
            </div>
          </div>
        </div>

        {/* Stats grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-lg bg-bg/50 p-3">
            <p className="text-xs text-gray-500 uppercase tracking-wider">
              Market Cap
            </p>
            <p className="text-lg font-bold text-white mt-1">
              {formatUsd(token.market_cap)}
            </p>
          </div>
          <div className="rounded-lg bg-bg/50 p-3">
            <p className="text-xs text-gray-500 uppercase tracking-wider">
              Whale Volume
            </p>
            <p className="text-lg font-bold text-whale-green mt-1">
              {formatUsd(totalVolume)}
            </p>
          </div>
          <div className="rounded-lg bg-bg/50 p-3">
            <p className="text-xs text-gray-500 uppercase tracking-wider">
              Unique Whales
            </p>
            <p className="text-lg font-bold text-whale-blue mt-1">
              {uniqueWhales}
            </p>
          </div>
          <div className="rounded-lg bg-bg/50 p-3">
            <p className="text-xs text-gray-500 uppercase tracking-wider">
              Biggest Buy
            </p>
            <p className="text-lg font-bold text-whale-gold mt-1">
              {formatUsd(biggestBuy)}
            </p>
          </div>
        </div>
      </div>

      {/* Whale buys table */}
      <h2 className="text-lg font-semibold text-white mb-4">
        Whale Activity ({buys?.length || 0})
      </h2>
      {buys && buys.length > 0 ? (
        <WhaleTable buys={buys} />
      ) : (
        <p className="text-gray-500 text-sm py-8 text-center">
          No whale buys recorded for this token yet.
        </p>
      )}
    </div>
  );
}
```

**Step 3: Commit**

```bash
git add -A
git commit -m "feat: add token detail page with whale activity table"
```

---

## Task 8: Whale Detail Page

**Files:**
- Create: `src/app/whale/[wallet]/page.tsx`

**Step 1: Write Whale profile page** (`src/app/whale/[wallet]/page.tsx`)

```tsx
import Link from "next/link";
import { createServerClient } from "@/lib/supabase-server";
import { formatUsd, solscanAddressUrl } from "@/lib/utils";
import WhaleTable from "@/components/WhaleTable";
import WalletAddress from "@/components/WalletAddress";

interface Props {
  params: Promise<{ wallet: string }>;
}

export default async function WhalePage({ params }: Props) {
  const { wallet } = await params;
  const supabase = createServerClient();

  const { data: buys } = await supabase
    .from("whale_buys")
    .select("*, tokens(*)")
    .eq("buyer_wallet", wallet)
    .order("created_at", { ascending: false })
    .limit(500);

  const totalVolume = (buys || []).reduce(
    (sum, b) => sum + b.buy_amount_usd,
    0
  );
  const uniqueTokens = new Set((buys || []).map((b) => b.token_address)).size;
  const biggestBuy =
    buys && buys.length > 0
      ? Math.max(...buys.map((b) => b.buy_amount_usd))
      : 0;

  return (
    <div>
      <Link
        href="/"
        className="text-sm text-gray-500 hover:text-white transition-colors mb-6 inline-flex items-center gap-1"
      >
        &#8592; Back to feed
      </Link>

      {/* Whale header */}
      <div className="rounded-xl border border-border bg-bg-surface p-6 mb-6">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-14 h-14 rounded-full bg-whale-gold/10 flex items-center justify-center">
            <svg
              className="w-7 h-7 text-whale-gold"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M17.657 18.657A8 8 0 016.343 7.343S7 9 9 10c0-2 .5-5 2.986-7C14 5 16.09 5.777 17.656 7.343A7.975 7.975 0 0120 13a7.975 7.975 0 01-2.343 5.657z"
              />
            </svg>
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">Whale Profile</h1>
            <div className="flex items-center gap-3 mt-1">
              <WalletAddress address={wallet} chars={8} className="text-gray-400 text-base" />
              <a
                href={solscanAddressUrl(wallet)}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-whale-blue hover:underline"
              >
                Solscan &#8599;
              </a>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-lg bg-bg/50 p-3">
            <p className="text-xs text-gray-500 uppercase tracking-wider">
              Total Volume
            </p>
            <p className="text-lg font-bold text-whale-green mt-1">
              {formatUsd(totalVolume)}
            </p>
          </div>
          <div className="rounded-lg bg-bg/50 p-3">
            <p className="text-xs text-gray-500 uppercase tracking-wider">
              Total Buys
            </p>
            <p className="text-lg font-bold text-white mt-1">
              {buys?.length || 0}
            </p>
          </div>
          <div className="rounded-lg bg-bg/50 p-3">
            <p className="text-xs text-gray-500 uppercase tracking-wider">
              Tokens Bought
            </p>
            <p className="text-lg font-bold text-whale-blue mt-1">
              {uniqueTokens}
            </p>
          </div>
          <div className="rounded-lg bg-bg/50 p-3">
            <p className="text-xs text-gray-500 uppercase tracking-wider">
              Biggest Buy
            </p>
            <p className="text-lg font-bold text-whale-gold mt-1">
              {formatUsd(biggestBuy)}
            </p>
          </div>
        </div>
      </div>

      {/* Activity table */}
      <h2 className="text-lg font-semibold text-white mb-4">
        Buy History ({buys?.length || 0})
      </h2>
      {buys && buys.length > 0 ? (
        <WhaleTable buys={buys} showToken />
      ) : (
        <p className="text-gray-500 text-sm py-8 text-center">
          No whale buys recorded for this wallet yet.
        </p>
      )}
    </div>
  );
}
```

**Step 2: Commit**

```bash
git add -A
git commit -m "feat: add whale profile page with buy history"
```

---

## Task 9: Deploy to Vercel + Helius Webhook Setup

**Step 1: Initialize git remote + push**

```bash
cd /c/Users/rlisi/Desktop/whalet-tracker
gh repo create whalet-tracker --public --source=. --push
```

**Step 2: Deploy to Vercel**

```bash
npx vercel --yes
```

Set environment variables in Vercel dashboard:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `HELIUS_WEBHOOK_SECRET` (generate a random string)

Then redeploy:

```bash
npx vercel --prod
```

**Step 3: Set up Helius webhook**

1. Go to https://dashboard.helius.dev/webhooks
2. Create new Enhanced webhook:
   - **URL:** `https://your-domain.vercel.app/api/webhook`
   - **Auth Header:** `Bearer <your-HELIUS_WEBHOOK_SECRET>`
   - **Transaction Types:** `SWAP`
   - **Account Addresses (optional):** Add Raydium AMM program `675kPX9MHTjS2zt1qfr1NYHuzeLXfQM9H24wFSUt1Mp8` and PumpFun program `6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P`
3. Save and test with "Send Test"

**Step 4: Verify end-to-end**

- Visit deployed URL
- Check Vercel function logs for incoming webhook data
- Confirm whale buys appear in Supabase `whale_buys` table
- Confirm live feed updates in the browser

**Step 5: Final commit**

```bash
git add -A
git commit -m "feat: deployment configuration and documentation"
git push
```
