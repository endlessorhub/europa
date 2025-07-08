import { LayoutItem, LayoutTemplate } from "./layout-store";

// Widget identifiers
export const WIDGET_IDS = {
  CHART: "chart",
  ORDERBOOK: "orderbook",
  RECENT_TRADES: "recent-trades",
  ORDER_PLACEMENT: "order-placement",
  ORDER_MANAGER: "order-manager",
  DEPTH_CHART: "depth-chart",
  LATEST_NEWS: "latest-news",
} as const;

export const ALL_WIDGETS = Object.values(WIDGET_IDS);

// Default layout configuration
export const DEFAULT_LAYOUT_CONFIG = {
  margin: [6, 6] as [number, number],
  containerPadding: [6, 6] as [number, number],
  rowHeight: 70,
  cols: { lg: 12, md: 11, sm: 9, xs: 6, xxs: 4 },
  isDraggable: true,
  isResizable: true,
  isCompactVertical: true,
};

// Layout item creation helper
const createLayoutItem = (
  i: string,
  x: number,
  y: number,
  w: number,
  h: number,
  options: Partial<LayoutItem> = {}
): LayoutItem => ({
  i,
  x,
  y,
  w,
  h,
  static: false,
  isDraggable: true,
  isResizable: true,
  ...options,
});

// Standard Layout Templates
export const STANDARD_LAYOUTS = {
  lg: [
    createLayoutItem(WIDGET_IDS.CHART, 0, 0, 8, 8),
    createLayoutItem(WIDGET_IDS.ORDERBOOK, 8, 0, 4, 4),
    createLayoutItem(WIDGET_IDS.RECENT_TRADES, 8, 4, 4, 4),
    createLayoutItem(WIDGET_IDS.ORDER_PLACEMENT, 0, 8, 4, 6),
    createLayoutItem(WIDGET_IDS.ORDER_MANAGER, 4, 8, 8, 6),
    createLayoutItem(WIDGET_IDS.DEPTH_CHART, 8, 8, 4, 4, { minW: 3, minH: 3 }),
    createLayoutItem(WIDGET_IDS.LATEST_NEWS, 8, 12, 4, 4),
  ],
  md: [
    createLayoutItem(WIDGET_IDS.CHART, 0, 0, 8, 6),
    createLayoutItem(WIDGET_IDS.ORDERBOOK, 8, 0, 3, 3),
    createLayoutItem(WIDGET_IDS.RECENT_TRADES, 8, 3, 3, 3),
    createLayoutItem(WIDGET_IDS.ORDER_PLACEMENT, 0, 6, 4, 4),
    createLayoutItem(WIDGET_IDS.ORDER_MANAGER, 4, 6, 7, 4),
    createLayoutItem(WIDGET_IDS.DEPTH_CHART, 8, 6, 3, 3, { minW: 3, minH: 3 }),
    createLayoutItem(WIDGET_IDS.LATEST_NEWS, 8, 9, 3, 3),
  ],
  sm: [
    createLayoutItem(WIDGET_IDS.CHART, 0, 0, 6, 4),
    createLayoutItem(WIDGET_IDS.ORDERBOOK, 6, 0, 3, 2),
    createLayoutItem(WIDGET_IDS.RECENT_TRADES, 6, 2, 3, 2),
    createLayoutItem(WIDGET_IDS.ORDER_PLACEMENT, 0, 4, 4, 3),
    createLayoutItem(WIDGET_IDS.ORDER_MANAGER, 4, 4, 5, 3),
    createLayoutItem(WIDGET_IDS.DEPTH_CHART, 6, 4, 3, 2, { minW: 2, minH: 2 }),
    createLayoutItem(WIDGET_IDS.LATEST_NEWS, 6, 6, 3, 2),
  ],
  xs: [
    createLayoutItem(WIDGET_IDS.CHART, 0, 0, 4, 4),
    createLayoutItem(WIDGET_IDS.ORDERBOOK, 4, 0, 2, 3),
    createLayoutItem(WIDGET_IDS.RECENT_TRADES, 4, 3, 2, 3),
    createLayoutItem(WIDGET_IDS.ORDER_PLACEMENT, 0, 4, 3, 3),
    createLayoutItem(WIDGET_IDS.ORDER_MANAGER, 3, 4, 3, 3),
    createLayoutItem(WIDGET_IDS.DEPTH_CHART, 4, 6, 2, 2, { minW: 2, minH: 2 }),
    createLayoutItem(WIDGET_IDS.LATEST_NEWS, 4, 8, 2, 2),
  ],
  xxs: [
    createLayoutItem(WIDGET_IDS.CHART, 0, 0, 4, 4),
    createLayoutItem(WIDGET_IDS.ORDERBOOK, 0, 4, 4, 3),
    createLayoutItem(WIDGET_IDS.RECENT_TRADES, 0, 7, 4, 3),
    createLayoutItem(WIDGET_IDS.ORDER_PLACEMENT, 0, 10, 4, 3),
    createLayoutItem(WIDGET_IDS.ORDER_MANAGER, 0, 13, 4, 3),
    createLayoutItem(WIDGET_IDS.DEPTH_CHART, 0, 16, 4, 2, { minW: 2, minH: 2 }),
    createLayoutItem(WIDGET_IDS.LATEST_NEWS, 0, 18, 4, 2),
  ],
};

// Professional Layout Templates
export const PROFESSIONAL_LAYOUTS = {
  lg: [
    createLayoutItem(WIDGET_IDS.CHART, 0, 0, 8, 6),
    createLayoutItem(WIDGET_IDS.ORDER_PLACEMENT, 0, 6, 4, 6),
    createLayoutItem(WIDGET_IDS.ORDERBOOK, 4, 6, 4, 6),
    createLayoutItem(WIDGET_IDS.RECENT_TRADES, 8, 6, 4, 6),
    createLayoutItem(WIDGET_IDS.DEPTH_CHART, 8, 0, 4, 6, { minW: 3, minH: 5 }),
    createLayoutItem(WIDGET_IDS.ORDER_MANAGER, 0, 12, 8, 6),
    createLayoutItem(WIDGET_IDS.LATEST_NEWS, 8, 12, 4, 6),
  ],
  md: [
    createLayoutItem(WIDGET_IDS.CHART, 0, 0, 7, 5),
    createLayoutItem(WIDGET_IDS.ORDERBOOK, 7, 0, 3, 4),
    createLayoutItem(WIDGET_IDS.RECENT_TRADES, 7, 4, 3, 4),
    createLayoutItem(WIDGET_IDS.ORDER_PLACEMENT, 0, 5, 3, 4),
    createLayoutItem(WIDGET_IDS.ORDER_MANAGER, 3, 5, 7, 4),
    createLayoutItem(WIDGET_IDS.DEPTH_CHART, 7, 8, 3, 4, { minW: 3, minH: 5 }),
    createLayoutItem(WIDGET_IDS.LATEST_NEWS, 0, 9, 3, 4),
  ],
  sm: [
    createLayoutItem(WIDGET_IDS.CHART, 0, 0, 6, 4),
    createLayoutItem(WIDGET_IDS.ORDERBOOK, 6, 0, 3, 3),
    createLayoutItem(WIDGET_IDS.RECENT_TRADES, 6, 3, 3, 3),
    createLayoutItem(WIDGET_IDS.ORDER_PLACEMENT, 0, 4, 3, 3),
    createLayoutItem(WIDGET_IDS.ORDER_MANAGER, 3, 4, 6, 3),
    createLayoutItem(WIDGET_IDS.DEPTH_CHART, 6, 6, 3, 3, { minW: 3, minH: 5 }),
    createLayoutItem(WIDGET_IDS.LATEST_NEWS, 0, 7, 3, 3),
  ],
  xs: [
    createLayoutItem(WIDGET_IDS.CHART, 0, 0, 4, 3),
    createLayoutItem(WIDGET_IDS.ORDERBOOK, 4, 0, 2, 2),
    createLayoutItem(WIDGET_IDS.RECENT_TRADES, 4, 2, 2, 2),
    createLayoutItem(WIDGET_IDS.ORDER_PLACEMENT, 0, 3, 2, 2),
    createLayoutItem(WIDGET_IDS.ORDER_MANAGER, 2, 3, 4, 2),
    createLayoutItem(WIDGET_IDS.DEPTH_CHART, 4, 4, 2, 2, { minW: 2, minH: 2 }),
    createLayoutItem(WIDGET_IDS.LATEST_NEWS, 0, 5, 2, 2),
  ],
  xxs: [
    createLayoutItem(WIDGET_IDS.CHART, 0, 0, 4, 3),
    createLayoutItem(WIDGET_IDS.ORDERBOOK, 0, 3, 4, 2),
    createLayoutItem(WIDGET_IDS.RECENT_TRADES, 0, 5, 4, 2),
    createLayoutItem(WIDGET_IDS.ORDER_PLACEMENT, 0, 7, 4, 2),
    createLayoutItem(WIDGET_IDS.ORDER_MANAGER, 0, 9, 4, 2),
    createLayoutItem(WIDGET_IDS.DEPTH_CHART, 0, 11, 4, 2, { minW: 2, minH: 2 }),
    createLayoutItem(WIDGET_IDS.LATEST_NEWS, 0, 13, 4, 2),
  ],
};

// Classic Layout Templates
export const CLASSIC_LAYOUTS = {
  lg: [
    createLayoutItem(WIDGET_IDS.CHART, 0, 0, 6, 8),
    createLayoutItem(WIDGET_IDS.ORDERBOOK, 6, 0, 3, 4),
    createLayoutItem(WIDGET_IDS.RECENT_TRADES, 9, 0, 3, 4),
    createLayoutItem(WIDGET_IDS.DEPTH_CHART, 6, 4, 6, 4, { minW: 3, minH: 3 }),
    createLayoutItem(WIDGET_IDS.ORDER_PLACEMENT, 0, 8, 6, 6),
    createLayoutItem(WIDGET_IDS.ORDER_MANAGER, 6, 8, 6, 6),
    createLayoutItem(WIDGET_IDS.LATEST_NEWS, 6, 14, 6, 4),
  ],
  md: [
    createLayoutItem(WIDGET_IDS.CHART, 0, 0, 6, 6),
    createLayoutItem(WIDGET_IDS.ORDERBOOK, 6, 0, 3, 3),
    createLayoutItem(WIDGET_IDS.RECENT_TRADES, 9, 0, 2, 3),
    createLayoutItem(WIDGET_IDS.DEPTH_CHART, 6, 3, 5, 3, { minW: 3, minH: 3 }),
    createLayoutItem(WIDGET_IDS.ORDER_PLACEMENT, 0, 6, 6, 4),
    createLayoutItem(WIDGET_IDS.ORDER_MANAGER, 6, 6, 5, 4),
    createLayoutItem(WIDGET_IDS.LATEST_NEWS, 6, 10, 5, 3),
  ],
  sm: [
    createLayoutItem(WIDGET_IDS.CHART, 0, 0, 5, 4),
    createLayoutItem(WIDGET_IDS.ORDERBOOK, 5, 0, 2, 2),
    createLayoutItem(WIDGET_IDS.RECENT_TRADES, 7, 0, 2, 2),
    createLayoutItem(WIDGET_IDS.DEPTH_CHART, 5, 2, 4, 2, { minW: 2, minH: 2 }),
    createLayoutItem(WIDGET_IDS.ORDER_PLACEMENT, 0, 4, 4, 3),
    createLayoutItem(WIDGET_IDS.ORDER_MANAGER, 4, 4, 5, 3),
    createLayoutItem(WIDGET_IDS.LATEST_NEWS, 5, 4, 4, 2),
  ],
  xs: [
    createLayoutItem(WIDGET_IDS.CHART, 0, 0, 4, 4),
    createLayoutItem(WIDGET_IDS.ORDERBOOK, 4, 0, 2, 3),
    createLayoutItem(WIDGET_IDS.RECENT_TRADES, 4, 3, 2, 2),
    createLayoutItem(WIDGET_IDS.ORDER_PLACEMENT, 0, 4, 3, 3),
    createLayoutItem(WIDGET_IDS.ORDER_MANAGER, 3, 4, 3, 3),
    createLayoutItem(WIDGET_IDS.DEPTH_CHART, 4, 5, 2, 2, { minW: 2, minH: 2 }),
    createLayoutItem(WIDGET_IDS.LATEST_NEWS, 4, 7, 2, 2),
  ],
  xxs: [
    createLayoutItem(WIDGET_IDS.CHART, 0, 0, 4, 4),
    createLayoutItem(WIDGET_IDS.ORDERBOOK, 0, 4, 4, 3),
    createLayoutItem(WIDGET_IDS.RECENT_TRADES, 0, 7, 4, 3),
    createLayoutItem(WIDGET_IDS.ORDER_PLACEMENT, 0, 10, 4, 3),
    createLayoutItem(WIDGET_IDS.ORDER_MANAGER, 0, 13, 4, 3),
    createLayoutItem(WIDGET_IDS.DEPTH_CHART, 0, 16, 4, 2, { minW: 2, minH: 2 }),
    createLayoutItem(WIDGET_IDS.LATEST_NEWS, 0, 18, 4, 2),
  ],
};

// Compact Layout Templates
export const COMPACT_LAYOUTS = {
  lg: [
    createLayoutItem(WIDGET_IDS.CHART, 0, 0, 8, 8),
    createLayoutItem(WIDGET_IDS.ORDERBOOK, 8, 0, 4, 4),
    createLayoutItem(WIDGET_IDS.RECENT_TRADES, 8, 4, 4, 4),
    createLayoutItem(WIDGET_IDS.ORDER_PLACEMENT, 8, 8, 4, 4),
    createLayoutItem(WIDGET_IDS.ORDER_MANAGER, 0, 8, 8, 4),
    createLayoutItem(WIDGET_IDS.DEPTH_CHART, 0, 12, 4, 2, { minW: 3, minH: 2 }),
    createLayoutItem(WIDGET_IDS.LATEST_NEWS, 4, 12, 4, 2),
  ],
  md: [
    createLayoutItem(WIDGET_IDS.CHART, 0, 0, 7, 6),
    createLayoutItem(WIDGET_IDS.ORDERBOOK, 7, 0, 4, 3),
    createLayoutItem(WIDGET_IDS.RECENT_TRADES, 7, 3, 4, 3),
    createLayoutItem(WIDGET_IDS.ORDER_PLACEMENT, 7, 6, 4, 3),
    createLayoutItem(WIDGET_IDS.ORDER_MANAGER, 0, 6, 7, 3),
    createLayoutItem(WIDGET_IDS.DEPTH_CHART, 0, 9, 4, 2, { minW: 3, minH: 2 }),
    createLayoutItem(WIDGET_IDS.LATEST_NEWS, 4, 9, 3, 2),
  ],
  sm: [
    createLayoutItem(WIDGET_IDS.CHART, 0, 0, 5, 4),
    createLayoutItem(WIDGET_IDS.ORDERBOOK, 5, 0, 4, 2),
    createLayoutItem(WIDGET_IDS.RECENT_TRADES, 5, 2, 4, 2),
    createLayoutItem(WIDGET_IDS.ORDER_PLACEMENT, 5, 4, 4, 2),
    createLayoutItem(WIDGET_IDS.ORDER_MANAGER, 0, 4, 9, 2),
    createLayoutItem(WIDGET_IDS.DEPTH_CHART, 0, 6, 4, 2, { minW: 2, minH: 2 }),
    createLayoutItem(WIDGET_IDS.LATEST_NEWS, 4, 6, 5, 2),
  ],
  xs: [
    createLayoutItem(WIDGET_IDS.CHART, 0, 0, 4, 4),
    createLayoutItem(WIDGET_IDS.ORDERBOOK, 4, 0, 2, 2),
    createLayoutItem(WIDGET_IDS.RECENT_TRADES, 4, 2, 2, 2),
    createLayoutItem(WIDGET_IDS.ORDER_PLACEMENT, 4, 4, 2, 2),
    createLayoutItem(WIDGET_IDS.ORDER_MANAGER, 0, 4, 6, 3),
    createLayoutItem(WIDGET_IDS.DEPTH_CHART, 0, 7, 3, 2, { minW: 2, minH: 2 }),
    createLayoutItem(WIDGET_IDS.LATEST_NEWS, 3, 7, 3, 2),
  ],
  xxs: [
    createLayoutItem(WIDGET_IDS.CHART, 0, 0, 4, 4),
    createLayoutItem(WIDGET_IDS.ORDERBOOK, 0, 4, 4, 3),
    createLayoutItem(WIDGET_IDS.RECENT_TRADES, 0, 7, 4, 3),
    createLayoutItem(WIDGET_IDS.ORDER_PLACEMENT, 0, 10, 4, 3),
    createLayoutItem(WIDGET_IDS.ORDER_MANAGER, 0, 13, 4, 3),
    createLayoutItem(WIDGET_IDS.DEPTH_CHART, 0, 16, 4, 2, { minW: 2, minH: 2 }),
    createLayoutItem(WIDGET_IDS.LATEST_NEWS, 0, 18, 4, 2),
  ],
};

// Analysis Layout Templates
export const ANALYSIS_LAYOUTS = {
  lg: [
    createLayoutItem(WIDGET_IDS.CHART, 0, 0, 12, 7),
    createLayoutItem(WIDGET_IDS.DEPTH_CHART, 0, 7, 4, 6, { minW: 3, minH: 5 }),
    createLayoutItem(WIDGET_IDS.ORDERBOOK, 4, 7, 4, 6),
    createLayoutItem(WIDGET_IDS.RECENT_TRADES, 8, 7, 4, 6),
    createLayoutItem(WIDGET_IDS.ORDER_MANAGER, 0, 13, 8, 6),
    createLayoutItem(WIDGET_IDS.LATEST_NEWS, 8, 13, 4, 6),
    createLayoutItem(WIDGET_IDS.ORDER_PLACEMENT, 0, 19, 4, 6),
  ],
  md: [
    createLayoutItem(WIDGET_IDS.CHART, 0, 0, 11, 6),
    createLayoutItem(WIDGET_IDS.DEPTH_CHART, 0, 6, 4, 4, { minW: 3, minH: 5 }),
    createLayoutItem(WIDGET_IDS.ORDERBOOK, 4, 6, 4, 4),
    createLayoutItem(WIDGET_IDS.RECENT_TRADES, 8, 6, 3, 4),
    createLayoutItem(WIDGET_IDS.ORDER_MANAGER, 0, 10, 7, 4),
    createLayoutItem(WIDGET_IDS.LATEST_NEWS, 7, 10, 4, 4),
    createLayoutItem(WIDGET_IDS.ORDER_PLACEMENT, 0, 14, 4, 4),
  ],
  sm: [
    createLayoutItem(WIDGET_IDS.CHART, 0, 0, 9, 5),
    createLayoutItem(WIDGET_IDS.DEPTH_CHART, 0, 5, 3, 3, { minW: 3, minH: 5 }),
    createLayoutItem(WIDGET_IDS.ORDERBOOK, 3, 5, 3, 3),
    createLayoutItem(WIDGET_IDS.RECENT_TRADES, 6, 5, 3, 3),
    createLayoutItem(WIDGET_IDS.ORDER_MANAGER, 0, 8, 6, 3),
    createLayoutItem(WIDGET_IDS.LATEST_NEWS, 6, 8, 3, 3),
    createLayoutItem(WIDGET_IDS.ORDER_PLACEMENT, 0, 11, 3, 3),
  ],
  xs: [
    createLayoutItem(WIDGET_IDS.CHART, 0, 0, 6, 4),
    createLayoutItem(WIDGET_IDS.DEPTH_CHART, 0, 4, 2, 2, { minW: 2, minH: 2 }),
    createLayoutItem(WIDGET_IDS.ORDERBOOK, 2, 4, 2, 2),
    createLayoutItem(WIDGET_IDS.RECENT_TRADES, 4, 4, 2, 2),
    createLayoutItem(WIDGET_IDS.ORDER_MANAGER, 0, 6, 4, 2),
    createLayoutItem(WIDGET_IDS.LATEST_NEWS, 4, 6, 2, 2),
    createLayoutItem(WIDGET_IDS.ORDER_PLACEMENT, 0, 8, 2, 2),
  ],
  xxs: [
    createLayoutItem(WIDGET_IDS.CHART, 0, 0, 4, 4),
    createLayoutItem(WIDGET_IDS.DEPTH_CHART, 0, 4, 4, 2, { minW: 2, minH: 2 }),
    createLayoutItem(WIDGET_IDS.ORDERBOOK, 0, 6, 4, 2),
    createLayoutItem(WIDGET_IDS.RECENT_TRADES, 0, 8, 4, 2),
    createLayoutItem(WIDGET_IDS.ORDER_MANAGER, 0, 10, 4, 2),
    createLayoutItem(WIDGET_IDS.LATEST_NEWS, 0, 12, 4, 2),
    createLayoutItem(WIDGET_IDS.ORDER_PLACEMENT, 0, 14, 4, 2),
  ],
};

// Template definitions
export const LAYOUT_TEMPLATES: LayoutTemplate[] = [
  {
    id: "standard",
    name: "Standard",
    description: "Clean and organized layout similar to OKX",
    layout: STANDARD_LAYOUTS.lg,
    breakpoints: STANDARD_LAYOUTS,
  },
  {
    id: "professional",
    name: "Professional",
    description: "Comprehensive layout for active traders",
    layout: PROFESSIONAL_LAYOUTS.lg,
    breakpoints: PROFESSIONAL_LAYOUTS,
  },
  {
    id: "classic",
    name: "Classic",
    description: "Traditional trading layout with depth chart",
    layout: CLASSIC_LAYOUTS.lg,
    breakpoints: CLASSIC_LAYOUTS,
  },
  {
    id: "compact",
    name: "Compact",
    description: "Minimal layout for essential trading tools",
    layout: COMPACT_LAYOUTS.lg,
    breakpoints: COMPACT_LAYOUTS,
  },
  {
    id: "analysis",
    name: "Analysis",
    description: "Chart-focused layout for technical analysis",
    layout: ANALYSIS_LAYOUTS.lg,
    breakpoints: ANALYSIS_LAYOUTS,
  },
]; 