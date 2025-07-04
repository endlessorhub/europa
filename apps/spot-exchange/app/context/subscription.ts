// Global subscription manager to prevent duplicate subscriptions
export const subscriptionManager = {
  l2Subscriptions: new Set<number>(),
  tradeSubscriptions: new Set<number>(),
  tickerSubscriptions: new Set<number>(),

  isL2Subscribed: (instrumentId: number) => subscriptionManager.l2Subscriptions.has(instrumentId),
  addL2Subscription: (instrumentId: number) => subscriptionManager.l2Subscriptions.add(instrumentId),
  removeL2Subscription: (instrumentId: number) => subscriptionManager.l2Subscriptions.delete(instrumentId),

  isTradeSubscribed: (instrumentId: number) => subscriptionManager.tradeSubscriptions.has(instrumentId),
  addTradeSubscription: (instrumentId: number) => subscriptionManager.tradeSubscriptions.add(instrumentId),
  removeTradeSubscription: (instrumentId: number) => subscriptionManager.tradeSubscriptions.delete(instrumentId),

  isTickerSubscribed: (instrumentId: number) => subscriptionManager.tickerSubscriptions.has(instrumentId),
  addTickerSubscription: (instrumentId: number) => subscriptionManager.tickerSubscriptions.add(instrumentId),
  removeTickerSubscription: (instrumentId: number) => subscriptionManager.tickerSubscriptions.delete(instrumentId),
};

