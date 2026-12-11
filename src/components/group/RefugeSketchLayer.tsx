"use client";

import { useRef, useState, type PointerEvent } from "react";
import { smoothSketchPoints } from "@/lib/map/hexGrid";
import { buildShapeSketchPoints } from "@/lib/map/sketchGeometry";
import type {
  CampaignMapLabel, CampaignMapPin, CampaignMapPoint, CampaignMapRoute, CampaignMapSketch,
} from "@/lib/v5/types";

export type RefugeDrawingTool = "free" | "line" | "rect" | "circle" | "arrow" | "route" | "pin" | "label" | "eraser";

export const REFUGE_DRAWING_TOOLS: Record<RefugeDrawingTool, string> = {
  free: "Traço livre",
  line: "Linha",
  rect: "Retângulo",
  circle: "Círculo",
  arrow: "Seta",
  route: "Rota",
  pin: "Marcador",
  label: "Rótulo",
  eraser: "Borracha",
};

interface RefugeSketchLayerProps {
  bounds: { x: number; y: number; width: number; height: number };
  tool: RefugeDrawingTool | null;
  color: string;
  weight: number;
  dashed: boolean;
  sketches: CampaignMapSketch[];
  pins: CampaignMapPin[];
  routes: CampaignMapRoute[];
  labels: CampaignMapLabel[];
  onDraw: (points: CampaignMapPoint[]) => void;
  onErase?: (sketch: CampaignMapSketch) => void;
  canErase?: (sketch: CampaignMapSketch) => boolean;
}

export function RefugeSketchLayer({
  bounds, tool, color, weight, dashed, sketches, pins, routes, labels, onDraw, onErase, canErase,
}: RefugeSketchLayerProps) {
  const pointsRef = useRef<CampaignMapPoint[]>([]);
  const [preview, setPreview] = useState<CampaignMapPoint[]>([]);

  function mapPoint(event: PointerEvent<SVGRectElement>) {
    const transform = event.currentTarget.ownerSVGElement?.getScreenCTM();
    if (!transform) return null;
    const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(transform.inverse());
    return {
      lng: Math.max(bounds.x, Math.min(bounds.x + bounds.width, point.x)),
      lat: -Math.max(bounds.y, Math.min(bounds.y + bounds.height, point.y)),
    };
  }

  function extendStroke(point: CampaignMapPoint) {
    const [start] = pointsRef.current;
    if (!start || !tool || tool === "eraser") return [];
    if (tool === "free" || tool === "route") {
      const last = pointsRef.current.at(-1)!;
      if (Math.hypot(point.lat - last.lat, point.lng - last.lng) > 1) {
        pointsRef.current.push(point);
      }
      return [...pointsRef.current];
    }
    if (tool === "pin" || tool === "label") return [point];
    return buildShapeSketchPoints(tool, start, point);
  }

  function drawStroke(points: CampaignMapPoint[], stroke: string, strokeWidth: number, isDashed: boolean) {
    return (
      <polyline
        points={points.map(({ lat, lng }) => `${lng},${-lat}`).join(" ")}
        fill="none"
        stroke={stroke}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray={isDashed ? "7 5" : undefined}
      />
    );
  }

  return (
    <g pointerEvents="none">
      {routes.map((route) => (
        <g key={route.id}>
          <title>{route.name}</title>
          {drawStroke(route.points, route.color, route.weight, route.style === "dashed")}
          {route.points[0] && <text x={route.points[0].lng + 6} y={-route.points[0].lat - 5} fill={route.color} fontSize={10}>{route.name}</text>}
        </g>
      ))}
      {sketches.map((sketch) => (
        <g key={sketch.id}>
          {drawStroke(sketch.points, sketch.color, sketch.weight, sketch.style === "dashed")}
          {tool === "eraser" && canErase?.(sketch) && (
            <polyline
              points={sketch.points.map(({ lat, lng }) => `${lng},${-lat}`).join(" ")}
              fill="none"
              stroke="transparent"
              strokeWidth={Math.max(18, sketch.weight)}
              pointerEvents="stroke"
              className="cursor-pointer"
              onClick={() => onErase?.(sketch)}
            />
          )}
        </g>
      ))}
      {pins.map((pin) => (
        <g key={pin.id} transform={`translate(${pin.lng}, ${-pin.lat})`}>
          <circle r={5} fill={pin.color} stroke="var(--text-primary)" />
          <text x={8} y={4} fill="var(--text-primary)" fontSize={11} paintOrder="stroke" stroke="var(--bg-base)" strokeWidth={3}>{pin.label}</text>
        </g>
      ))}
      {labels.map((label) => (
        <text key={label.id} x={label.lng} y={-label.lat} fill={label.color} fontSize={13} paintOrder="stroke" stroke="var(--bg-base)" strokeWidth={3}>{label.text}</text>
      ))}
      {drawStroke(preview, color, weight, dashed)}
      {tool && tool !== "eraser" && (
        <rect
          {...bounds}
          fill="transparent"
          pointerEvents="all"
          className="touch-none cursor-crosshair"
          onPointerDown={(event) => {
            if (!event.isPrimary || event.button !== 0) return;
            const point = mapPoint(event);
            if (!point) return;
            event.currentTarget.setPointerCapture(event.pointerId);
            pointsRef.current = [point];
          }}
          onPointerMove={(event) => {
            if (!event.isPrimary || !pointsRef.current.length) return;
            const point = mapPoint(event);
            if (point) setPreview(extendStroke(point));
          }}
          onPointerUp={(event) => {
            if (!event.isPrimary || !pointsRef.current.length) return;
            const point = mapPoint(event);
            const points = point ? extendStroke(point) : [];
            pointsRef.current = [];
            setPreview([]);
            if (!points.length) return;
            onDraw(tool === "free" || tool === "route" ? smoothSketchPoints(points, tool === "route" ? 195 : 290) : points);
          }}
          onLostPointerCapture={() => {
            pointsRef.current = [];
            setPreview([]);
          }}
        />
      )}
    </g>
  );
}
