"use client";

import { FilterState } from "@/types";

interface Props {
  filters: FilterState;
  onChange: (filters: FilterState) => void;
}

const TIME_OPTIONS = [
  { label: "1H", value: "1h" as const },
  { label: "6H", value: "6h" as const },
  { label: "24H", value: "24h" as const },
  { label: "7D", value: "7d" as const },
  { label: "All", value: "all" as const },
];

const BUY_OPTIONS = [
  { label: "$500+", value: 500 },
  { label: "$1K+", value: 1_000 },
  { label: "$5K+", value: 5_000 },
  { label: "$10K+", value: 10_000 },
  { label: "$25K+", value: 25_000 },
  { label: "$50K+", value: 50_000 },
];

const MCAP_OPTIONS = [
  { label: "$100K+", value: 100_000 },
  { label: "$500K+", value: 500_000 },
  { label: "$1M+", value: 1_000_000 },
  { label: "$5M+", value: 5_000_000 },
  { label: "$10M+", value: 10_000_000 },
  { label: "$50M+", value: 50_000_000 },
];

export default function FilterBar({ filters, onChange }: Props) {
  return (
    <div className="flex flex-wrap items-center gap-6">
      {/* Time range */}
      <div className="flex items-center gap-1">
        <span className="text-xs text-gray-500 mr-2 uppercase tracking-wider font-medium">
          Time
        </span>
        <div className="flex rounded-lg border border-border overflow-hidden">
          {TIME_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              onClick={() => onChange({ ...filters, timeRange: opt.value })}
              className={`px-3 py-1.5 text-xs font-medium transition-all ${
                filters.timeRange === opt.value
                  ? "bg-whale-blue text-white"
                  : "text-gray-400 hover:text-white hover:bg-bg-surface-hover"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Min buy */}
      <div className="flex items-center gap-1">
        <span className="text-xs text-gray-500 mr-2 uppercase tracking-wider font-medium">
          Min Buy
        </span>
        <div className="flex rounded-lg border border-border overflow-hidden">
          {BUY_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              onClick={() => onChange({ ...filters, minBuyUsd: opt.value })}
              className={`px-3 py-1.5 text-xs font-medium transition-all ${
                filters.minBuyUsd === opt.value
                  ? "bg-whale-green/20 text-whale-green border-whale-green/30"
                  : "text-gray-400 hover:text-white hover:bg-bg-surface-hover"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Min market cap */}
      <div className="flex items-center gap-1">
        <span className="text-xs text-gray-500 mr-2 uppercase tracking-wider font-medium">
          Min MCap
        </span>
        <div className="flex rounded-lg border border-border overflow-hidden">
          {MCAP_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              onClick={() => onChange({ ...filters, minMarketCap: opt.value })}
              className={`px-3 py-1.5 text-xs font-medium transition-all ${
                filters.minMarketCap === opt.value
                  ? "bg-whale-gold/20 text-whale-gold"
                  : "text-gray-400 hover:text-white hover:bg-bg-surface-hover"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
