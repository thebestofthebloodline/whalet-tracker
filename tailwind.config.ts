import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        bg: {
          DEFAULT: "#0a0e17",
          surface: "#111827",
          "surface-hover": "#1a2235",
        },
        border: {
          DEFAULT: "#1f2937",
          light: "#374151",
        },
        whale: {
          green: "#10b981",
          blue: "#3b82f6",
          gold: "#f59e0b",
          red: "#ef4444",
        },
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "Fira Code", "monospace"],
      },
      animation: {
        "fade-in": "fadeIn 0.4s ease-out",
        "slide-in": "slideIn 0.3s ease-out",
        pulse: "pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "float-slow": "floatSlow 12s ease-in-out infinite",
        "float-drift": "floatDrift 18s ease-in-out infinite",
        scanline: "scanline 8s ease-in-out infinite",
        "wave-drift": "waveDrift 20s ease-in-out infinite",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: "0", transform: "translateY(-8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        slideIn: {
          "0%": { opacity: "0", transform: "translateX(-12px)" },
          "100%": { opacity: "1", transform: "translateX(0)" },
        },
        floatSlow: {
          "0%, 100%": { transform: "translate(0, 0) scale(1)" },
          "33%": { transform: "translate(15px, -20px) scale(1.03)" },
          "66%": { transform: "translate(-10px, 15px) scale(0.97)" },
        },
        floatDrift: {
          "0%, 100%": { transform: "translate(-50%, -50%) scale(1)", opacity: "1" },
          "25%": { transform: "translate(-45%, -55%) scale(1.05)", opacity: "0.8" },
          "50%": { transform: "translate(-55%, -48%) scale(0.95)", opacity: "1" },
          "75%": { transform: "translate(-48%, -52%) scale(1.02)", opacity: "0.9" },
        },
        scanline: {
          "0%, 100%": { opacity: "0", transform: "translateY(0)" },
          "10%": { opacity: "0.06" },
          "50%": { opacity: "0.04", transform: "translateY(60px)" },
          "90%": { opacity: "0.06" },
        },
        waveDrift: {
          "0%": { transform: "translateX(0)" },
          "50%": { transform: "translateX(-30px)" },
          "100%": { transform: "translateX(0)" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
