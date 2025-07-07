"use client";

import { useCallback, useMemo } from "react";
import { Responsive, WidthProvider } from "react-grid-layout";
import { useLayoutStore } from "./layout-store";
import { ClientOnly } from "../client-only";

const ResponsiveGridLayout = WidthProvider(Responsive);

interface DragDropLayoutProps {
  children: Record<string, React.ReactNode>;
  className?: string;
}

export function DragDropLayout({
  children,
  className = "",
}: DragDropLayoutProps) {
  const {
    layout,
    breakpoints,
    currentBreakpoint,
    isDraggable,
    isResizable,
    isCompactVertical,
    margin,
    containerPadding,
    rowHeight,
    cols,
    visibleWidgets,
    updateLayout,
    updateBreakpoint,
  } = useLayoutStore();

  // Use all layout items, but hide non-visible ones with CSS
  const fullLayout = useMemo(() => {
    return layout;
  }, [layout]);

  const fullBreakpoints = useMemo(() => {
    return breakpoints;
  }, [breakpoints]);

  // Handle layout changes
  const handleLayoutChange = useCallback(
    (newLayout: any[], allLayouts: Record<string, any[]>) => {
      updateLayout(newLayout, currentBreakpoint);
    },
    [updateLayout, currentBreakpoint]
  );

  // Handle breakpoint changes
  const handleBreakpointChange = useCallback(
    (newBreakpoint: string, newCols: number) => {
      const newLayout = fullBreakpoints[newBreakpoint] || fullLayout;
      updateBreakpoint(newBreakpoint, newLayout);
    },
    [updateBreakpoint, fullBreakpoints, fullLayout]
  );

  // Render all children, but we'll hide them with CSS instead of filtering
  const allChildren = useMemo(() => {
    const allEntries = Object.entries(children);
    
    // Debug: Check for mismatches
    const visibleWidgetIds = Array.from(visibleWidgets);
    const layoutWidgetIds = fullLayout.map((item: any) => item.i);
    const childrenKeys = Object.keys(children);
    
    console.log('Debug Layout State:', {
      visibleWidgets: visibleWidgetIds,
      layoutWidgets: layoutWidgetIds,
      childrenKeys,
      currentBreakpoint,
      activeTemplate: useLayoutStore.getState().activeTemplate,
      hasDepthChart: visibleWidgetIds.includes('depth-chart'),
      hasLatestNews: visibleWidgetIds.includes('latest-news'),
      totalCount: allEntries.length
    });
    
    return allEntries;
  }, [children, visibleWidgets, fullLayout, currentBreakpoint]);

  return (
    <ClientOnly fallback={<div className="min-h-screen bg-exchange-bg" />}>
      <div className={`w-full ${className}`}>
        <ResponsiveGridLayout
          className="layout"
          layouts={fullBreakpoints}
          onLayoutChange={handleLayoutChange}
          onBreakpointChange={handleBreakpointChange}
          breakpoints={{ lg: 1200, md: 996, sm: 768, xs: 480, xxs: 0 }}
          cols={cols}
          rowHeight={rowHeight}
          isDraggable={isDraggable}
          isResizable={isResizable}
          compactType={isCompactVertical ? "vertical" : null}
          margin={margin}
          containerPadding={containerPadding}
          useCSSTransforms={true}
          preventCollision={false}
          autoSize={true}
          resizeHandles={["se"]}
          draggableHandle=".widget-header"
        >
          {allChildren.map(([key, child]: [string, React.ReactNode]) => {
            const layoutItem = fullLayout.find((item: any) => item.i === key);
            
            // Skip rendering if layout item is not found
            if (!layoutItem) {
              console.warn(`Layout item not found for widget: ${key}`);
              return null;
            }
            
            // Check if widget should be visible
            const isVisible = visibleWidgets.has(key);
            
            return (
              <div
                key={key}
                className="exchange-card overflow-hidden"
                style={{
                  display: isVisible ? 'block' : 'none'
                }}
                data-grid={{
                  ...layoutItem,
                  isDraggable: isDraggable,
                  isResizable: isResizable,
                }}
              >
                {child}
              </div>
            );
          })}
        </ResponsiveGridLayout>
      </div>
    </ClientOnly>
  );
}

// Layout control component
export function LayoutControls() {
  const {
    templates,
    activeTemplate,
    isDraggable,
    isResizable,
    visibleWidgets,
    setActiveTemplate,
    toggleWidget,
    setLayoutSettings,
    resetToDefault,
  } = useLayoutStore();

  return (
    <div className="flex items-center gap-4 p-4 bg-exchange-bg-light border-b border-exchange-border">
      {/* Template Selector */}
      <div className="flex items-center gap-2">
        <label className="text-sm font-medium text-exchange-text-secondary">
          Layout:
        </label>
        <select
          value={activeTemplate || ""}
          onChange={(e) => setActiveTemplate(e.target.value)}
          className="px-3 py-1 text-sm bg-exchange-bg-lighter border border-exchange-border rounded"
        >
          {templates.map((template) => (
            <option key={template.id} value={template.id}>
              {template.name}
            </option>
          ))}
        </select>
      </div>

      {/* Layout Settings */}
      <div className="flex items-center gap-2">
        <label className="flex items-center gap-1 text-sm">
          <input
            type="checkbox"
            checked={isDraggable}
            onChange={(e) =>
              setLayoutSettings({ isDraggable: e.target.checked })
            }
            className="rounded"
          />
          <span className="text-exchange-text-secondary">Draggable</span>
        </label>
        <label className="flex items-center gap-1 text-sm">
          <input
            type="checkbox"
            checked={isResizable}
            onChange={(e) =>
              setLayoutSettings({ isResizable: e.target.checked })
            }
            className="rounded"
          />
          <span className="text-exchange-text-secondary">Resizable</span>
        </label>
      </div>

      {/* Widget Toggles */}
      <div className="flex items-center gap-2">
        <span className="text-sm font-medium text-exchange-text-secondary">
          Widgets:
        </span>
        {[
          "chart",
          "orderbook",
          "recent-trades",
          "depth-chart",
          "order-placement",
          "order-manager",
          "latest-news",
        ].map((widget) => (
          <label key={widget} className="flex items-center gap-1 text-sm">
            <input
              type="checkbox"
              checked={visibleWidgets.has(widget)}
              onChange={() => toggleWidget(widget)}
              className="rounded"
            />
            <span className="text-exchange-text-secondary capitalize">
              {widget.replace("-", " ")}
            </span>
          </label>
        ))}
      </div>

      {/* Reset Button */}
      <button
        onClick={resetToDefault}
        className="px-3 py-1 text-sm bg-exchange-bg-lighter border border-exchange-border rounded hover:bg-exchange-bg-light transition-colors"
      >
        Reset
      </button>
    </div>
  );
}
