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
