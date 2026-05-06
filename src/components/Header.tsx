import Link from "next/link";

export default function Header() {
  return (
    <header className="relative sticky top-0 z-50 border-b border-border/50 bg-bg/80 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-3 group">
            <div className="w-9 h-9 rounded-xl bg-whale-blue/10 flex items-center justify-center group-hover:bg-whale-blue/20 transition-colors">
              <img src="/whale-icon.svg" alt="" className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-white">
                Whalet
                <span className="text-whale-blue ml-0.5">Tracker</span>
              </h1>
            </div>
          </Link>

          <div className="flex items-center gap-2">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-whale-green/10 border border-whale-green/20">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-whale-green opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-whale-green" />
              </span>
              <span className="text-xs font-medium text-whale-green">
                Live
              </span>
            </div>
          </div>
        </div>
      </div>
      {/* Gradient accent line */}
      <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-whale-blue/50 to-transparent" />
    </header>
  );
}
