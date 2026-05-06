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
    {
      label: "Whale Volume",
      value: formatUsd(totalVolume),
      color: "text-whale-green",
      gradient: "from-whale-green/20 to-transparent",
      borderColor: "border-whale-green/20",
      icon: "M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
    },
    {
      label: "Unique Whales",
      value: uniqueWhales.toLocaleString(),
      color: "text-whale-blue",
      gradient: "from-whale-blue/20 to-transparent",
      borderColor: "border-whale-blue/20",
      icon: "M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
    },
    {
      label: "Tokens Tracked",
      value: uniqueTokens.toLocaleString(),
      color: "text-whale-gold",
      gradient: "from-whale-gold/20 to-transparent",
      borderColor: "border-whale-gold/20",
      icon: "M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
    },
    {
      label: "Biggest Buy",
      value: formatUsd(biggestBuy),
      color: "text-whale-green",
      gradient: "from-whale-green/20 to-transparent",
      borderColor: "border-whale-green/20",
      icon: "M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      {stats.map((stat) => (
        <div
          key={stat.label}
          className={`relative overflow-hidden rounded-xl border ${stat.borderColor} bg-bg-surface p-4 group hover:border-opacity-50 transition-all duration-300`}
        >
          {/* Gradient accent */}
          <div className={`absolute inset-0 bg-gradient-to-br ${stat.gradient} opacity-50`} />

          {/* Content */}
          <div className="relative">
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs text-gray-500 uppercase tracking-wider font-medium">
                {stat.label}
              </p>
              <svg className={`w-4 h-4 ${stat.color} opacity-40`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d={stat.icon} />
              </svg>
            </div>
            <p className={`text-2xl font-bold ${stat.color}`}>
              {stat.value}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}
