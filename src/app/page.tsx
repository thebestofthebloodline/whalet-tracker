import LiveFeed from "@/components/LiveFeed";

export const dynamic = "force-dynamic";

export default function Home() {
  return (
    <div>
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-white">
          Live Whale Feed
        </h2>
        <p className="text-sm text-gray-500 mt-1">
          Real-time $1K+ buys on Solana tokens above $1M market cap
        </p>
      </div>
      <LiveFeed />
    </div>
  );
}
