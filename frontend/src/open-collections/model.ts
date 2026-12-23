import type { PackSlot } from "../live-parts.ts";
import { box, disk, outline, stroke, type Point } from "../open-shapes.ts";
import type { PackItem, PackPart } from "../packs.ts";

export { box, disk, outline, stroke, type PackItem, type PackPart, type Point };
export type CatalogRow = readonly [key: string, en: string, de: string, size: PackItem["size"], group: string | null, room: string[], electric: boolean, light: boolean];
export type Look = Pick<PackItem, "parts"> & Partial<Pick<PackItem, "mount" | "wall_y" | "surface" | "slots" | "light" | "vehicle" | "hole" | "holes">>;
export type Recipe = (row: CatalogRow) => Look;
export type Reuse = (key: string) => Look;

function catalogId(collectionKey: string, modelKey: string): string {
  const prefix = `pablomz.open_${collectionKey}_`;
  if (prefix.length + modelKey.length <= 40) return prefix + modelKey;
  const compact = modelKey.replaceAll("_", "");
  if (prefix.length + compact.length <= 40) return prefix + compact;
  let suffix = 0;
  for (const char of modelKey) suffix = (Math.imul(suffix, 31) + char.charCodeAt(0)) >>> 0;
  return prefix + compact.slice(0, 32 - prefix.length) + "_" + suffix.toString(36);
}

export function collection(key: string, label: string, rows: readonly CatalogRow[], recipe: Recipe, spanish: (id: string, en: string) => string): PackItem[] {
  return rows.map(row => {
    const [id, en, de, size, group, room, electric] = row;
    const es = spanish(id, en);
    return {
      id: catalogId(key, id), name: { es, en, de }, size, group: group ?? undefined,
      room, electric, mount: "floor", tags: [label, `open ${key.replace("_", " ")}`],
      ...recipe(row),
    };
  });
}

export function reuseFrom(items: readonly PackItem[]): Reuse {
  const byId = new Map(items.map(item => [item.id, item]));
  return id => {
    const item = byId.get("pablomz." + id);
    if (!item) throw new Error(`Missing model: ${id}`);
    const { parts, mount, wall_y, surface, slots, light, vehicle } = item;
    return { parts, mount, wall_y, surface, slots, light, vehicle };
  };
}

export const wood = "#b58a62";
export const oak = "#d1b18b";
export const walnut = "#795948";
export const dark = "#253543";
export const steel = "#869ca4";
export const slate = "#4b6471";
export const white = "#e3e6dc";
export const warm = "#e3cda9";
export const glass = "#7da5b3";
export const sage = "#7f9e84";
export const blue = "#6797ac";
export const amber = "#eca865";
export const rose = "#bd827c";
export const colors = [sage, blue, warm, rose, slate, "#a795a5", walnut, white];
export const wall = { mount: "wall", wall_y: 1.06 } as const;
export const ceiling = { mount: "ceiling" } as const;
export const surface = { mount: "surface" } as const;

export const activity: PackSlot = {
  id: "activity", name: { es: "Estado del equipo", en: "Equipment status", de: "Gerätestatus" },
  domains: ["binary_sensor", "sensor", "switch", "input_boolean", "fan"],
};
export const contact: PackSlot = {
  id: "contact", name: { es: "Contacto de apertura", en: "Opening contact", de: "Öffnungskontakt" },
  domains: ["binary_sensor", "cover", "input_boolean"],
};
export const level: PackSlot = {
  id: "level", name: { es: "Nivel (%)", en: "Level (%)", de: "Füllstand (%)" },
  domains: ["sensor", "number", "input_number"],
};

export function go(x: number, z: number, y: number, w: number, h: number, slot = "activity"): PackPart {
  return { ...box(x, z, y, w, 0.012, h, "#72d3b6"), bind: { slot, kind: "blink" } };
}
export function glow(part: PackPart): PackPart {
  return { ...part, glow: true };
}
export function topBox(x: number, z: number, y: number, w: number, d: number, h: number, color: string, tw: number, td: number): PackPart {
  return { ...box(x, z, y, w, d, h, color), shape: "loft", tw, td };
}
export function evenly<T>(n: number, min: number, max: number, fn: (x: number, i: number) => T): T[] {
  return Array.from({ length: n }, (_, i) => fn(n === 1 ? (min + max) / 2 : min + i*(max-min)/(n-1), i));
}
export function side(a: Point, b: Point, x: number, w: number, thickness: number, color: string): PackPart {
  const p = stroke(a,b,0,w,thickness,color);
  return { ...p, axis:"x", x, z:p.x, w:p.d, d:p.w };
}
export function formatSize(size: PackItem["size"]): string {
  return size.map(n=>Math.round(n*100)).join(" × ") + " cm";
}
