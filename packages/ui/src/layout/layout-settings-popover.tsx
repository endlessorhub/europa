"use client";

import { useState } from "react";
import { Settings } from "lucide-react";
import { Button } from "../atoms/button";
import { Popover, PopoverContent, PopoverTrigger } from "../atoms/popover";
import { Separator } from "../atoms/separator";
import { Switch } from "../atoms/switch";
import { Label } from "../atoms/label";
import { useLayoutStore } from "./layout-store";

export function LayoutSettingsPopover() {
  const [open, setOpen] = useState(false);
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

  const handleTemplateChange = (templateId: string) => {
    setActiveTemplate(templateId);
    setOpen(false);
  };

  const widgetLabels = {
    chart: "Chart",
    orderbook: "Orderbook",
    "recent-trades": "Recent Trades",
    "depth-chart": "Depth Chart",
    "order-placement": "Order Placement",
    "order-manager": "Order Manager",
    "latest-news": "Latest News",
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className="text-exchange-text-secondary hover:text-exchange-text-primary"
        >
          <Settings className="h-4 w-4" />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className="w-[320px] p-0 bg-exchange-bg-lighter border-exchange-border"
        align="end"
      >
        <div className="p-4">
          <h3 className="text-sm font-medium text-exchange-text-primary mb-3">
            Layout Settings
          </h3>

          {/* Layout Templates */}
          <div className="space-y-2 mb-4">
            <Label className="text-xs text-exchange-text-secondary">
              Layout Template
            </Label>
            <div className="grid grid-cols-2 gap-2">
              {templates.map((template) => (
                <Button
                  key={template.id}
                  variant={activeTemplate === template.id ? "default" : "outline"}
                  size="sm"
                  className="h-8 text-xs"
                  onClick={() => handleTemplateChange(template.id)}
                >
                  {template.name}
                </Button>
              ))}
            </div>
          </div>

          <Separator className="my-4" />

          {/* Layout Controls */}
          <div className="space-y-3 mb-4">
            <Label className="text-xs text-exchange-text-secondary">
              Layout Controls
            </Label>
            <div className="flex items-center justify-between">
              <Label htmlFor="draggable" className="text-sm">
                Draggable
              </Label>
              <Switch
                id="draggable"
                checked={isDraggable}
                onCheckedChange={(checked) =>
                  setLayoutSettings({ isDraggable: checked })
                }
              />
            </div>
            <div className="flex items-center justify-between">
              <Label htmlFor="resizable" className="text-sm">
                Resizable
              </Label>
              <Switch
                id="resizable"
                checked={isResizable}
                onCheckedChange={(checked) =>
                  setLayoutSettings({ isResizable: checked })
                }
              />
            </div>
          </div>

          <Separator className="my-4" />

          {/* Widget Visibility */}
          <div className="space-y-3 mb-4">
            <Label className="text-xs text-exchange-text-secondary">
              Visible Widgets
            </Label>
            <div className="space-y-2 max-h-40 overflow-y-auto">
              {Object.entries(widgetLabels).map(([widgetId, label]) => (
                <div key={widgetId} className="flex items-center justify-between">
                  <Label htmlFor={widgetId} className="text-sm">
                    {label}
                  </Label>
                  <Switch
                    id={widgetId}
                    checked={visibleWidgets.has(widgetId)}
                    onCheckedChange={() => toggleWidget(widgetId)}
                  />
                </div>
              ))}
            </div>
          </div>

          <Separator className="my-4" />

          {/* Reset Buttons */}
          <div className="flex flex-col gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={resetToDefault}
              className="w-full"
            >
              Reset to Default
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                (useLayoutStore.getState() as any).migrateToFullLayout();
                setOpen(false);
              }}
              className="w-full text-xs"
            >
              Force Full Layout (Debug)
            </Button>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
} 