import { mergeOrderbookData } from '../orderbook-utils';
import { OrderbookEntry, Side } from '@europa/types';

/**
 * Helper function to create orderbook entries for testing
 */
function createEntry(price: number, amount: number, side: Side = Side.BUY): OrderbookEntry {
  return {
    price,
    amount,
    total: 0, // Will be calculated by mergeOrderbookData
    side,
    timestamp: Date.now(),
  };
}

describe('mergeOrderbookData', () => {
  describe('Empty scenarios', () => {
    it('should return empty array when both existing and new entries are empty', () => {
      const result = mergeOrderbookData([], [], Side.BUY, 10);
      expect(result).toEqual([]);
    });

    it('should return existing entries when new entries are empty', () => {
      const existing = [createEntry(100, 5), createEntry(99, 3)];
      const result = mergeOrderbookData(existing, [], Side.BUY, 10);
      
      expect(result).toHaveLength(2);
      expect(result[0]).toMatchObject({ price: 100, amount: 5, total: 5 });
      expect(result[1]).toMatchObject({ price: 99, amount: 3, total: 8 });
    });

    it('should return new entries when existing entries are empty', () => {
      const newEntries = [createEntry(100, 5), createEntry(99, 3)];
      const result = mergeOrderbookData([], newEntries, Side.BUY, 10);
      
      expect(result).toHaveLength(2);
      expect(result[0]).toMatchObject({ price: 100, amount: 5, total: 5 });
      expect(result[1]).toMatchObject({ price: 99, amount: 3, total: 8 });
    });
  });

  describe('Sorting behavior', () => {
    it('should sort bids (BUY) in descending order by price', () => {
      const entries = [
        createEntry(99, 3),
        createEntry(101, 2),
        createEntry(100, 5),
      ];
      const result = mergeOrderbookData([], entries, Side.BUY, 10);
      
      expect(result.map(e => e.price)).toEqual([101, 100, 99]);
      expect(result.map(e => e.total)).toEqual([2, 7, 10]);
    });

    it('should sort asks (SELL) in ascending order by price', () => {
      const entries = [
        createEntry(99, 3),
        createEntry(101, 2),
        createEntry(100, 5),
      ];
      const result = mergeOrderbookData([], entries, Side.SELL, 10);
      
      expect(result.map(e => e.price)).toEqual([99, 100, 101]);
      expect(result.map(e => e.total)).toEqual([3, 8, 10]);
    });
  });

  describe('Cumulative total calculation', () => {
    it('should calculate cumulative totals correctly for bids', () => {
      const entries = [
        createEntry(101, 2), // Best bid
        createEntry(100, 5),
        createEntry(99, 3),  // Worst bid
      ];
      const result = mergeOrderbookData([], entries, Side.BUY, 10);
      
      expect(result).toHaveLength(3);
      expect(result[0]).toMatchObject({ price: 101, amount: 2, total: 2 });
      expect(result[1]).toMatchObject({ price: 100, amount: 5, total: 7 });
      expect(result[2]).toMatchObject({ price: 99, amount: 3, total: 10 });
    });

    it('should calculate cumulative totals correctly for asks', () => {
      const entries = [
        createEntry(99, 3),  // Best ask
        createEntry(100, 5),
        createEntry(101, 2), // Worst ask
      ];
      const result = mergeOrderbookData([], entries, Side.SELL, 10);
      
      expect(result).toHaveLength(3);
      expect(result[0]).toMatchObject({ price: 99, amount: 3, total: 3 });
      expect(result[1]).toMatchObject({ price: 100, amount: 5, total: 8 });
      expect(result[2]).toMatchObject({ price: 101, amount: 2, total: 10 });
    });
  });

  describe('Update scenarios', () => {
    it('should update existing price level with new amount', () => {
      const existing = [createEntry(100, 5), createEntry(99, 3)];
      const newEntries = [createEntry(100, 8)]; // Update price 100
      
      const result = mergeOrderbookData(existing, newEntries, Side.BUY, 10);
      
      expect(result).toHaveLength(2);
      expect(result[0]).toMatchObject({ price: 100, amount: 8, total: 8 });
      expect(result[1]).toMatchObject({ price: 99, amount: 3, total: 11 });
    });

    it('should add new price levels', () => {
      const existing = [createEntry(100, 5), createEntry(99, 3)];
      const newEntries = [createEntry(101, 2), createEntry(98, 4)];
      
      const result = mergeOrderbookData(existing, newEntries, Side.BUY, 10);
      
      expect(result).toHaveLength(4);
      expect(result.map(e => e.price)).toEqual([101, 100, 99, 98]);
      expect(result.map(e => e.amount)).toEqual([2, 5, 3, 4]);
      expect(result.map(e => e.total)).toEqual([2, 7, 10, 14]);
    });

    it('should remove price levels when amount is 0', () => {
      const existing = [createEntry(100, 5), createEntry(99, 3), createEntry(98, 2)];
      const newEntries = [createEntry(99, 0)]; // Remove price 99
      
      const result = mergeOrderbookData(existing, newEntries, Side.BUY, 10);
      
      expect(result).toHaveLength(2);
      expect(result.map(e => e.price)).toEqual([100, 98]);
      expect(result.map(e => e.total)).toEqual([5, 7]);
    });

    it('should handle multiple updates in single merge', () => {
      const existing = [
        createEntry(102, 1),
        createEntry(100, 5),
        createEntry(99, 3),
        createEntry(98, 2),
      ];
      const newEntries = [
        createEntry(103, 2),    // Add new level
        createEntry(100, 8),    // Update existing
        createEntry(99, 0),     // Remove level
        createEntry(97, 1),     // Add new level
      ];
      
      const result = mergeOrderbookData(existing, newEntries, Side.BUY, 10);
      
      expect(result).toHaveLength(5);
      expect(result.map(e => e.price)).toEqual([103, 102, 100, 98, 97]);
      expect(result.map(e => e.amount)).toEqual([2, 1, 8, 2, 1]);
      expect(result.map(e => e.total)).toEqual([2, 3, 11, 13, 14]);
    });
  });

  describe('Max size limiting', () => {
    it('should limit results to maxSize', () => {
      const entries = Array.from({ length: 10 }, (_, i) => createEntry(100 - i, 1));
      const result = mergeOrderbookData([], entries, Side.BUY, 5);
      
      expect(result).toHaveLength(5);
      expect(result.map(e => e.price)).toEqual([100, 99, 98, 97, 96]);
    });

    it('should keep best prices when limiting (bids)', () => {
      const entries = [
        createEntry(105, 1), // Best
        createEntry(103, 1),
        createEntry(101, 1),
        createEntry(99, 1),
        createEntry(97, 1),  // Worst
      ];
      const result = mergeOrderbookData([], entries, Side.BUY, 3);
      
      expect(result).toHaveLength(3);
      expect(result.map(e => e.price)).toEqual([105, 103, 101]);
    });

    it('should keep best prices when limiting (asks)', () => {
      const entries = [
        createEntry(97, 1),  // Best
        createEntry(99, 1),
        createEntry(101, 1),
        createEntry(103, 1),
        createEntry(105, 1), // Worst
      ];
      const result = mergeOrderbookData([], entries, Side.SELL, 3);
      
      expect(result).toHaveLength(3);
      expect(result.map(e => e.price)).toEqual([97, 99, 101]);
    });

    it('should maintain correct totals after limiting', () => {
      const entries = Array.from({ length: 5 }, (_, i) => createEntry(100 - i, i + 1));
      const result = mergeOrderbookData([], entries, Side.BUY, 3);
      
      expect(result).toHaveLength(3);
      expect(result.map(e => e.total)).toEqual([1, 3, 6]); // 1, 1+2, 1+2+3
    });
  });

  describe('Edge cases', () => {
    it('should handle decimal prices correctly', () => {
      const entries = [
        createEntry(100.05, 1),
        createEntry(100.01, 2),
        createEntry(100.03, 3),
      ];
      const result = mergeOrderbookData([], entries, Side.SELL, 10);
      
      expect(result.map(e => e.price)).toEqual([100.01, 100.03, 100.05]);
    });

    it('should handle very small amounts', () => {
      const entries = [createEntry(100, 0.00001)];
      const result = mergeOrderbookData([], entries, Side.BUY, 10);
      
      expect(result[0]).toMatchObject({ price: 100, amount: 0.00001, total: 0.00001 });
    });

    it('should handle negative amounts by removing entries', () => {
      const existing = [createEntry(100, 5)];
      const newEntries = [createEntry(100, -1)]; // Should be treated as removal
      
      const result = mergeOrderbookData(existing, newEntries, Side.BUY, 10);
      
      expect(result).toHaveLength(0);
    });

    it('should preserve entry properties other than total', () => {
      const originalTimestamp = 1234567890;
      const entries = [{
        price: 100,
        amount: 5,
        total: 999, // Should be recalculated
        side: Side.BUY,
        timestamp: originalTimestamp,
      }];
      
      const result = mergeOrderbookData([], entries, Side.BUY, 10);
      
      expect(result[0]).toMatchObject({
        price: 100,
        amount: 5,
        total: 5, // Recalculated
        side: Side.BUY,
        timestamp: originalTimestamp,
      });
    });
  });

  describe('Real-world scenarios', () => {
    it('should handle typical orderbook update with mixed operations', () => {
      // Initial orderbook state
      const existing = [
        createEntry(50100, 0.5),   // $501.00
        createEntry(50000, 1.2),   // $500.00
        createEntry(49950, 0.8),   // $499.50
        createEntry(49900, 2.0),   // $499.00
      ];

      // Market update: large buy order fills some asks, new limit orders added
      const newEntries = [
        createEntry(50100, 0),     // Filled completely
        createEntry(50000, 0.7),   // Partially filled
        createEntry(50200, 0.3),   // New ask added
        createEntry(49850, 1.5),   // New bid added
      ];

      const result = mergeOrderbookData(existing, newEntries, Side.BUY, 10);

      expect(result.map(e => e.price)).toEqual([50200, 50000, 49950, 49900, 49850]);
      expect(result.map(e => e.amount)).toEqual([0.3, 0.7, 0.8, 2.0, 1.5]);
      expect(result.map(e => e.total)).toEqual([0.3, 1.0, 1.8, 3.8, 5.3]);
    });

    it('should handle price improvement scenarios', () => {
      const existing = [
        createEntry(100, 1),
        createEntry(99, 2),
        createEntry(98, 3),
      ];

      // Better bid comes in
      const newEntries = [createEntry(101, 0.5)];
      const result = mergeOrderbookData(existing, newEntries, Side.BUY, 10);

      expect(result[0]).toMatchObject({ price: 101, amount: 0.5, total: 0.5 });
      expect(result.map(e => e.price)).toEqual([101, 100, 99, 98]);
    });
  });
}); 