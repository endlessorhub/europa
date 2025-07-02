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

export const FIAT_CURRENCIES = [
  "USD", "EUR", "GBP", "JPY", "CNY", "AUD", "CAD", "CHF", "HKD", "NZD", "SEK", "KRW", "SGD", "NOK", "MXN", "INR", "RUB", "ZAR", "TRY", "BRL", "TWD", "DKK", "PLN", "THB", "IDR", "HUF", "CZK", "ILS", "CLP", "PHP", "AED", "COP", "SAR", "MYR", "RON"
]