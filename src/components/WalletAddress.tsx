"use client";

import { useState } from "react";
import { shortenAddress } from "@/lib/utils";

interface Props {
  address: string;
  chars?: number;
  className?: string;
}

export default function WalletAddress({ address, chars = 4, className = "" }: Props) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    await navigator.clipboard.writeText(address);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <button
      onClick={copy}
      className={`font-mono text-sm hover:text-whale-blue transition-colors ${className}`}
      title={address}
    >
      {copied ? (
        <span className="text-whale-green">Copied!</span>
      ) : (
        shortenAddress(address, chars)
      )}
    </button>
  );
}
