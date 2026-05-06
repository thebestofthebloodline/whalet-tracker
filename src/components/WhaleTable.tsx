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
