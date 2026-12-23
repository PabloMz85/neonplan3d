import type { PackPart } from "./packs.ts";

export type Point = [number, number];

export function box(x: number, z: number, y: number, w: number, d: number, h: number, color: string): PackPart {
  return { shape: "box", x, z, y, w, d, h, color };
}

export function disk(x: number, z: number, y: number, w: number, d: number, h: number, color: string, axis: "x" | "y" | "z" = "y"): PackPart {
  return { ...box(x, z, y, w, d, h, color), shape: "cyl", axis };
}

/** A flat outline in the item's normalized XY plane, with depth along Z. */
export function outline(points: Point[], z: number, depth: number, color: string): PackPart {
  const left = Math.min(...points.map(([x]) => x));
  const right = Math.max(...points.map(([x]) => x));
  const bottom = Math.min(...points.map(([, y]) => y));
  const top = Math.max(...points.map(([, y]) => y));
  const w = right - left;
  const h = top - bottom;
  return {
    ...box((left + right) / 2, z, bottom, w, depth, h, color),
    axis: "z", shape: "poly",
    pts: points.map(([x, y]) => [(x - left) / w - 0.5, (y - bottom) / h - 0.5]),
  };
}

export function stroke([x1, y1]: Point, [x2, y2]: Point, z: number, depth: number, width: number, color: string): PackPart {
  const length = Math.hypot(x2 - x1, y2 - y1);
  const nx = (y1 - y2) * width / (2 * length);
  const ny = (x2 - x1) * width / (2 * length);
  return outline([[x1 + nx, y1 + ny], [x1 - nx, y1 - ny], [x2 - nx, y2 - ny], [x2 + nx, y2 + ny]], z, depth, color);
}
