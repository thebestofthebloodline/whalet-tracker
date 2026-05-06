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
