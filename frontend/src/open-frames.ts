import type { PackItem, PackPart } from "./packs.ts";

type FrameSize = PackItem["size"];

function box(x: number, z: number, y: number, w: number, d: number, h: number, color: string): PackPart {
  return { shape: "box", x, z, y, w, d, h, color };
}

function print(palette: readonly [string, string, string, string]): PackPart[] {
  const [paper, sun, far, near] = palette;
  return [
    box(0, 0.30, 0.14, 0.73, 0.04, 0.72, paper),
    { ...box(0.17, 0.33, 0.62, 0.15, 0.02, 0.14, sun), shape: "cyl", axis: "z" },
    {
      ...box(0, 0.35, 0.16, 0.72, 0.02, 0.42, far), shape: "poly", axis: "z",
      pts: [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.23], [0.19, 0.03], [-0.13, 0.5], [-0.5, -0.03]],
    },
    {
      ...box(0, 0.38, 0.16, 0.72, 0.02, 0.26, near), shape: "poly", axis: "z",
      pts: [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [0.12, -0.08], [-0.25, 0.29], [-0.5, 0.1]],
    },
    box(-0.15, 0.40, 0.22, 0.19, 0.02, 0.024, paper),
  ];
}

function railParts(material: string, rail: number, front: number): PackPart[] {
  const side = 0.5 - rail / 2;
  return [
    box(0, front - 0.28, 0.02, 0.98, 0.36, 0.96, "dark"),
    box(-side, front, 0, rail, 0.29, 1, material),
    box(side, front, 0, rail, 0.29, 1, material),
    box(0, front, 0, 1 - rail * 2, 0.29, rail, material),
    box(0, front, 1 - rail, 1 - rail * 2, 0.29, rail, material),
  ];
}

const palettes = {
  dune: ["#eee1c5", "#ba694e", "#8c7965", "#334c49"],
  lake: ["#d9ece7", "#dfb661", "#537584", "#30474f"],
  orchard: ["#f4e3bf", "#cc7454", "#826e91", "#3b634a"],
} as const;

const kinds = {
  portrait: ["Marco vertical abierto", "Open portrait frame", "Offener Hochformatrahmen"],
  landscape: ["Marco horizontal abierto", "Open landscape frame", "Offener Querformatrahmen"],
  square: ["Marco cuadrado abierto", "Open square frame", "Offener quadratischer Rahmen"],
  poster: ["Marco para póster abierto", "Open poster frame", "Offener Posterrahmen"],
  stand: ["Marco de sobremesa abierto", "Open tabletop frame", "Offener Tischrahmen"],
} as const;

function artwork(
  key: string, kind: keyof typeof kinds, size: FrameSize, material: string, palette: keyof typeof palettes,
): PackItem {
  const format = `${Math.round(size[0] * 100)} × ${Math.round(size[2] * 100)} cm`;
  const [es, en, de] = kinds[kind];
  const stand = kind === "stand";
  // On the tabletop version the body sits over the stand, so the support can rest behind it.
  const standParts = [
    { ...box(0, -0.10, 0, 0.22, 0.75, 0.82, material), shape: "loft" as const, td: 0.12, tz: 0.08 },
    box(0, -0.1, 0, 0.44, 0.78, 0.04, "dark"),
  ];
  const face = [
    ...railParts(material, kind === "poster" ? 0.036 : 0.068, 0.33),
    box(0, 0.22, 0.065, 0.86, 0.08, 0.87, "#f9f4e9"),
    ...print(palettes[palette]),
  ];
  return {
    id: `pablomz.open_frame_${key}`,
    name: { es: `${es} ${format}`, en: `${en} ${format}`, de: `${de} ${format}` },
    size,
    group: "deco",
    room: ["living", "bedroom", "office", "hall"],
    tags: ["open frame", "marco abierto", "bilderrahmen", "foto"],
    mount: stand ? "surface" : "wall",
    wall_y: 1.16,
    parts: stand ? [...standParts, ...face.map((part) => ({ ...part, z: 0.25 + part.z * 0.4, d: part.d * 0.4 }))] : face,
  };
}

function digital(stand: boolean): PackItem {
  return {
    id: stand ? "pablomz.open_frame_media_stand" : "pablomz.open_frame_media_wall",
    name: stand
      ? { es: "Marco digital abierto de sobremesa", en: "Open tabletop digital frame", de: "Offener digitaler Tischrahmen" }
      : { es: "Marco digital abierto de pared", en: "Open wall digital frame", de: "Offener digitaler Wandrahmen" },
    size: stand ? [0.25, 0.12, 0.18] : [0.40, 0.03, 0.25],
    group: "deco",
    room: ["living", "bedroom", "office", "hall"],
    tags: ["open frame", "marco abierto", "digital", "bildschirm"],
    mount: stand ? "surface" : "wall",
    wall_y: 1.3,
    electric: true,
    parts: [
      ...(stand ? [
        box(0, -0.08, 0, 0.64, 0.8, 0.07, "#303543"),
        { ...box(0, -0.06, 0.04, 0.18, 0.5, 0.57, "#303543"), shape: "loft" as const, td: 0.12, tz: 0.27 },
      ] : []),
      box(0, stand ? 0.365 : 0.19, 0.08, 1, stand ? 0.23 : 0.58, 0.92, "#303543"),
      { ...box(0, 0.485, 0.17, 0.9, 0.03, 0.77, "#314b5d"), screen: true },
      box(0.37, 0.48, 0.12, 0.04, 0.03, 0.018, "#55cabb"),
    ],
  };
}

export const openFrames: readonly PackItem[] = [
  artwork("portrait_s", "portrait", [0.30, 0.04, 0.40], "wood", "orchard"),
  artwork("portrait_m", "portrait", [0.40, 0.04, 0.55], "#4f342b", "dune"),
  artwork("portrait_l", "portrait", [0.50, 0.04, 0.70], "#446568", "lake"),
  artwork("landscape_s", "landscape", [0.40, 0.04, 0.30], "#593b43", "dune"),
  artwork("landscape_m", "landscape", [0.60, 0.04, 0.40], "wood", "lake"),
  artwork("landscape_l", "landscape", [0.80, 0.04, 0.55], "#2b373d", "orchard"),
  artwork("square", "square", [0.50, 0.04, 0.50], "#936347", "dune"),
  artwork("poster", "poster", [0.60, 0.03, 0.85], "#252b32", "lake"),
  artwork("stand", "stand", [0.18, 0.12, 0.24], "wood", "orchard"),
  digital(false),
  digital(true),
];
