"use client";

import { useCallback, useMemo } from "react";
import { Responsive, WidthProvider } from "react-grid-layout";
import { useLayoutStore } from "@/lib/layout-store";
import { ClientOnly } from "@/components/client-only";
import "react-grid-layout/css/styles.css";
import "react-resizable/css/styles.css";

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

  // Filter layouts to only include visible widgets
  const visibleLayout = useMemo(() => {
    return layout.filter((item) => visibleWidgets.has(item.i));
  }, [layout, visibleWidgets]);

  const visibleBreakpoints = useMemo(() => {
    const filtered: Record<string, typeof layout> = {};
    Object.entries(breakpoints).forEach(([bp, layoutItems]) => {
      filtered[bp] = layoutItems.filter((item) => visibleWidgets.has(item.i));
    });
    return filtered;
  }, [breakpoints, visibleWidgets]);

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
      const newLayout = visibleBreakpoints[newBreakpoint] || visibleLayout;
      updateBreakpoint(newBreakpoint, newLayout);
    },
    [updateBreakpoint, visibleBreakpoints, visibleLayout]
  );

  // Render visible children
  const visibleChildren = useMemo(() => {
    return Object.entries(children).filter(([key]) => visibleWidgets.has(key));
  }, [children, visibleWidgets]);

  return (
    <ClientOnly fallback={<div className="min-h-screen bg-exchange-bg" />}>
      <div className={`w-full ${className}`}>
        <ResponsiveGridLayout
          className="layout"
          layouts={visibleBreakpoints}
          onLayoutChange={handleLayoutChange}
          onBreakpointChange={handleBreakpointChange}
          breakpoints={{ lg: 1200, md: 996, sm: 768, xs: 480 }}
          cols={cols}
          rowHeight={rowHeight}
          width={1200}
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
          {visibleChildren.map(([key, child]) => (
            <div
              key={key}
              className="exchange-card overflow-hidden"
              data-grid={{
                ...visibleLayout.find((item) => item.i === key),
                isDraggable: isDraggable,
                isResizable: isResizable,
              }}
            >
              {child}
            </div>
          ))}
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
