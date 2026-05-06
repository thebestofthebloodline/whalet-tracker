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
