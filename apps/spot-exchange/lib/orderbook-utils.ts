import { OrderbookEntry, Side } from "@europa/types";

/**
 * Merges incoming orderbook data with existing data
 * @param existingEntries - Current orderbook entries
 * @param newEntries - New entries to merge (amount = 0 means remove)
 * @param side - Whether this is for buy (bids) or sell (asks) side
 * @param maxSize - Maximum number of entries to keep
 * @returns Merged and sorted orderbook entries with cumulative totals
 */
export function mergeOrderbookData(
  existingEntries: OrderbookEntry[],
  newEntries: OrderbookEntry[],
  side: Side,
  maxSize: number = 50
): OrderbookEntry[] {
  if (newEntries.length === 0) {
    const result = existingEntries.slice(0, maxSize);
    // Recalculate cumulative totals even when no new entries
    let cumulative = 0;
    result.forEach(entry => {
      cumulative += entry.amount;
      entry.total = cumulative;
    });
    return result;
  }

  const priceMap = new Map<number, OrderbookEntry>();

  // Add existing entries to the map
  existingEntries.forEach(entry => {
    priceMap.set(entry.price, entry);
  });

  // Process new entries
  newEntries.forEach(entry => {
    if (entry.amount > 0) {
      // Add or update entry
      priceMap.set(entry.price, entry);
    } else {
      // Remove entry (amount = 0 means remove in orderbook updates)
      priceMap.delete(entry.price);
    }
  });

  const result = Array.from(priceMap.values());
  
  // Sort: bids (buy) descending by price, asks (sell) ascending by price
  result.sort((a, b) => side === Side.BUY ? b.price - a.price : a.price - b.price);

  // Limit to maxSize
  const limitedResult = result.slice(0, maxSize);
  
  // Calculate cumulative totals
  let cumulative = 0;
  limitedResult.forEach(entry => {
    cumulative += entry.amount;
    entry.total = cumulative;
  });

  return limitedResult;
} 