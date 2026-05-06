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
