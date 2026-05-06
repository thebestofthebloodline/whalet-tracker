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
