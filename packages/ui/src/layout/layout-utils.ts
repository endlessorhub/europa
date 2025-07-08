import { LayoutState, LayoutItem } from "./layout-store";
import { ALL_WIDGETS, LAYOUT_TEMPLATES, PROFESSIONAL_LAYOUTS } from "./layout-constants";

// State validation utilities
export const validateLayoutState = (state: Partial<LayoutState>): Partial<LayoutState> => {
  const allAvailableWidgets = new Set(ALL_WIDGETS);

  // Ensure visibleWidgets only contains widgets that exist in available widgets
  if (state.visibleWidgets) {
    const validVisibleWidgets = new Set(
      Array.from(state.visibleWidgets).filter(widget =>
        allAvailableWidgets.has(widget as any)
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

// Migration utilities
export const shouldMigrateLayout = (state: Partial<LayoutState>): boolean => {
  if (!state.layout) return true;

  const currentLayoutWidgets = new Set(state.layout.map(item => item.i));
  const hasDepthChart = currentLayoutWidgets.has('depth-chart');
  const hasLatestNews = currentLayoutWidgets.has('latest-news');

  return !hasDepthChart || !hasLatestNews || state.activeTemplate === 'standard';
};

export const migrateLayoutState = (): Partial<LayoutState> => {
  return {
    layout: PROFESSIONAL_LAYOUTS.lg,
    breakpoints: PROFESSIONAL_LAYOUTS,
    activeTemplate: 'professional',
    visibleWidgets: new Set(ALL_WIDGETS),
  };
};

// Template utilities
export const getTemplateById = (templateId: string) => {
  return LAYOUT_TEMPLATES.find(t => t.id === templateId);
};

export const getTemplateWidgets = (templateId: string): Set<string> => {
  const template = getTemplateById(templateId);
  return template ? new Set(template.layout.map(item => item.i)) : new Set();
};

// Default state utilities
export const getDefaultLayoutState = (): Omit<LayoutState, 'updateLayout' | 'updateBreakpoint' | 'setActiveTemplate' | 'toggleWidget' | 'setLayoutSettings' | 'resetToDefault' | 'migrateToFullLayout'> => ({
  layout: PROFESSIONAL_LAYOUTS.lg,
  breakpoints: PROFESSIONAL_LAYOUTS,
  currentBreakpoint: "lg",
  templates: LAYOUT_TEMPLATES,
  activeTemplate: "professional",
  visibleWidgets: new Set(ALL_WIDGETS),
  margin: [6, 6] as [number, number],
  containerPadding: [6, 6] as [number, number],
  rowHeight: 70,
  cols: { lg: 12, md: 11, sm: 9, xs: 6, xxs: 4 },
  isDraggable: true,
  isResizable: true,
  isCompactVertical: true,
});

// Widget management utilities
export const toggleWidgetVisibility = (
  currentWidgets: Set<string>,
  widgetId: string
): Set<string> => {
  const newVisibleWidgets = new Set(currentWidgets);
  if (newVisibleWidgets.has(widgetId)) {
    newVisibleWidgets.delete(widgetId);
  } else {
    newVisibleWidgets.add(widgetId);
  }
  return newVisibleWidgets;
};

// Layout update utilities
export const updateLayoutForBreakpoint = (
  currentBreakpoints: Record<string, LayoutItem[]>,
  currentLayout: LayoutItem[],
  newLayout: LayoutItem[],
  breakpoint: string,
  currentBreakpoint: string
) => ({
  layout: breakpoint === currentBreakpoint ? newLayout : currentLayout,
  breakpoints: {
    ...currentBreakpoints,
    [breakpoint]: newLayout,
  },
});

// Persistence utilities
export const serializeStateForPersistence = (state: LayoutState) => ({
  layout: state.layout,
  breakpoints: state.breakpoints,
  activeTemplate: state.activeTemplate,
  visibleWidgets: Array.from(state.visibleWidgets), // Convert Set to Array for persistence
  isDraggable: state.isDraggable,
  isResizable: state.isResizable,
  isCompactVertical: state.isCompactVertical,
});

export const deserializeStateFromPersistence = (state: any) => {
  if (state && Array.isArray(state.visibleWidgets)) {
    state.visibleWidgets = new Set(state.visibleWidgets);
  }

  // Always use current templates
  if (state) {
    state.templates = LAYOUT_TEMPLATES;

    // Handle migration if needed
    if (shouldMigrateLayout(state)) {
      Object.assign(state, migrateLayoutState());
    }

    // Validate and fix any inconsistencies
    validateLayoutState(state);
  }

  return state;
}; 