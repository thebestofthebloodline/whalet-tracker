import { HeliusEnhancedTx } from "@/types";

export interface ParsedBuy {
  buyerWallet: string;
  solAmount: number;
  tokenMint: string;
  txSignature: string;
  timestamp: number;
}

export function parseWhaleBuy(tx: HeliusEnhancedTx): ParsedBuy | null {
  if (tx.type !== "SWAP") return null;

  const swap = tx.events?.swap;
  if (!swap) return null;

  // A buy = SOL goes in, token comes out
  if (!swap.nativeInput || !swap.tokenOutputs?.length) return null;

  const solAmount = parseInt(swap.nativeInput.amount) / 1e9;
  if (solAmount <= 0) return null;

  const tokenMint = swap.tokenOutputs[0].mint;
  const buyerWallet = tx.feePayer;

  return {
    buyerWallet,
    solAmount,
    tokenMint,
    txSignature: tx.signature,
    timestamp: tx.timestamp,
  };
}
