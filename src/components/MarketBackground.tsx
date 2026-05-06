"use client";

export default function MarketBackground() {
  return (
    <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
      {/* Base gradient with depth */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#0a0e17] via-[#0d1322] to-[#080b12]" />

      {/* Radial vignette overlay */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 80% 60% at 50% 50%, transparent 0%, #0a0e17 100%)",
        }}
      />

      {/* Grid pattern */}
      <div
        className="absolute inset-0 opacity-[0.035]"
        style={{
          backgroundImage: `
            linear-gradient(rgba(59,130,246,0.4) 1px, transparent 1px),
            linear-gradient(90deg, rgba(59,130,246,0.4) 1px, transparent 1px)
          `,
          backgroundSize: "64px 64px",
        }}
      />

      {/* Secondary finer grid */}
      <div
        className="absolute inset-0 opacity-[0.015]"
        style={{
          backgroundImage: `
            linear-gradient(rgba(59,130,246,0.3) 1px, transparent 1px),
            linear-gradient(90deg, rgba(59,130,246,0.3) 1px, transparent 1px)
          `,
          backgroundSize: "16px 16px",
        }}
      />

      {/* Grid intersection dots */}
      <div
        className="absolute inset-0 opacity-[0.06]"
        style={{
          backgroundImage:
            "radial-gradient(circle 1.5px at center, rgba(59,130,246,0.5) 0%, transparent 100%)",
          backgroundSize: "64px 64px",
        }}
      />

      {/* Large floating orb: blue, top-left */}
      <div className="absolute -top-32 -left-32 w-[500px] h-[500px] rounded-full bg-whale-blue/[0.04] blur-[120px] animate-float-slow" />

      {/* Large floating orb: green, bottom-right */}
      <div
        className="absolute -bottom-40 -right-40 w-[450px] h-[450px] rounded-full bg-whale-green/[0.035] blur-[120px] animate-float-slow"
        style={{ animationDelay: "3s", animationDirection: "reverse" }}
      />

      {/* Medium orb: blue-purple, center */}
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full blur-[180px] animate-float-drift"
        style={{
          background:
            "radial-gradient(circle, rgba(59,130,246,0.03) 0%, rgba(99,102,241,0.02) 50%, transparent 70%)",
        }}
      />

      {/* Small accent orb: green glow, mid-left */}
      <div
        className="absolute top-1/3 left-1/4 w-[250px] h-[250px] rounded-full bg-whale-green/[0.025] blur-[100px] animate-float-drift"
        style={{ animationDelay: "5s" }}
      />

      {/* Small accent orb: blue glow, top-right */}
      <div
        className="absolute top-1/5 right-1/4 w-[200px] h-[200px] rounded-full bg-whale-blue/[0.03] blur-[80px] animate-float-slow"
        style={{ animationDelay: "7s" }}
      />

      {/* Horizontal gradient line / scanline accent */}
      <div
        className="absolute top-[40%] left-0 right-0 h-px opacity-[0.06] animate-scanline"
        style={{
          background:
            "linear-gradient(90deg, transparent 0%, rgba(59,130,246,0.4) 20%, rgba(16,185,129,0.3) 50%, rgba(59,130,246,0.4) 80%, transparent 100%)",
        }}
      />

      {/* SVG wave chart line */}
      <svg
        className="absolute bottom-[15%] left-0 w-full h-32 opacity-[0.04] animate-wave-drift"
        viewBox="0 0 1440 128"
        preserveAspectRatio="none"
        fill="none"
      >
        <path
          d="M0 80 C120 40, 240 100, 360 60 C480 20, 600 90, 720 50 C840 10, 960 80, 1080 45 C1200 10, 1320 70, 1440 40"
          stroke="url(#wave-gradient)"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <defs>
          <linearGradient id="wave-gradient" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="rgba(59,130,246,0)" />
            <stop offset="20%" stopColor="rgba(59,130,246,0.6)" />
            <stop offset="50%" stopColor="rgba(16,185,129,0.5)" />
            <stop offset="80%" stopColor="rgba(59,130,246,0.6)" />
            <stop offset="100%" stopColor="rgba(59,130,246,0)" />
          </linearGradient>
        </defs>
      </svg>

      {/* Second wave line, offset */}
      <svg
        className="absolute bottom-[12%] left-0 w-full h-32 opacity-[0.025] animate-wave-drift"
        style={{ animationDelay: "4s", animationDirection: "reverse" }}
        viewBox="0 0 1440 128"
        preserveAspectRatio="none"
        fill="none"
      >
        <path
          d="M0 60 C160 90, 320 30, 480 70 C640 110, 800 20, 960 65 C1120 110, 1280 35, 1440 70"
          stroke="url(#wave-gradient-2)"
          strokeWidth="1"
          strokeLinecap="round"
        />
        <defs>
          <linearGradient id="wave-gradient-2" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="rgba(16,185,129,0)" />
            <stop offset="30%" stopColor="rgba(16,185,129,0.4)" />
            <stop offset="70%" stopColor="rgba(59,130,246,0.3)" />
            <stop offset="100%" stopColor="rgba(16,185,129,0)" />
          </linearGradient>
        </defs>
      </svg>

      {/* Noise texture overlay for grain */}
      <div
        className="absolute inset-0 opacity-[0.02]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='1'/%3E%3C/svg%3E")`,
          backgroundSize: "128px 128px",
        }}
      />
    </div>
  );
}
