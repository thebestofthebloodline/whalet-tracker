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
      parseFloat(
        data.data["So11111111111111111111111111111111111111112"]?.price
      ) || 150;
    lastFetch = Date.now();
    return cachedPrice;
  } catch {
    return cachedPrice || 150; // fallback
  }
}
