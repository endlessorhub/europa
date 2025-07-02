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

interface LayoutState {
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
  saveTemplate: (template: Omit<LayoutTemplate, "id">) => void;
  deleteTemplate: (templateId: string) => void;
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

// Default layout configuration
const defaultLayout: LayoutItem[] = [
  { i: "chart", x: 0, y: 0, w: 8, h: 4, minW: 4, minH: 3 },
  { i: "orderbook", x: 8, y: 0, w: 2, h: 4, minW: 2, minH: 3 },
  { i: "recent-trades", x: 10, y: 0, w: 2, h: 4, minW: 2, minH: 3 },
  { i: "depth-chart", x: 0, y: 4, w: 4, h: 3, minW: 3, minH: 2 },
  { i: "order-placement", x: 4, y: 4, w: 3, h: 3, minW: 3, minH: 3 },
  { i: "order-manager", x: 7, y: 4, w: 3, h: 3, minW: 4, minH: 2 },
  { i: "latest-news", x: 10, y: 4, w: 2, h: 3, minW: 3, minH: 2 },
];

const defaultBreakpoints = {
  lg: defaultLayout,
  md: [
    { i: "chart", x: 0, y: 0, w: 6, h: 4, minW: 4, minH: 3 },
    { i: "orderbook", x: 6, y: 0, w: 3, h: 2, minW: 2, minH: 2 },
    { i: "recent-trades", x: 6, y: 2, w: 3, h: 2, minW: 2, minH: 2 },
    { i: "depth-chart", x: 0, y: 4, w: 4, h: 3, minW: 3, minH: 2 },
    { i: "order-placement", x: 4, y: 4, w: 3, h: 3, minW: 3, minH: 3 },
    { i: "order-manager", x: 0, y: 7, w: 6, h: 2, minW: 4, minH: 2 },
    { i: "latest-news", x: 6, y: 7, w: 3, h: 2, minW: 3, minH: 2 },
  ],
  sm: [
    { i: "chart", x: 0, y: 0, w: 4, h: 3, minW: 4, minH: 3 },
    { i: "orderbook", x: 0, y: 3, w: 2, h: 3, minW: 2, minH: 2 },
    { i: "recent-trades", x: 2, y: 3, w: 2, h: 3, minW: 2, minH: 2 },
    { i: "depth-chart", x: 0, y: 6, w: 4, h: 3, minW: 3, minH: 2 },
    { i: "order-placement", x: 0, y: 9, w: 2, h: 3, minW: 2, minH: 3 },
    { i: "order-manager", x: 2, y: 9, w: 2, h: 3, minW: 2, minH: 2 },
    { i: "latest-news", x: 0, y: 12, w: 4, h: 2, minW: 3, minH: 2 },
  ],
  xs: [
    { i: "chart", x: 0, y: 0, w: 2, h: 3, minW: 2, minH: 3 },
    { i: "orderbook", x: 0, y: 3, w: 2, h: 3, minW: 2, minH: 2 },
    { i: "recent-trades", x: 0, y: 6, w: 2, h: 3, minW: 2, minH: 2 },
    { i: "depth-chart", x: 0, y: 9, w: 2, h: 3, minW: 2, minH: 2 },
    { i: "order-placement", x: 0, y: 12, w: 2, h: 3, minW: 2, minH: 3 },
    { i: "order-manager", x: 0, y: 15, w: 2, h: 3, minW: 2, minH: 2 },
    { i: "latest-news", x: 0, y: 18, w: 2, h: 2, minW: 2, minH: 2 },
  ],
};

const defaultTemplates: LayoutTemplate[] = [
  {
    id: "professional",
    name: "Professional",
    description: "Optimal layout for active traders",
    layout: defaultLayout,
    breakpoints: defaultBreakpoints,
  },
  {
    id: "compact",
    name: "Compact",
    description: "Compact layout for smaller screens",
    layout: [
      { i: "chart", x: 0, y: 0, w: 6, h: 4, minW: 4, minH: 3 },
      { i: "orderbook", x: 6, y: 0, w: 3, h: 2, minW: 2, minH: 2 },
      { i: "recent-trades", x: 9, y: 0, w: 3, h: 2, minW: 2, minH: 2 },
      { i: "depth-chart", x: 0, y: 4, w: 4, h: 2, minW: 3, minH: 2 },
      { i: "order-placement", x: 4, y: 4, w: 4, h: 2, minW: 3, minH: 2 },
      { i: "order-manager", x: 8, y: 4, w: 4, h: 2, minW: 4, minH: 2 },
      { i: "latest-news", x: 0, y: 6, w: 12, h: 2, minW: 3, minH: 2 },
    ],
    breakpoints: defaultBreakpoints,
  },
  {
    id: "analysis",
    name: "Analysis",
    description: "Chart-focused layout for technical analysis",
    layout: [
      { i: "chart", x: 0, y: 0, w: 10, h: 5, minW: 4, minH: 3 },
      { i: "orderbook", x: 10, y: 0, w: 2, h: 3, minW: 2, minH: 2 },
      { i: "recent-trades", x: 10, y: 3, w: 2, h: 2, minW: 2, minH: 2 },
      { i: "depth-chart", x: 0, y: 5, w: 4, h: 2, minW: 3, minH: 2 },
      { i: "order-placement", x: 4, y: 5, w: 4, h: 2, minW: 3, minH: 2 },
      { i: "order-manager", x: 8, y: 5, w: 2, h: 2, minW: 2, minH: 2 },
      { i: "latest-news", x: 10, y: 5, w: 2, h: 2, minW: 2, minH: 2 },
    ],
    breakpoints: defaultBreakpoints,
  },
];

export const useLayoutStore = create<LayoutState>()(
  persist(
    (set, get) => ({
      // Initial state
      layout: defaultLayout,
      breakpoints: defaultBreakpoints,
      currentBreakpoint: "lg",

      templates: defaultTemplates,
      activeTemplate: "professional",

      isDraggable: true,
      isResizable: true,
      isCompactVertical: true,
      margin: [8, 8],
      containerPadding: [8, 8],
      rowHeight: 60,
      cols: { lg: 12, md: 9, sm: 4, xs: 2 },

      visibleWidgets: new Set([
        "chart",
        "orderbook",
        "recent-trades",
        "depth-chart",
        "order-placement",
        "order-manager",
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
        const template = get().templates.find((t) => t.id === templateId);
        if (template) {
          set({
            activeTemplate: templateId,
            layout: template.layout,
            breakpoints: template.breakpoints,
          });
        }
      },

      saveTemplate: (template: Omit<LayoutTemplate, "id">) => {
        const id = `custom-${Date.now()}`;
        const newTemplate: LayoutTemplate = { ...template, id };
        set((state) => ({
          templates: [...state.templates, newTemplate],
        }));
      },

      deleteTemplate: (templateId: string) => {
        set((state) => ({
          templates: state.templates.filter((t) => t.id !== templateId),
          activeTemplate:
            state.activeTemplate === templateId
              ? "professional"
              : state.activeTemplate,
        }));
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
        set({
          layout: defaultLayout,
          breakpoints: defaultBreakpoints,
          activeTemplate: "professional",
          visibleWidgets: new Set([
            "chart",
            "orderbook",
            "recent-trades",
            "depth-chart",
            "order-placement",
            "order-manager",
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
        templates: state.templates.filter((t) => t.id.startsWith("custom-")), // Only persist custom templates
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
        // Add default templates back
        if (state) {
          state.templates = [...defaultTemplates, ...(state.templates || [])];
        }
      },
    }
  )
);
