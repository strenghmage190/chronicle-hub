"use client";

import { useRef, useState } from "react";
import {
  clampInkPoint,
  simplifyInkPoints,
  strokePointsToSvgPath,
} from "@/lib/diary/inkStrokeSimplify";
import type { JournalInkPoint, JournalInkStroke, JournalInkTool } from "@/lib/v5/types";

function makeStrokeId(): string {
  return `ink-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export type InkToolMode = "read" | "pen" | "highlighter" | "eraser";

interface JournalInkLayerProps {
  strokes: JournalInkStroke[];
  visible: boolean;
  toolMode: InkToolMode;
  activeColor: string;
  authorUid: string;
  authorName: string;
  onChange: (next: JournalInkStroke[]) => void;
}

export function JournalInkLayer({
  strokes,
  visible,
  toolMode,
  activeColor,
  authorUid,
  authorName,
  onChange,
}: JournalInkLayerProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [draftPoints, setDraftPoints] = useState<JournalInkPoint[] | null>(null);
  const drawingPointerRef = useRef<number | null>(null);

  const isInteractive = toolMode !== "read";

  const toNormalizedPoint = (clientX: number, clientY: number): JournalInkPoint => {
    const svg = svgRef.current;
    if (!svg) return { x: 0, y: 0 };
    const rect = svg.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return { x: 0, y: 0 };
    return clampInkPoint({
      x: ((clientX - rect.left) / rect.width) * 1000,
      y: ((clientY - rect.top) / rect.height) * 1000,
    });
  };

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if (toolMode !== "pen" && toolMode !== "highlighter") return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    drawingPointerRef.current = e.pointerId;
    setDraftPoints([toNormalizedPoint(e.clientX, e.clientY)]);
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (drawingPointerRef.current !== e.pointerId || !draftPoints) return;
    const pt = toNormalizedPoint(e.clientX, e.clientY);
    const last = draftPoints[draftPoints.length - 1];
    if (last && Math.hypot(pt.x - last.x, pt.y - last.y) < 3) return;
    setDraftPoints((prev) => (prev ? [...prev, pt] : [pt]));
  };

  const finishStroke = (e: React.PointerEvent<SVGSVGElement>) => {
    if (drawingPointerRef.current !== e.pointerId || !draftPoints) return;
    drawingPointerRef.current = null;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    const simplified = simplifyInkPoints(draftPoints);
    setDraftPoints(null);
    if (simplified.length === 0) return;

    const tool: JournalInkTool = toolMode === "highlighter" ? "highlighter" : "pen";
    const nextStroke: JournalInkStroke = {
      id: makeStrokeId(),
      tool,
      color: activeColor,
      width: tool === "highlighter" ? 16 : 3.5,
      points: simplified,
      authorUid,
      authorName,
    };
    onChange([...strokes.slice(-119), nextStroke]);
  };

  const handleStrokeClick = (strokeId: string) => {
    if (toolMode !== "eraser") return;
    onChange(strokes.filter((s) => s.id !== strokeId));
  };

  if (!visible && !isInteractive) return null;

  return (
    <svg
      ref={svgRef}
      viewBox="0 0 1000 1000"
      preserveAspectRatio="none"
      aria-label="Camada de anotações à mão livre"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={finishStroke}
      onPointerCancel={finishStroke}
      className="absolute inset-0 h-full w-full"
      style={{
        pointerEvents: isInteractive ? "auto" : "none",
        touchAction: toolMode === "pen" || toolMode === "highlighter" ? "none" : "auto",
        cursor:
          toolMode === "pen" || toolMode === "highlighter"
            ? "crosshair"
            : toolMode === "eraser"
              ? "pointer"
              : "default",
        zIndex: 15,
      }}
    >
      {(visible ? strokes : []).map((stroke) => {
        const d = strokePointsToSvgPath(stroke.points);
        if (!d) return null;
        return (
          <path
            key={stroke.id}
            d={d}
            fill="none"
            stroke={stroke.color}
            strokeWidth={stroke.width}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeOpacity={stroke.tool === "highlighter" ? 0.34 : 0.9}
            onClick={(ev) => {
              if (toolMode === "eraser") {
                ev.stopPropagation();
                handleStrokeClick(stroke.id);
              }
            }}
            style={{
              pointerEvents: toolMode === "eraser" ? "stroke" : "none",
            }}
          />
        );
      })}

      {draftPoints && draftPoints.length > 0 ? (
        <path
          d={strokePointsToSvgPath(draftPoints)}
          fill="none"
          stroke={activeColor}
          strokeWidth={toolMode === "highlighter" ? 16 : 3.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeOpacity={toolMode === "highlighter" ? 0.34 : 0.9}
        />
      ) : null}
    </svg>
  );
}
