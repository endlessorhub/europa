import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import type { Asset } from "@europa/types"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatTickerTitle(ticker: Asset) {
  const title = `${ticker.baseAsset}/${ticker.quoteAsset}`;
  return title.toUpperCase();
}