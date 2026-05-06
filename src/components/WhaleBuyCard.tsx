import Link from "next/link";
import { WhaleBuy } from "@/types";
import { formatUsd, formatSol, timeAgo, solscanTxUrl } from "@/lib/utils";
import WalletAddress from "./WalletAddress";

interface Props {
  buy: WhaleBuy;
}

function isRecent(date: string): boolean {
  return Date.now() - new Date(date).getTime() < 5 * 60 * 1000;
}

function getBuyTier(usd: number): string {
  if (usd >= 50_000) return "border-whale-gold/40 hover:border-whale-gold/60";
  if (usd >= 10_000) return "border-whale-green/30 hover:border-whale-green/50";
  return "border-border hover:border-border-light";
}

export default function WhaleBuyCard({ buy }: Props) {
  const token = buy.tokens;
  const recent = isRecent(buy.created_at);
  const tierClass = getBuyTier(buy.buy_amount_usd);

  return (
    <div className={`group relative rounded-xl border bg-bg-surface hover:bg-bg-surface-hover transition-all duration-200 ${tierClass}`}>
      {/* Green accent line */}
      <div className="absolute left-0 top-0 bottom-0 w-0.5 rounded-l-xl bg-gradient-to-b from-whale-green via-whale-green/60 to-transparent" />

      {/* Subtle gradient overlay for big buys */}
      {buy.buy_amount_usd >= 10_000 && (
        <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-whale-green/[0.03] to-transparent pointer-events-none" />
      )}

      <div className="relative flex items-center gap-4 p-4">
        {/* Recent indicator */}
        {recent && (
          <div className="absolute top-2 right-2">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-whale-green opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-whale-green" />
            </span>
          </div>
        )}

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
                className="w-10 h-10 rounded-full bg-bg-surface-hover ring-1 ring-border"
              />
            ) : (
              <div className="w-10 h-10 rounded-full bg-whale-blue/10 flex items-center justify-center ring-1 ring-whale-blue/20">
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
              {buy.buy_amount_usd >= 50_000 && (
                <span className="text-[10px] font-bold text-whale-gold bg-whale-gold/10 px-1.5 py-0.5 rounded">
                  MEGA
                </span>
              )}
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
          <p className={`text-lg font-bold ${buy.buy_amount_usd >= 10_000 ? 'text-whale-green drop-shadow-[0_0_8px_rgba(16,185,129,0.3)]' : 'text-whale-green'}`}>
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
