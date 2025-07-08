import { create } from "zustand";
import { persist } from "zustand/middleware";
import { ALL_WIDGETS } from "./layout-constants";
import {
  getDefaultLayoutState,
  getTemplateById,
  toggleWidgetVisibility,
  updateLayoutForBreakpoint,
  serializeStateForPersistence,
  deserializeStateFromPersistence
} from "./layout-utils";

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
  migrateToFullLayout: () => void;
}

export const useLayoutStore = create<LayoutState>()(
  persist(
    (set, get) => ({
      // Initial state using utility
      ...getDefaultLayoutState(),

      // Actions
      updateLayout: (layout: LayoutItem[], breakpoint?: string) => {
        const { currentBreakpoint, breakpoints: currentBreakpoints } = get();
        const bp = breakpoint || currentBreakpoint;

        set((state) => updateLayoutForBreakpoint(
          currentBreakpoints,
          state.layout,
          layout,
          bp,
          currentBreakpoint
        ));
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
        const template = getTemplateById(templateId);
        if (template) {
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
        set((state) => ({
          visibleWidgets: toggleWidgetVisibility(state.visibleWidgets, widgetId)
        }));
      },

      setLayoutSettings: (settings) => {
        set((state) => ({ ...state, ...settings }));
      },

      resetToDefault: () => {
        // Clear localStorage to ensure clean state
        localStorage.removeItem('trading-layout-storage');

        set(getDefaultLayoutState());
      },

      migrateToFullLayout: () => {
        const defaultState = getDefaultLayoutState();
        set({
          layout: defaultState.layout,
          breakpoints: defaultState.breakpoints,
          activeTemplate: defaultState.activeTemplate,
          visibleWidgets: new Set(ALL_WIDGETS),
        });
      },
    }),
    {
      name: "trading-layout-storage",
      partialize: serializeStateForPersistence,
      onRehydrateStorage: () => deserializeStateFromPersistence,
    }
  )
); 