"use client";

import { useState, useMemo, useRef, useEffect } from "react";
import type { OrderbookEntry } from "@europa/types";
import { ClientOnly } from "@/components/client-only";

interface DepthChartProps {
  asks: OrderbookEntry[];
  bids: OrderbookEntry[];
  currentPrice?: number;
  onPriceHover?: (price: number | null) => void;
  maxLevels?: number;
}

interface DepthPoint {
  price: number;
  cumulative: number;
  side: "bid" | "ask";
}

export function DepthChart({
  asks = [],
  bids = [],
  currentPrice = 0,
  onPriceHover,
  maxLevels = 20,
}: DepthChartProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [hoveredPoint, setHoveredPoint] = useState<{
    price: number;
    cumulative: number;
  } | null>(null);
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });

  // Process orderbook data into depth chart points
  const depthData = useMemo(() => {
    const bidPoints: DepthPoint[] = [];
    const askPoints: DepthPoint[] = [];

    try {
      // Process bids (buy orders) - cumulative from highest to lowest price
      let bidCumulative = 0;
      const validBids = bids
        .slice(0, maxLevels)
        .filter(
          (bid) =>
            bid &&
            typeof bid.price === "number" &&
            typeof bid.amount === "number"
        );
      validBids
        .sort((a, b) => b.price - a.price) // Highest first
        .forEach((bid) => {
          bidCumulative += bid.amount;
          bidPoints.push({
            price: bid.price,
            cumulative: bidCumulative,
            side: "bid",
          });
        });

      // Process asks (sell orders) - cumulative from lowest to highest price
      let askCumulative = 0;
      const validAsks = asks
        .slice(0, maxLevels)
        .filter(
          (ask) =>
            ask &&
            typeof ask.price === "number" &&
            typeof ask.amount === "number"
        );
      validAsks
        .sort((a, b) => a.price - b.price) // Lowest first
        .forEach((ask) => {
          askCumulative += ask.amount;
          askPoints.push({
            price: ask.price,
            cumulative: askCumulative,
            side: "ask",
          });
        });
    } catch (error) {
      console.warn("Error processing depth data:", error);
    }

    return { bidPoints, askPoints };
  }, [asks, bids, maxLevels]);

  // Chart dimensions and scaling
  const chartBounds = useMemo(() => {
    const allPoints = [...depthData.bidPoints, ...depthData.askPoints];
    if (allPoints.length === 0)
      return { minPrice: 0, maxPrice: 0, maxCumulative: 0 };

    const prices = allPoints
      .map((p) => p.price)
      .filter((p) => typeof p === "number" && !isNaN(p));
    const cumulatives = allPoints
      .map((p) => p.cumulative)
      .filter((c) => typeof c === "number" && !isNaN(c));

    if (prices.length === 0 || cumulatives.length === 0) {
      return { minPrice: 0, maxPrice: 0, maxCumulative: 0 };
    }

    return {
      minPrice: Math.min(...prices),
      maxPrice: Math.max(...prices),
      maxCumulative: Math.max(...cumulatives),
    };
  }, [depthData]);

  // Handle canvas resize
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect;
        setDimensions({ width, height });

        // Set canvas resolution for crisp rendering
        const dpr = window.devicePixelRatio || 1;
        canvas.width = width * dpr;
        canvas.height = height * dpr;
        canvas.style.width = `${width}px`;
        canvas.style.height = `${height}px`;

        const ctx = canvas.getContext("2d");
        if (ctx) {
          ctx.scale(dpr, dpr);
        }
      }
    });

    resizeObserver.observe(canvas);
    return () => resizeObserver.disconnect();
  }, []);

  // Draw the depth chart
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx || dimensions.width === 0 || dimensions.height === 0)
      return;

    const { width, height } = dimensions;
    const padding = { top: 20, right: 20, bottom: 40, left: 60 };
    const chartWidth = width - padding.left - padding.right;
    const chartHeight = height - padding.top - padding.bottom;

    // Clear canvas
    ctx.clearRect(0, 0, width, height);

    if (chartBounds.maxCumulative === 0) {
      // Draw empty state
      ctx.fillStyle = "#6b7280";
      ctx.font = "14px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("No depth data available", width / 2, height / 2);
      return;
    }

    // Helper functions for scaling
    const xScale = (price: number) =>
      padding.left +
      ((price - chartBounds.minPrice) /
        (chartBounds.maxPrice - chartBounds.minPrice)) *
        chartWidth;

    const yScale = (cumulative: number) =>
      padding.top +
      chartHeight -
      (cumulative / chartBounds.maxCumulative) * chartHeight;

    // Draw a simple filled area chart for bids (green)
    if (depthData.bidPoints.length > 0) {
      ctx.fillStyle = "rgba(34, 197, 94, 0.2)";
      ctx.strokeStyle = "#22c55e";
      ctx.lineWidth = 2;

      ctx.beginPath();
      ctx.moveTo(xScale(depthData.bidPoints[0]?.price ?? 0), yScale(0));

      depthData.bidPoints.forEach((point, index) => {
        const x = xScale(point.price);
        const y = yScale(point.cumulative);
        ctx.lineTo(x, y);
      });

      if (depthData.bidPoints.length > 0) {
        const lastPoint = depthData.bidPoints[depthData.bidPoints.length - 1];
        ctx.lineTo(xScale(lastPoint?.price ?? 0), yScale(0));
      }

      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // Draw a simple filled area chart for asks (red)
    if (depthData.askPoints.length > 0) {
      ctx.fillStyle = "rgba(239, 68, 68, 0.2)";
      ctx.strokeStyle = "#ef4444";
      ctx.lineWidth = 2;

      ctx.beginPath();
      ctx.moveTo(xScale(depthData.askPoints[0]?.price ?? 0), yScale(0));

      depthData.askPoints.forEach((point, index) => {
        const x = xScale(point.price);
        const y = yScale(point.cumulative);
        ctx.lineTo(x, y);
      });

      if (depthData.askPoints.length > 0) {
        const lastPoint = depthData.askPoints[depthData.askPoints.length - 1];
        ctx.lineTo(xScale(lastPoint?.price ?? 0), yScale(0));
      }

      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // Draw current price line if available
    if (
      currentPrice > 0 &&
      currentPrice >= chartBounds.minPrice &&
      currentPrice <= chartBounds.maxPrice
    ) {
      ctx.strokeStyle = "#f59e0b";
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 5]);

      const priceX = xScale(currentPrice);
      ctx.beginPath();
      ctx.moveTo(priceX, padding.top);
      ctx.lineTo(priceX, padding.top + chartHeight);
      ctx.stroke();

      ctx.setLineDash([]);
    }

    // Draw hover indicator
    if (hoveredPoint) {
      const x = xScale(hoveredPoint.price);
      const y = yScale(hoveredPoint.cumulative);

      // Hover point
      ctx.fillStyle = "#3b82f6";
      ctx.beginPath();
      ctx.arc(x, y, 4, 0, 2 * Math.PI);
      ctx.fill();
    }

    // Draw basic axes
    ctx.strokeStyle = "#374151";
    ctx.lineWidth = 1;

    // X-axis
    ctx.beginPath();
    ctx.moveTo(padding.left, padding.top + chartHeight);
    ctx.lineTo(padding.left + chartWidth, padding.top + chartHeight);
    ctx.stroke();

    // Y-axis
    ctx.beginPath();
    ctx.moveTo(padding.left, padding.top);
    ctx.lineTo(padding.left, padding.top + chartHeight);
    ctx.stroke();
  }, [dimensions, depthData, chartBounds, hoveredPoint, currentPrice]);

  // Handle mouse movement for hover effects
  const handleMouseMove = (event: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas || chartBounds.maxCumulative === 0) return;

    const rect = canvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    const padding = { top: 20, right: 20, bottom: 40, left: 60 };
    const chartWidth = dimensions.width - padding.left - padding.right;
    const chartHeight = dimensions.height - padding.top - padding.bottom;

    // Check if mouse is within chart area
    if (
      x < padding.left ||
      x > padding.left + chartWidth ||
      y < padding.top ||
      y > padding.top + chartHeight
    ) {
      setHoveredPoint(null);
      onPriceHover?.(null);
      return;
    }

    // Convert mouse position to price and find closest point
    const mousePrice =
      chartBounds.minPrice +
      ((x - padding.left) / chartWidth) *
        (chartBounds.maxPrice - chartBounds.minPrice);

    // Find closest data point
    const allPoints = [...depthData.bidPoints, ...depthData.askPoints];
    if (allPoints.length === 0) return;

    let closestPoint = allPoints[0];
    let minDistance = Math.abs(closestPoint?.price ?? 0 - mousePrice);

    for (const point of allPoints) {
      const distance = Math.abs(point?.price ?? 0 - mousePrice);
      if (distance < minDistance) {
        minDistance = distance;
        closestPoint = point;
      }
    }

    if (closestPoint) {
      setHoveredPoint(closestPoint);
      onPriceHover?.(closestPoint.price);
    }
  };

  const handleMouseLeave = () => {
    setHoveredPoint(null);
    onPriceHover?.(null);
  };

  const formatPrice = (price: number) =>
    price.toLocaleString(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  const formatAmount = (amount: number) => amount.toFixed(4);

  return (
    <ClientOnly>
      <div className="flex flex-col h-full">
        {/* Chart header with stats */}
        <div className="px-3 py-2 border-b border-exchange-border bg-exchange-bg">
          <div className="flex justify-between items-center text-xs">
            <div className="space-x-4">
              <span className="text-green-500">
                Bids: {depthData.bidPoints.length}
              </span>
              <span className="text-red-500">
                Asks: {depthData.askPoints.length}
              </span>
            </div>
            {hoveredPoint && (
              <div className="text-exchange-text-primary">
                Price: {formatPrice(hoveredPoint.price)} | Volume:{" "}
                {formatAmount(hoveredPoint.cumulative)}
              </div>
            )}
          </div>
        </div>

        {/* Chart canvas */}
        <div className="flex-1 relative">
          <canvas
            ref={canvasRef}
            className="w-full h-full cursor-crosshair"
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
          />

          {/* Legend */}
          <div className="absolute top-2 right-2 bg-exchange-bg border border-exchange-border rounded p-2 text-xs space-y-1">
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-green-500/20 border border-green-500 rounded"></div>
              <span className="text-green-500">Bids</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-red-500/20 border border-red-500 rounded"></div>
              <span className="text-red-500">Asks</span>
            </div>
            {currentPrice > 0 && (
              <div className="flex items-center space-x-2">
                <div className="w-3 h-1 bg-yellow-500 rounded"></div>
                <span className="text-yellow-500">Current Price</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </ClientOnly>
  );
}
