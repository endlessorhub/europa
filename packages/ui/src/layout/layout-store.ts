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

const defaultBreakpoints = {
  lg: professionalLgLayout,
  md: professionalMdLayout,
  sm: professionalSmLayout,
  xs: professionalXsLayout,
};

const defaultTemplates: LayoutTemplate[] = [
  {
    id: "professional",
    name: "Professional",
    description: "Optimal layout for active traders",
    layout: professionalLgLayout,
    breakpoints: defaultBreakpoints,
  },
  {
    id: "compact",
    name: "Compact",
    description: "Compact layout for smaller screens",
    layout: professionalSmLayout,
    breakpoints: {
      lg: professionalSmLayout,
      md: professionalSmLayout,
      sm: professionalSmLayout,
      xs: professionalXsLayout,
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
      md: professionalMdLayout,
      sm: professionalSmLayout,
      xs: professionalXsLayout,
    },
  },
];

export const useLayoutStore = create<LayoutState>()(
  persist(
    (set, get) => ({
      // Initial state
      layout: professionalLgLayout,
      breakpoints: defaultBreakpoints,
      currentBreakpoint: "lg",

      templates: defaultTemplates,
      activeTemplate: "professional",

      isDraggable: true,
      isResizable: true,
      isCompactVertical: true,
      margin: [8, 8],
      containerPadding: [8, 8],
      rowHeight: 80,
      cols: { lg: 12, md: 11, sm: 4, xs: 2 },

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
          layout: professionalLgLayout,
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
