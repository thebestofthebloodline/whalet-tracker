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
      ?.sort(
        (a: DexPair, b: DexPair) =>
          (b.liquidity?.usd || 0) - (a.liquidity?.usd || 0)
      )?.[0];

    if (!pair) return null;

    cache.set(address, { data: pair, expiry: Date.now() + CACHE_TTL });
    return pair;
  } catch {
    return null;
  }
}
