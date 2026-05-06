"use client";

import { useEffect, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { supabase } from "@/lib/supabase";
import { WhaleBuy, FilterState } from "@/types";
import { getTimeRangeMs } from "@/lib/utils";
import WhaleBuyCard from "./WhaleBuyCard";
import FilterBar from "./FilterBar";
import StatsBar from "./StatsBar";
import EmptyState from "./EmptyState";

export default function LiveFeed() {
  const [buys, setBuys] = useState<WhaleBuy[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState<FilterState>({
    minBuyUsd: 1_000,
    minMarketCap: 1_000_000,
    timeRange: "24h",
  });

  const fetchBuys = useCallback(async () => {
    const rangeMs = getTimeRangeMs(filters.timeRange);
    const since =
      rangeMs === Infinity
        ? undefined
        : new Date(Date.now() - rangeMs).toISOString();

    let query = supabase
      .from("whale_buys")
      .select("*, tokens(*)")
      .gte("buy_amount_usd", filters.minBuyUsd)
      .gte("market_cap", filters.minMarketCap)
      .order("created_at", { ascending: false })
      .limit(200);

    if (since) {
      query = query.gte("created_at", since);
    }

    const { data } = await query;
    if (data) setBuys(data);
    setLoading(false);
  }, [filters]);

  useEffect(() => {
    fetchBuys();
  }, [fetchBuys]);

  // Realtime subscription
  useEffect(() => {
    const channel = supabase
      .channel("whale_buys_realtime")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "whale_buys" },
        async (payload) => {
          // Fetch the full record with token join
          const { data } = await supabase
            .from("whale_buys")
            .select("*, tokens(*)")
            .eq("id", payload.new.id)
            .single();

          if (!data) return;

          // Apply client-side filters
          if (
            data.buy_amount_usd < filters.minBuyUsd ||
            data.market_cap < filters.minMarketCap
          ) {
            return;
          }

          setBuys((prev) => [data, ...prev].slice(0, 200));
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [filters]);

  return (
    <div className="space-y-6">
      <StatsBar buys={buys} />
      <FilterBar filters={filters} onChange={setFilters} />

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div
              key={i}
              className="h-[72px] rounded-xl bg-bg-surface animate-pulse border border-border"
            />
          ))}
        </div>
      ) : buys.length === 0 ? (
        <EmptyState />
      ) : (
        <div className="space-y-2">
          <AnimatePresence initial={false}>
            {buys.map((buy) => (
              <motion.div
                key={buy.id}
                initial={{ opacity: 0, y: -10, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.3, ease: "easeOut" }}
                layout
              >
                <WhaleBuyCard buy={buy} />
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
