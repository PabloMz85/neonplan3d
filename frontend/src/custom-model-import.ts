import { BIND_KINDS, type PartBind } from "./live-parts.ts";
import type { PackItem, PackPart } from "./packs.ts";
import { GLB_MAGIC, readGltf, readObj, readStl } from "./import/mesh.ts";

export const MAX_MODEL_FILE_BYTES = 512 * 1024;
export const MAX_MESH_FILE_BYTES = 16 * 1024 * 1024;
const MAX_TRIANGLES = 12_000;
const AXES = ["x", "y", "z"] as const;
const COLOR = /^(#[0-9a-f]{6}|body|fabric|cushion|wood|white|front|metal|dark|glass|plant|pot|accent)$/i;

function invalid(path: string): never {
  throw new Error(path);
}

function object(value: unknown, path: string, keys: string): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) invalid(path);
  const record = value as Record<string, unknown>;
  const allowed = keys.split(" ");
  for (const key of Object.keys(record)) if (!allowed.includes(key)) invalid(`${path}.${key}`);
  return record;
}

function list<T>(value: unknown, path: string, min: number, max: number, read: (element: unknown, path: string) => T): T[] {
  if (!Array.isArray(value) || value.length < min || value.length > max) invalid(path);
  return value.map((element, index) => read(element, `${path}[${index}]`));
}

function numeric(value: unknown, path: string, min: number, max: number): number {
  if (typeof value !== "number" || !Number.isFinite(value) || value < min || value > max) invalid(path);
  return value;
}

function text(value: unknown, path: string, pattern: RegExp): string {
  if (typeof value !== "string" || !pattern.test(value)) invalid(path);
  return value;
}

function choice<T>(value: unknown, path: string, options: readonly T[]): T {
  const match = options.find((option) => option === value);
  return match ?? invalid(path);
}

function names(value: unknown, path: string): Record<string, string> {
  if (!value || typeof value !== "object" || Array.isArray(value)) invalid(path);
  const entries = Object.entries(value);
  if (!entries.length || entries.length > 10) invalid(path);
  return Object.fromEntries(entries.map(([lang, name]) => [
    text(lang, path, /^(?:[a-z]{2,3}|[a-z]{2}-[a-z]{2})$/i).toLowerCase(),
    text(name, `${path}.${lang}`, /^.{1,80}$/u).trim() || invalid(`${path}.${lang}`),
  ]));
}

function meshPart(value: unknown, path: string): NonNullable<PackPart["mesh"]> {
  const raw = object(value, path, "v i");
  function decode(field: "v" | "i"): { encoded: string; view: DataView } {
    const key = `${path}.${field}`;
    const encoded = text(raw[field], key, /^[A-Za-z0-9+/]+$/);
    if (encoded.length > 288_000 || encoded.length % 8 !== 0) invalid(key);
    const bytes = Uint8Array.from(atob(encoded), (char) => char.charCodeAt(0));
    return { encoded, view: new DataView(bytes.buffer) };
  }
  const vertices = decode("v");
  const indices = decode("i");
  for (let offset = 0; offset < indices.view.byteLength; offset += 2) {
    if (indices.view.getUint16(offset, true) >= vertices.view.byteLength / 6) invalid(`${path}.i`);
  }
  return { v: vertices.encoded, i: indices.encoded };
}

function part(value: unknown, path: string): PackPart {
  const raw = object(value, path, "shape x z y w d h color top edges axis rot tx tz tw td pts mesh bind");
  const n = (key: string, min: number, max: number) => numeric(raw[key], `${path}.${key}`, min, max);
  const shape = choice(raw.shape, `${path}.shape`, ["box", "cyl", "loft", "poly", "mesh"] as const);
  const out: PackPart = {
    shape, x: n("x", -0.5, 0.5), z: n("z", -0.5, 0.5), y: n("y", 0, 1),
    w: n("w", 0.001, 1), d: n("d", 0.001, 1), h: n("h", 0.001, 1),
    color: text(raw.color, `${path}.color`, COLOR).toLowerCase(),
  };
  if (out.y + out.h > 1 + 1e-9) invalid(`${path}.h`);
  if (raw.top !== undefined) out.top = text(raw.top, `${path}.top`, COLOR).toLowerCase();
  if (raw.edges !== undefined) out.edges = choice(raw.edges, `${path}.edges`, [true, false, "glow", "faint"] as const);
  if (raw.axis !== undefined) out.axis = choice(raw.axis, `${path}.axis`, AXES);
  if (raw.rot !== undefined) out.rot = n("rot", -360, 360);
  for (const key of ["tx", "tz", "tw", "td"] as const) {
    if (raw[key] === undefined) continue;
    if (shape !== "loft") invalid(`${path}.${key}`);
    out[key] = key === "tx" || key === "tz" ? n(key, -0.5, 0.5) : n(key, 0.001, 1);
  }
  if (shape === "poly") out.pts = list(raw.pts, `${path}.pts`, 3, 24, (point, p) => list(point, p, 2, 2, (v, k) => numeric(v, k, -0.5, 0.5)) as [number, number]);
  else if (raw.pts !== undefined) invalid(`${path}.pts`);
  if (shape === "mesh") out.mesh = meshPart(raw.mesh, `${path}.mesh`);
  else if (raw.mesh !== undefined) invalid(`${path}.mesh`);
  if (raw.bind !== undefined) {
    const key = `${path}.bind`;
    const bind = object(raw.bind, key, "slot kind hinge axis amount");
    const live: PartBind = { slot: text(bind.slot, `${key}.slot`, /^[a-z0-9_]{1,24}$/), kind: choice(bind.kind, `${key}.kind`, BIND_KINDS) };
    if (bind.hinge !== undefined) live.hinge = choice(bind.hinge, `${key}.hinge`, ["left", "right", "top", "bottom"] as const);
    if (bind.axis !== undefined) live.axis = choice(bind.axis, `${key}.axis`, AXES);
    if (bind.amount !== undefined) live.amount = numeric(bind.amount, `${key}.amount`, 0, 180);
    out.bind = live;
  }
  return out;
}

/** Reads one data-only model. Its plan-local ID is assigned by the editor. */
export function parseCustomModel(source: string): Omit<PackItem, "id"> {
  let value: unknown;
  try { value = JSON.parse(source); } catch { invalid("JSON"); }
  const raw = object(value, "model", "id name size parts slots mount wall_y surface electric fixed_size tags");
  const parts = list(raw.parts, "parts", 1, 400, part);
  if (parts.reduce((sum, p) => sum + (p.mesh?.i.length ?? 0) / 8, 0) > MAX_TRIANGLES) invalid("parts.mesh (12,000 triangles)");
  const model: Omit<PackItem, "id"> = {
    name: names(raw.name, "name"),
    size: list(raw.size, "size", 3, 3, (v, path) => numeric(v, path, 0.01, 10)) as PackItem["size"],
    parts,
    group: "mine",
  };
  if (raw.id !== undefined) text(raw.id, "id", /^[a-z0-9][a-z0-9_.-]{0,39}$/);
  if (raw.mount !== undefined) model.mount = choice(raw.mount, "mount", ["floor", "surface", "wall", "ceiling"] as const);
  if (raw.wall_y !== undefined) model.wall_y = numeric(raw.wall_y, "wall_y", 0, 3);
  for (const flag of ["surface", "electric", "fixed_size"] as const) {
    if (raw[flag] !== undefined) model[flag] = choice(raw[flag], flag, [true, false]);
  }
  if (raw.tags !== undefined) model.tags = list(raw.tags, "tags", 0, 12, (v, p) => text(v, p, /^.{1,30}$/u));
  if (raw.slots !== undefined) {
    model.slots = list(raw.slots, "slots", 0, 8, (value, path) => {
      const slot = object(value, path, "id name domains");
      const id = text(slot.id, `${path}.id`, /^[a-z0-9_]{1,24}$/);
      const name = names(slot.name, `${path}.name`);
      const domains = slot.domains === undefined ? undefined : list(slot.domains, `${path}.domains`, 0, 8, (v, p) => text(v, p, /^[a-z_]{2,30}$/));
      return { id, name, ...(domains ? { domains } : {}) };
    });
  }
  const slots = new Set(model.slots?.map(({ id }) => id));
  if (slots.size !== (model.slots?.length ?? 0)) invalid("slots.id");
  if (parts.some(({ bind }) => bind && !slots.has(bind.slot))) invalid("parts.bind.slot");
  return model;
}

export function customModelFormat(name: string): "json" | "glb" | "obj" | "stl" | null {
  const suffix = name.toLowerCase().split(".").pop();
  return suffix === "json" || suffix === "glb" || suffix === "obj" || suffix === "stl" ? suffix : null;
}

export function customModelFileLimit(format: NonNullable<ReturnType<typeof customModelFormat>>): number {
  return format === "json" ? MAX_MODEL_FILE_BYTES : MAX_MESH_FILE_BYTES;
}

/** Entry point shared by the editor and offline model authoring tools. */
export function parseCustomModelFile(name: string, bytes: Uint8Array): Omit<PackItem, "id"> {
  const format = customModelFormat(name);
  if (!format) invalid("model_format");
  if (bytes.byteLength > customModelFileLimit(format)) invalid(format === "json" ? "model_file_limit" : "mesh_file_limit");
  return format === "json" ? parseCustomModel(new TextDecoder().decode(bytes)) : parseCustomMesh(name, format, bytes);
}

function encodeWords(words: number[]): string {
  let bytes = "";
  for (const word of words) bytes += String.fromCharCode(word & 0xff, word >>> 8);
  return btoa(bytes);
}

/** Place a static mesh on its base, preserving proportions within the plan's size limits. */
export function parseCustomMesh(name: string, format: "glb" | "obj" | "stl", bytes: Uint8Array): Omit<PackItem, "id"> {
  if (bytes.byteLength > MAX_MESH_FILE_BYTES) invalid("mesh_file_limit");
  if (format === "glb" && (bytes.byteLength < 12 || new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength).getUint32(0, true) !== GLB_MAGIC)) invalid("mesh_geometry");
  const tris = format === "glb" ? readGltf(bytes, MAX_TRIANGLES) :
    format === "obj" ? readObj(new TextDecoder().decode(bytes), MAX_TRIANGLES) : readStl(bytes, MAX_TRIANGLES);
  if (!tris.length || tris.length % 9 !== 0 || !tris.every(Number.isFinite)) invalid("mesh_geometry");

  // STL is conventionally Z-up in millimetres. Rotate it to Y-up without reflecting the mesh.
  if (format === "stl") {
    for (let i = 0; i < tris.length; i += 3) [tris[i + 1], tris[i + 2]] = [tris[i + 2], -tris[i + 1]];
  }
  const min = [Infinity, Infinity, Infinity];
  const max = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < tris.length; i++) {
    min[i % 3] = Math.min(min[i % 3], tris[i]);
    max[i % 3] = Math.max(max[i % 3], tris[i]);
  }
  const spans = max.map((value, axis) => value - min[axis]);
  const longest = Math.max(...spans);
  if (!Number.isFinite(longest) || longest <= 0) invalid("mesh_geometry");
  const longestMetres = Math.max(0.01, Math.min(10, longest * (format === "stl" ? 0.001 : 1)));
  const extents = spans.map((span) => span / longest * longestMetres);
  const dimensions = extents.map((extent) => Math.max(0.01, extent));
  const ratios = extents.map((extent, axis) => extent / dimensions[axis]);
  const quantize = (value: number, axis: number) => {
    const fraction = spans[axis] ? (value - min[axis]) / spans[axis] * ratios[axis] : 0;
    const pad = axis === 1 ? 0 : (1 - ratios[axis]) / 2;
    return Math.max(0, Math.min(65535, Math.round((fraction + pad) * 65535)));
  };
  const vertices: number[] = [];
  const indices: number[] = [];
  const byPosition = new Map<number, number>();
  const indexOf = ([x, y, z]: number[]) => {
    const key = (x * 65536 + y) * 65536 + z;
    const found = byPosition.get(key);
    if (found !== undefined) return found;
    const index = vertices.length / 3;
    vertices.push(x, y, z);
    byPosition.set(key, index);
    return index;
  };
  for (let i = 0; i < tris.length; i += 9) {
    const point = (at: number) => [quantize(tris[at], 0), quantize(tris[at + 1], 1), quantize(tris[at + 2], 2)];
    const a = point(i), b = point(i + 3), c = point(i + 6);
    const [ux, uy, uz] = b.map((v, axis) => v - a[axis]);
    const [vx, vy, vz] = c.map((v, axis) => v - a[axis]);
    if (uy * vz === uz * vy && uz * vx === ux * vz && ux * vy === uy * vx) continue;
    indices.push(indexOf(a), indexOf(b), indexOf(c));
  }
  if (!indices.length) invalid("mesh_geometry");
  const [width, height, depth] = dimensions;
  const label = Array.from(name.replace(/\.[^.]+$/, "").replace(/\s+/g, " ").trim()).slice(0, 80).join("");
  return {
    name: { en: label || format.toUpperCase() },
    size: [width, depth, height],
    group: "mine",
    tags: [format],
    parts: [{
      shape: "mesh", x: 0, z: 0, y: 0, w: 1, d: 1, h: 1, color: "white", edges: "faint",
      mesh: { v: encodeWords(vertices), i: encodeWords(indices) },
    }],
  };
}
