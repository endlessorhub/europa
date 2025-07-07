import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface LayoutItem {
  i: string;
  x: number;
  y: number;
  w: number;
  h: number;
  minW?: number;
  minH?: number;
  maxW?: number;
  maxH?: number;
  static?: boolean;
  isDraggable?: boolean;
  isResizable?: boolean;
}

export interface LayoutTemplate {
  id: string;
  name: string;
  description: string;
  layout: LayoutItem[];
  breakpoints: Record<string, LayoutItem[]>;
}

export interface LayoutState {
  // Current layout
  layout: LayoutItem[];
  breakpoints: Record<string, LayoutItem[]>;
  currentBreakpoint: string;

  // Layout templates
  templates: LayoutTemplate[];
  activeTemplate: string | null;

  // Layout settings
  isDraggable: boolean;
  isResizable: boolean;
  isCompactVertical: boolean;
  margin: [number, number];
  containerPadding: [number, number];
  rowHeight: number;
  cols: Record<string, number>;

  // Widget visibility
  visibleWidgets: Set<string>;

  // Actions
  updateLayout: (layout: LayoutItem[], breakpoint?: string) => void;
  updateBreakpoint: (breakpoint: string, layout: LayoutItem[]) => void;
  setActiveTemplate: (templateId: string) => void;
  toggleWidget: (widgetId: string) => void;
  setLayoutSettings: (
    settings: Partial<
      Pick<
        LayoutState,
        | "isDraggable"
        | "isResizable"
        | "isCompactVertical"
        | "margin"
        | "containerPadding"
        | "rowHeight"
      >
    >
  ) => void;
  resetToDefault: () => void;
}

// OKX-style layout templates

// Standard Layout (OKX default-like)
const standardLgLayout: LayoutItem[] = [
  { w: 8, h: 8, x: 0, y: 0, i: "chart", static: false, isDraggable: true, isResizable: true },
  { w: 4, h: 4, x: 8, y: 0, i: "orderbook", static: false, isDraggable: true, isResizable: true },
  { w: 4, h: 4, x: 8, y: 4, i: "recent-trades", static: false, isDraggable: true, isResizable: true },
  { w: 4, h: 6, x: 0, y: 8, i: "order-placement", static: false, isDraggable: true, isResizable: true },
  { w: 8, h: 6, x: 4, y: 8, i: "order-manager", static: false, isDraggable: true, isResizable: true },
  { w: 4, h: 4, x: 8, y: 8, i: "depth-chart", minW: 3, minH: 3, static: false, isDraggable: true, isResizable: true },
  { w: 4, h: 4, x: 8, y: 12, i: "latest-news", static: false, isDraggable: true, isResizable: true },
];

const standardMdLayout: LayoutItem[] = [
  { w: 8, h: 6, x: 0, y: 0, i: "chart", static: false, isDraggable: true, isResizable: true },
  { w: 3, h: 3, x: 8, y: 0, i: "orderbook", static: false, isDraggable: true, isResizable: true },
  { w: 3, h: 3, x: 8, y: 3, i: "recent-trades", static: false, isDraggable: true, isResizable: true },
  { w: 4, h: 4, x: 0, y: 6, i: "order-placement", static: false, isDraggable: true, isResizable: true },
  { w: 7, h: 4, x: 4, y: 6, i: "order-manager", static: false, isDraggable: true, isResizable: true },
  { w: 3, h: 3, x: 8, y: 6, i: "depth-chart", minW: 3, minH: 3, static: false, isDraggable: true, isResizable: true },
  { w: 3, h: 3, x: 8, y: 9, i: "latest-news", static: false, isDraggable: true, isResizable: true },
];

const standardSmLayout: LayoutItem[] = [
  { w: 6, h: 4, x: 0, y: 0, i: "chart", static: false, isDraggable: true, isResizable: true },
  { w: 3, h: 2, x: 6, y: 0, i: "orderbook", static: false, isDraggable: true, isResizable: true },
  { w: 3, h: 2, x: 6, y: 2, i: "recent-trades", static: false, isDraggable: true, isResizable: true },
  { w: 4, h: 3, x: 0, y: 4, i: "order-placement", static: false, isDraggable: true, isResizable: true },
  { w: 5, h: 3, x: 4, y: 4, i: "order-manager", static: false, isDraggable: true, isResizable: true },
  { w: 3, h: 2, x: 6, y: 4, i: "depth-chart", minW: 2, minH: 2, static: false, isDraggable: true, isResizable: true },
  { w: 3, h: 2, x: 6, y: 6, i: "latest-news", static: false, isDraggable: true, isResizable: true },
];

const standardXsLayout: LayoutItem[] = [
  { w: 4, h: 4, x: 0, y: 0, i: "chart", static: false, isDraggable: true, isResizable: true },
  { w: 2, h: 3, x: 4, y: 0, i: "orderbook", static: false, isDraggable: true, isResizable: true },
  { w: 2, h: 3, x: 4, y: 3, i: "recent-trades", static: false, isDraggable: true, isResizable: true },
  { w: 3, h: 3, x: 0, y: 4, i: "order-placement", static: false, isDraggable: true, isResizable: true },
  { w: 3, h: 3, x: 3, y: 4, i: "order-manager", static: false, isDraggable: true, isResizable: true },
  { w: 2, h: 2, x: 4, y: 6, i: "depth-chart", minW: 2, minH: 2, static: false, isDraggable: true, isResizable: true },
  { w: 2, h: 2, x: 4, y: 8, i: "latest-news", static: false, isDraggable: true, isResizable: true },
];

const standardXxsLayout: LayoutItem[] = [
  { w: 4, h: 4, x: 0, y: 0, i: "chart", static: false, isDraggable: true, isResizable: true },
  { w: 4, h: 3, x: 0, y: 4, i: "orderbook", static: false, isDraggable: true, isResizable: true },
  { w: 4, h: 3, x: 0, y: 7, i: "recent-trades", static: false, isDraggable: true, isResizable: true },
  { w: 4, h: 3, x: 0, y: 10, i: "order-placement", static: false, isDraggable: true, isResizable: true },
  { w: 4, h: 3, x: 0, y: 13, i: "order-manager", static: false, isDraggable: true, isResizable: true },
  { w: 4, h: 2, x: 0, y: 16, i: "depth-chart", minW: 2, minH: 2, static: false, isDraggable: true, isResizable: true },
  { w: 4, h: 2, x: 0, y: 18, i: "latest-news", static: false, isDraggable: true, isResizable: true },
];

// Classic Layout (more traditional)
const classicLgLayout: LayoutItem[] = [
  { w: 6, h: 8, x: 0, y: 0, i: "chart", static: false, isDraggable: true, isResizable: true },
  { w: 3, h: 4, x: 6, y: 0, i: "orderbook", static: false, isDraggable: true, isResizable: true },
  { w: 3, h: 4, x: 9, y: 0, i: "recent-trades", static: false, isDraggable: true, isResizable: true },
  { w: 6, h: 4, x: 6, y: 4, i: "depth-chart", minW: 3, minH: 3, static: false, isDraggable: true, isResizable: true },
  { w: 6, h: 6, x: 0, y: 8, i: "order-placement", static: false, isDraggable: true, isResizable: true },
  { w: 6, h: 6, x: 6, y: 8, i: "order-manager", static: false, isDraggable: true, isResizable: true },
  { w: 6, h: 4, x: 6, y: 14, i: "latest-news", static: false, isDraggable: true, isResizable: true },
];

const classicMdLayout: LayoutItem[] = [
  { w: 6, h: 6, x: 0, y: 0, i: "chart", static: false, isDraggable: true, isResizable: true },
  { w: 3, h: 3, x: 6, y: 0, i: "orderbook", static: false, isDraggable: true, isResizable: true },
  { w: 2, h: 3, x: 9, y: 0, i: "recent-trades", static: false, isDraggable: true, isResizable: true },
  { w: 5, h: 3, x: 6, y: 3, i: "depth-chart", minW: 3, minH: 3, static: false, isDraggable: true, isResizable: true },
  { w: 6, h: 4, x: 0, y: 6, i: "order-placement", static: false, isDraggable: true, isResizable: true },
  { w: 5, h: 4, x: 6, y: 6, i: "order-manager", static: false, isDraggable: true, isResizable: true },
  { w: 5, h: 3, x: 6, y: 10, i: "latest-news", static: false, isDraggable: true, isResizable: true },
];

const classicSmLayout: LayoutItem[] = [
  { w: 5, h: 4, x: 0, y: 0, i: "chart", static: false, isDraggable: true, isResizable: true },
  { w: 2, h: 2, x: 5, y: 0, i: "orderbook", static: false, isDraggable: true, isResizable: true },
  { w: 2, h: 2, x: 7, y: 0, i: "recent-trades", static: false, isDraggable: true, isResizable: true },
  { w: 4, h: 2, x: 5, y: 2, i: "depth-chart", minW: 2, minH: 2, static: false, isDraggable: true, isResizable: true },
  { w: 4, h: 3, x: 0, y: 4, i: "order-placement", static: false, isDraggable: true, isResizable: true },
  { w: 5, h: 3, x: 4, y: 4, i: "order-manager", static: false, isDraggable: true, isResizable: true },
  { w: 4, h: 2, x: 5, y: 4, i: "latest-news", static: false, isDraggable: true, isResizable: true },
];

const classicXsLayout: LayoutItem[] = [
  { w: 4, h: 4, x: 0, y: 0, i: "chart", static: false, isDraggable: true, isResizable: true },
  { w: 2, h: 3, x: 4, y: 0, i: "orderbook", static: false, isDraggable: true, isResizable: true },
  { w: 2, h: 2, x: 4, y: 3, i: "recent-trades", static: false, isDraggable: true, isResizable: true },
  { w: 3, h: 3, x: 0, y: 4, i: "order-placement", static: false, isDraggable: true, isResizable: true },
  { w: 3, h: 3, x: 3, y: 4, i: "order-manager", static: false, isDraggable: true, isResizable: true },
  { w: 2, h: 2, x: 4, y: 5, i: "depth-chart", minW: 2, minH: 2, static: false, isDraggable: true, isResizable: true },
  { w: 2, h: 2, x: 4, y: 7, i: "latest-news", static: false, isDraggable: true, isResizable: true },
];

const classicXxsLayout: LayoutItem[] = [
  { w: 4, h: 4, x: 0, y: 0, i: "chart", static: false, isDraggable: true, isResizable: true },
  { w: 4, h: 3, x: 0, y: 4, i: "orderbook", static: false, isDraggable: true, isResizable: true },
  { w: 4, h: 3, x: 0, y: 7, i: "recent-trades", static: false, isDraggable: true, isResizable: true },
  { w: 4, h: 3, x: 0, y: 10, i: "order-placement", static: false, isDraggable: true, isResizable: true },
  { w: 4, h: 3, x: 0, y: 13, i: "order-manager", static: false, isDraggable: true, isResizable: true },
  { w: 4, h: 2, x: 0, y: 16, i: "depth-chart", minW: 2, minH: 2, static: false, isDraggable: true, isResizable: true },
  { w: 4, h: 2, x: 0, y: 18, i: "latest-news", static: false, isDraggable: true, isResizable: true },
];

// Compact Layout (minimal)
const compactLgLayout: LayoutItem[] = [
  { w: 8, h: 8, x: 0, y: 0, i: "chart", static: false, isDraggable: true, isResizable: true },
  { w: 4, h: 4, x: 8, y: 0, i: "orderbook", static: false, isDraggable: true, isResizable: true },
  { w: 4, h: 4, x: 8, y: 4, i: "recent-trades", static: false, isDraggable: true, isResizable: true },
  { w: 4, h: 4, x: 8, y: 8, i: "order-placement", static: false, isDraggable: true, isResizable: true },
  { w: 8, h: 4, x: 0, y: 8, i: "order-manager", static: false, isDraggable: true, isResizable: true },
  { w: 4, h: 2, x: 0, y: 12, i: "depth-chart", minW: 3, minH: 2, static: false, isDraggable: true, isResizable: true },
  { w: 4, h: 2, x: 4, y: 12, i: "latest-news", static: false, isDraggable: true, isResizable: true },
];

const compactMdLayout: LayoutItem[] = [
  { w: 7, h: 6, x: 0, y: 0, i: "chart", static: false, isDraggable: true, isResizable: true },
  { w: 4, h: 3, x: 7, y: 0, i: "orderbook", static: false, isDraggable: true, isResizable: true },
  { w: 4, h: 3, x: 7, y: 3, i: "recent-trades", static: false, isDraggable: true, isResizable: true },
  { w: 4, h: 3, x: 7, y: 6, i: "order-placement", static: false, isDraggable: true, isResizable: true },
  { w: 7, h: 3, x: 0, y: 6, i: "order-manager", static: false, isDraggable: true, isResizable: true },
  { w: 4, h: 2, x: 0, y: 9, i: "depth-chart", minW: 3, minH: 2, static: false, isDraggable: true, isResizable: true },
  { w: 3, h: 2, x: 4, y: 9, i: "latest-news", static: false, isDraggable: true, isResizable: true },
];

const compactSmLayout: LayoutItem[] = [
  { w: 5, h: 4, x: 0, y: 0, i: "chart", static: false, isDraggable: true, isResizable: true },
  { w: 4, h: 2, x: 5, y: 0, i: "orderbook", static: false, isDraggable: true, isResizable: true },
  { w: 4, h: 2, x: 5, y: 2, i: "recent-trades", static: false, isDraggable: true, isResizable: true },
  { w: 4, h: 2, x: 5, y: 4, i: "order-placement", static: false, isDraggable: true, isResizable: true },
  { w: 9, h: 2, x: 0, y: 4, i: "order-manager", static: false, isDraggable: true, isResizable: true },
  { w: 4, h: 2, x: 0, y: 6, i: "depth-chart", minW: 2, minH: 2, static: false, isDraggable: true, isResizable: true },
  { w: 5, h: 2, x: 4, y: 6, i: "latest-news", static: false, isDraggable: true, isResizable: true },
];

const compactXsLayout: LayoutItem[] = [
  { w: 4, h: 4, x: 0, y: 0, i: "chart", static: false, isDraggable: true, isResizable: true },
  { w: 2, h: 2, x: 4, y: 0, i: "orderbook", static: false, isDraggable: true, isResizable: true },
  { w: 2, h: 2, x: 4, y: 2, i: "recent-trades", static: false, isDraggable: true, isResizable: true },
  { w: 2, h: 2, x: 4, y: 4, i: "order-placement", static: false, isDraggable: true, isResizable: true },
  { w: 6, h: 3, x: 0, y: 4, i: "order-manager", static: false, isDraggable: true, isResizable: true },
  { w: 3, h: 2, x: 0, y: 7, i: "depth-chart", minW: 2, minH: 2, static: false, isDraggable: true, isResizable: true },
  { w: 3, h: 2, x: 3, y: 7, i: "latest-news", static: false, isDraggable: true, isResizable: true },
];

const compactXxsLayout: LayoutItem[] = [
  { w: 4, h: 4, x: 0, y: 0, i: "chart", static: false, isDraggable: true, isResizable: true },
  { w: 4, h: 3, x: 0, y: 4, i: "orderbook", static: false, isDraggable: true, isResizable: true },
  { w: 4, h: 3, x: 0, y: 7, i: "recent-trades", static: false, isDraggable: true, isResizable: true },
  { w: 4, h: 3, x: 0, y: 10, i: "order-placement", static: false, isDraggable: true, isResizable: true },
  { w: 4, h: 3, x: 0, y: 13, i: "order-manager", static: false, isDraggable: true, isResizable: true },
  { w: 4, h: 2, x: 0, y: 16, i: "depth-chart", minW: 2, minH: 2, static: false, isDraggable: true, isResizable: true },
  { w: 4, h: 2, x: 0, y: 18, i: "latest-news", static: false, isDraggable: true, isResizable: true },
];

// Professional Layout (comprehensive for active traders)
const professionalLgLayout: LayoutItem[] = [
  { w: 8, h: 6, x: 0, y: 0, i: "chart", static: false, isDraggable: true, isResizable: true },
  { w: 4, h: 6, x: 4, y: 6, i: "orderbook", static: false, isDraggable: true, isResizable: true },
  { w: 4, h: 6, x: 8, y: 6, i: "recent-trades", static: false, isDraggable: true, isResizable: true },
  { w: 4, h: 6, x: 0, y: 6, i: "order-placement", static: false, isDraggable: true, isResizable: true },
  { w: 8, h: 6, x: 0, y: 12, i: "order-manager", static: false, isDraggable: true, isResizable: true },
  { w: 4, h: 6, x: 8, y: 0, i: "depth-chart", minW: 3, minH: 5, static: false, isDraggable: true, isResizable: true },
  { w: 4, h: 6, x: 8, y: 12, i: "latest-news", static: false, isDraggable: true, isResizable: true },
];

// Adapted layouts for other breakpoints and templates
const professionalMdLayout: LayoutItem[] = [
  { w: 7, h: 5, x: 0, y: 0, i: "chart", static: false, isDraggable: true, isResizable: true },
  { w: 3, h: 4, x: 7, y: 0, i: "orderbook", static: false, isDraggable: true, isResizable: true },
  { w: 3, h: 4, x: 7, y: 4, i: "recent-trades", static: false, isDraggable: true, isResizable: true },
  { w: 3, h: 4, x: 0, y: 5, i: "order-placement", static: false, isDraggable: true, isResizable: true },
  { w: 7, h: 4, x: 3, y: 5, i: "order-manager", static: false, isDraggable: true, isResizable: true },
  { w: 3, h: 4, x: 7, y: 8, i: "depth-chart", minW: 3, minH: 5, static: false, isDraggable: true, isResizable: true },
  { w: 3, h: 4, x: 0, y: 9, i: "latest-news", static: false, isDraggable: true, isResizable: true },
];
const professionalSmLayout: LayoutItem[] = [
  { w: 6, h: 4, x: 0, y: 0, i: "chart", static: false, isDraggable: true, isResizable: true },
  { w: 3, h: 3, x: 6, y: 0, i: "orderbook", static: false, isDraggable: true, isResizable: true },
  { w: 3, h: 3, x: 6, y: 3, i: "recent-trades", static: false, isDraggable: true, isResizable: true },
  { w: 3, h: 3, x: 0, y: 4, i: "order-placement", static: false, isDraggable: true, isResizable: true },
  { w: 6, h: 3, x: 3, y: 4, i: "order-manager", static: false, isDraggable: true, isResizable: true },
  { w: 3, h: 3, x: 6, y: 6, i: "depth-chart", minW: 3, minH: 5, static: false, isDraggable: true, isResizable: true },
  { w: 3, h: 3, x: 0, y: 7, i: "latest-news", static: false, isDraggable: true, isResizable: true },
];
const professionalXsLayout: LayoutItem[] = [
  { w: 4, h: 3, x: 0, y: 0, i: "chart", static: false, isDraggable: true, isResizable: true },
  { w: 2, h: 2, x: 4, y: 0, i: "orderbook", static: false, isDraggable: true, isResizable: true },
  { w: 2, h: 2, x: 4, y: 2, i: "recent-trades", static: false, isDraggable: true, isResizable: true },
  { w: 2, h: 2, x: 0, y: 3, i: "order-placement", static: false, isDraggable: true, isResizable: true },
  { w: 4, h: 2, x: 2, y: 3, i: "order-manager", static: false, isDraggable: true, isResizable: true },
  { w: 2, h: 2, x: 4, y: 4, i: "depth-chart", minW: 2, minH: 2, static: false, isDraggable: true, isResizable: true },
  { w: 2, h: 2, x: 0, y: 5, i: "latest-news", static: false, isDraggable: true, isResizable: true },
];

const professionalXxsLayout: LayoutItem[] = [
  { w: 4, h: 3, x: 0, y: 0, i: "chart", static: false, isDraggable: true, isResizable: true },
  { w: 4, h: 2, x: 0, y: 3, i: "orderbook", static: false, isDraggable: true, isResizable: true },
  { w: 4, h: 2, x: 0, y: 5, i: "recent-trades", static: false, isDraggable: true, isResizable: true },
  { w: 4, h: 2, x: 0, y: 7, i: "order-placement", static: false, isDraggable: true, isResizable: true },
  { w: 4, h: 2, x: 0, y: 9, i: "order-manager", static: false, isDraggable: true, isResizable: true },
  { w: 4, h: 2, x: 0, y: 11, i: "depth-chart", minW: 2, minH: 2, static: false, isDraggable: true, isResizable: true },
  { w: 4, h: 2, x: 0, y: 13, i: "latest-news", static: false, isDraggable: true, isResizable: true },
];

const defaultBreakpoints = {
  lg: professionalLgLayout,
  md: professionalMdLayout,
  sm: professionalSmLayout,
  xs: professionalXsLayout,
};

// Validation function to ensure layout consistency
const validateLayoutState = (state: Partial<LayoutState>) => {
  const allAvailableWidgets = new Set([
    "chart", "orderbook", "recent-trades", "order-placement", "order-manager", "depth-chart", "latest-news"
  ]);
  
  // Ensure visibleWidgets only contains widgets that exist in available widgets
  if (state.visibleWidgets) {
    const validVisibleWidgets = new Set(
      Array.from(state.visibleWidgets).filter(widget => 
        allAvailableWidgets.has(widget)
      )
    );
    
    // If no valid widgets, use all available widgets
    if (validVisibleWidgets.size === 0) {
      state.visibleWidgets = allAvailableWidgets;
    } else {
      state.visibleWidgets = validVisibleWidgets;
    }
  }
  
  return state;
};

const defaultTemplates: LayoutTemplate[] = [
  {
    id: "standard",
    name: "Standard",
    description: "Clean and organized layout similar to OKX",
    layout: standardLgLayout,
    breakpoints: {
      lg: standardLgLayout,
      md: standardMdLayout,
      sm: standardSmLayout,
      xs: standardXsLayout,
      xxs: standardXxsLayout,
    },
  },
  {
    id: "professional",
    name: "Professional",
    description: "Comprehensive layout for active traders",
    layout: professionalLgLayout,
    breakpoints: {
      lg: professionalLgLayout,
      md: professionalMdLayout,
      sm: professionalSmLayout,
      xs: professionalXsLayout,
      xxs: professionalXxsLayout,
    },
  },
  {
    id: "classic",
    name: "Classic",
    description: "Traditional trading layout with depth chart",
    layout: classicLgLayout,
    breakpoints: {
      lg: classicLgLayout,
      md: classicMdLayout,
      sm: classicSmLayout,
      xs: classicXsLayout,
      xxs: classicXxsLayout,
    },
  },
  {
    id: "compact",
    name: "Compact",
    description: "Minimal layout for essential trading tools",
    layout: compactLgLayout,
    breakpoints: {
      lg: compactLgLayout,
      md: compactMdLayout,
      sm: compactSmLayout,
      xs: compactXsLayout,
      xxs: compactXxsLayout,
    },
  },
  {
    id: "analysis",
    name: "Analysis",
    description: "Chart-focused layout for technical analysis",
    layout: [
      { w: 12, h: 7, x: 0, y: 0, i: "chart", static: false, isDraggable: true, isResizable: true },
      { w: 4, h: 6, x: 0, y: 7, i: "depth-chart", minW: 3, minH: 5, static: false, isDraggable: true, isResizable: true },
      { w: 4, h: 6, x: 4, y: 7, i: "orderbook", static: false, isDraggable: true, isResizable: true },
      { w: 4, h: 6, x: 8, y: 7, i: "recent-trades", static: false, isDraggable: true, isResizable: true },
      { w: 8, h: 6, x: 0, y: 13, i: "order-manager", static: false, isDraggable: true, isResizable: true },
      { w: 4, h: 6, x: 8, y: 13, i: "latest-news", static: false, isDraggable: true, isResizable: true },
      { w: 4, h: 6, x: 0, y: 19, i: "order-placement", static: false, isDraggable: true, isResizable: true },
    ],
    breakpoints: {
      lg: [
        { w: 12, h: 7, x: 0, y: 0, i: "chart", static: false, isDraggable: true, isResizable: true },
        { w: 4, h: 6, x: 0, y: 7, i: "depth-chart", minW: 3, minH: 5, static: false, isDraggable: true, isResizable: true },
        { w: 4, h: 6, x: 4, y: 7, i: "orderbook", static: false, isDraggable: true, isResizable: true },
        { w: 4, h: 6, x: 8, y: 7, i: "recent-trades", static: false, isDraggable: true, isResizable: true },
        { w: 8, h: 6, x: 0, y: 13, i: "order-manager", static: false, isDraggable: true, isResizable: true },
        { w: 4, h: 6, x: 8, y: 13, i: "latest-news", static: false, isDraggable: true, isResizable: true },
        { w: 4, h: 6, x: 0, y: 19, i: "order-placement", static: false, isDraggable: true, isResizable: true },
      ],
      md: [
        { w: 11, h: 6, x: 0, y: 0, i: "chart", static: false, isDraggable: true, isResizable: true },
        { w: 4, h: 4, x: 0, y: 6, i: "depth-chart", minW: 3, minH: 5, static: false, isDraggable: true, isResizable: true },
        { w: 4, h: 4, x: 4, y: 6, i: "orderbook", static: false, isDraggable: true, isResizable: true },
        { w: 3, h: 4, x: 8, y: 6, i: "recent-trades", static: false, isDraggable: true, isResizable: true },
        { w: 7, h: 4, x: 0, y: 10, i: "order-manager", static: false, isDraggable: true, isResizable: true },
        { w: 4, h: 4, x: 7, y: 10, i: "latest-news", static: false, isDraggable: true, isResizable: true },
        { w: 4, h: 4, x: 0, y: 14, i: "order-placement", static: false, isDraggable: true, isResizable: true },
      ],
      sm: [
        { w: 9, h: 5, x: 0, y: 0, i: "chart", static: false, isDraggable: true, isResizable: true },
        { w: 3, h: 3, x: 0, y: 5, i: "depth-chart", minW: 3, minH: 5, static: false, isDraggable: true, isResizable: true },
        { w: 3, h: 3, x: 3, y: 5, i: "orderbook", static: false, isDraggable: true, isResizable: true },
        { w: 3, h: 3, x: 6, y: 5, i: "recent-trades", static: false, isDraggable: true, isResizable: true },
        { w: 6, h: 3, x: 0, y: 8, i: "order-manager", static: false, isDraggable: true, isResizable: true },
        { w: 3, h: 3, x: 6, y: 8, i: "latest-news", static: false, isDraggable: true, isResizable: true },
        { w: 3, h: 3, x: 0, y: 11, i: "order-placement", static: false, isDraggable: true, isResizable: true },
      ],
      xs: [
        { w: 6, h: 4, x: 0, y: 0, i: "chart", static: false, isDraggable: true, isResizable: true },
        { w: 2, h: 2, x: 0, y: 4, i: "depth-chart", minW: 2, minH: 2, static: false, isDraggable: true, isResizable: true },
        { w: 2, h: 2, x: 2, y: 4, i: "orderbook", static: false, isDraggable: true, isResizable: true },
        { w: 2, h: 2, x: 4, y: 4, i: "recent-trades", static: false, isDraggable: true, isResizable: true },
        { w: 4, h: 2, x: 0, y: 6, i: "order-manager", static: false, isDraggable: true, isResizable: true },
        { w: 2, h: 2, x: 4, y: 6, i: "latest-news", static: false, isDraggable: true, isResizable: true },
        { w: 2, h: 2, x: 0, y: 8, i: "order-placement", static: false, isDraggable: true, isResizable: true },
      ],
      xxs: [
        { w: 4, h: 4, x: 0, y: 0, i: "chart", static: false, isDraggable: true, isResizable: true },
        { w: 4, h: 2, x: 0, y: 4, i: "depth-chart", minW: 2, minH: 2, static: false, isDraggable: true, isResizable: true },
        { w: 4, h: 2, x: 0, y: 6, i: "orderbook", static: false, isDraggable: true, isResizable: true },
        { w: 4, h: 2, x: 0, y: 8, i: "recent-trades", static: false, isDraggable: true, isResizable: true },
        { w: 4, h: 2, x: 0, y: 10, i: "order-manager", static: false, isDraggable: true, isResizable: true },
        { w: 4, h: 2, x: 0, y: 12, i: "latest-news", static: false, isDraggable: true, isResizable: true },
        { w: 4, h: 2, x: 0, y: 14, i: "order-placement", static: false, isDraggable: true, isResizable: true },
      ],
    },
  },
];

export const useLayoutStore = create<LayoutState>()(
  persist(
    (set, get) => ({
      // Initial state
      layout: professionalLgLayout,
      breakpoints: {
        lg: professionalLgLayout,
        md: professionalMdLayout,
        sm: professionalSmLayout,
        xs: professionalXsLayout,
        xxs: professionalXxsLayout,
      },
      currentBreakpoint: "lg",

      templates: defaultTemplates,
      activeTemplate: "professional",

      isDraggable: true,
      isResizable: true,
      isCompactVertical: true,
      margin: [6, 6],
      containerPadding: [6, 6],
      rowHeight: 70,
      cols: { lg: 12, md: 11, sm: 9, xs: 6, xxs: 4 },

      visibleWidgets: new Set([
        "chart",
        "orderbook",
        "recent-trades",
        "order-placement",
        "order-manager",
        "depth-chart",
        "latest-news",
      ]),

      // Actions
      updateLayout: (layout: LayoutItem[], breakpoint?: string) => {
        const bp = breakpoint || get().currentBreakpoint;
        set((state) => ({
          layout: bp === state.currentBreakpoint ? layout : state.layout,
          breakpoints: {
            ...state.breakpoints,
            [bp]: layout,
          },
        }));
      },

      updateBreakpoint: (breakpoint: string, layout: LayoutItem[]) => {
        set((state) => ({
          currentBreakpoint: breakpoint,
          layout,
          breakpoints: {
            ...state.breakpoints,
            [breakpoint]: layout,
          },
        }));
      },

      setActiveTemplate: (templateId: string) => {
        const template = defaultTemplates.find((t) => t.id === templateId);
        if (template) {
          // Get all widgets used in this template
          const templateWidgets = new Set(template.layout.map(item => item.i));
          
          set({
            activeTemplate: templateId,
            layout: template.layout,
            breakpoints: template.breakpoints,
            visibleWidgets: templateWidgets,
          });
        }
      },

      toggleWidget: (widgetId: string) => {
        set((state) => {
          const newVisibleWidgets = new Set(state.visibleWidgets);
          if (newVisibleWidgets.has(widgetId)) {
            newVisibleWidgets.delete(widgetId);
          } else {
            newVisibleWidgets.add(widgetId);
          }
          return { visibleWidgets: newVisibleWidgets };
        });
      },

      setLayoutSettings: (settings) => {
        set((state) => ({ ...state, ...settings }));
      },

      resetToDefault: () => {
        // Clear localStorage to ensure clean state
        localStorage.removeItem('trading-layout-storage');
        
        set({
          layout: professionalLgLayout,
          breakpoints: {
            lg: professionalLgLayout,
            md: professionalMdLayout,
            sm: professionalSmLayout,
            xs: professionalXsLayout,
            xxs: professionalXxsLayout,
          },
          activeTemplate: "professional",
          visibleWidgets: new Set([
            "chart",
            "orderbook",
            "recent-trades",
            "order-placement",
            "order-manager",
            "depth-chart",
            "latest-news",
          ]),
          isDraggable: true,
          isResizable: true,
          isCompactVertical: true,
          margin: [6, 6],
          containerPadding: [6, 6],
          rowHeight: 70,
          cols: { lg: 12, md: 11, sm: 9, xs: 6, xxs: 4 },
        });
      },

      // Force migration to Professional template with all widgets
      migrateToFullLayout: () => {
        console.log('Force migrating to Professional template with all 7 widgets');
        set({
          layout: professionalLgLayout,
          breakpoints: {
            lg: professionalLgLayout,
            md: professionalMdLayout,
            sm: professionalSmLayout,
            xs: professionalXsLayout,
            xxs: professionalXxsLayout,
          },
          activeTemplate: "professional",
          visibleWidgets: new Set([
            "chart",
            "orderbook",
            "recent-trades",
            "order-placement",
            "order-manager",
            "depth-chart",
            "latest-news",
          ]),
        });
      },
    }),
    {
      name: "trading-layout-storage",
      // Only persist layout-related data
      partialize: (state) => ({
        layout: state.layout,
        breakpoints: state.breakpoints,
        activeTemplate: state.activeTemplate,
        visibleWidgets: Array.from(state.visibleWidgets), // Convert Set to Array for persistence
        isDraggable: state.isDraggable,
        isResizable: state.isResizable,
        isCompactVertical: state.isCompactVertical,
      }),
      // Transform Set back from Array on load
      onRehydrateStorage: () => (state) => {
        if (state && Array.isArray(state.visibleWidgets)) {
          state.visibleWidgets = new Set(
            state.visibleWidgets as unknown as string[]
          );
        }
        // Always use defaultTemplates
        if (state) {
          state.templates = defaultTemplates;
          
          // Migration: If user has old Standard template or incomplete layout, upgrade to Professional
          const currentLayoutWidgets = state.layout ? new Set(state.layout.map(item => item.i)) : new Set();
          const hasDepthChart = currentLayoutWidgets.has('depth-chart');
          const hasLatestNews = currentLayoutWidgets.has('latest-news');
          
          // If missing depth-chart or latest-news, migrate to Professional template
          if (!hasDepthChart || !hasLatestNews || state.activeTemplate === 'standard') {
            console.log('Migrating layout to Professional template with all widgets');
            state.layout = professionalLgLayout;
            state.breakpoints = {
              lg: professionalLgLayout,
              md: professionalMdLayout,
              sm: professionalSmLayout,
              xs: professionalXsLayout,
              xxs: professionalXxsLayout,
            };
            state.activeTemplate = 'professional';
            state.visibleWidgets = new Set([
              "chart", "orderbook", "recent-trades", "order-placement", "order-manager", "depth-chart", "latest-news"
            ]);
          }
          
          // Validate and fix any inconsistencies
          validateLayoutState(state);
        }
      },
    }
  )
);
