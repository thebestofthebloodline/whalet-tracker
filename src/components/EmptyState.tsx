export default function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-24 text-center">
      <div className="w-16 h-16 rounded-2xl bg-whale-blue/10 flex items-center justify-center mb-4">
        <svg className="w-8 h-8 text-whale-blue/50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
      </div>
      <h3 className="text-lg font-semibold text-gray-300 mb-1">
        No whale activity yet
      </h3>
      <p className="text-sm text-gray-500 max-w-sm">
        Waiting for whale buys to come in. Large purchases on tokens above $1M
        market cap will appear here in real-time.
      </p>
    </div>
  );
}
