# Orderbook Utilities Test Suite

### Core Functionality
- Handling empty orderbooks and updates
- Proper price ordering (bids descending, asks ascending)
- Accurate running totals for market depth - cumulative total
- Adding, updating, and removing price levels
- Maintaining best prices within configured limits

### Critical Edge Cases
- Precise price level handling
- Micro-order support
- Proper removal handling
- Maintaining metadata integrity

### Real-World Scenarios
- Multiple updates in single merge
- Orders being filled and removed
- Better bids/asks coming in
- Common orderbook update patterns


## Test Coverage
The test suite includes 20+ test cases covering:
- All major code paths
- Boundary conditions
- Error scenarios
- Performance edge cases
- Real trading scenarios
