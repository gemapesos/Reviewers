import type { ReactNode } from "react";

/** Site figure language: ink on paper-deep. */
export const PAPER = "#ebe6db";
export const INK = "#1a1814";
export const MUTED = "#6a645a";
export const SERIF = "var(--font-serif), Georgia, serif";
export const SANS = "var(--font-sans), system-ui, sans-serif";

type Anchor = "start" | "middle" | "end";

type CanvasProps = {
  width: number;
  height: number;
  titleId: string;
  title: string;
  children: ReactNode;
};

/** Accessible SVG root with the paper background already painted. */
export function Canvas({
  width,
  height,
  titleId,
  title,
  children,
}: CanvasProps) {
  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-labelledby={titleId}
      className="h-auto w-full"
    >
      <title id={titleId}>{title}</title>
      <rect width={width} height={height} fill={PAPER} />
      {children}
    </svg>
  );
}

/** Arrowhead marker. Give each figure its own id; several share a page. */
export function ArrowMarker({ id }: { id: string }) {
  return (
    <marker
      id={id}
      viewBox="0 0 10 10"
      refX="8"
      refY="5"
      markerWidth="6"
      markerHeight="6"
      orient="auto-start-reverse"
    >
      <path
        d="M2 1L8 5L2 9"
        fill="none"
        stroke={INK}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </marker>
  );
}

type TextProps = {
  x: number;
  y: number;
  anchor?: Anchor;
  size?: number;
  children: ReactNode;
};

/** Serif label for the things in the drawing. */
export function Label({
  x,
  y,
  anchor = "start",
  size = 16,
  children,
}: TextProps) {
  return (
    <text
      x={x}
      y={y}
      textAnchor={anchor}
      fill={INK}
      fontFamily={SERIF}
      fontSize={size}
    >
      {children}
    </text>
  );
}

/** Muted sans note: what a part does, a unit, a small aside. */
export function Kicker({
  x,
  y,
  anchor = "start",
  size = 12,
  children,
}: TextProps) {
  return (
    <text
      x={x}
      y={y}
      textAnchor={anchor}
      fill={MUTED}
      fontFamily={SANS}
      fontSize={size}
      letterSpacing="0.05em"
    >
      {children}
    </text>
  );
}

/** Point on a circle. Degrees run clockwise on screen from +x (SVG y points down). */
export function polar(
  cx: number,
  cy: number,
  r: number,
  deg: number,
): [number, number] {
  const rad = (deg * Math.PI) / 180;
  return [round(cx + r * Math.cos(rad)), round(cy + r * Math.sin(rad))];
}

export function round(value: number): number {
  return Math.round(value * 10) / 10;
}
