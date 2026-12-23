import type { PackSlot, PartBind } from "./live-parts.ts";
import { box, disk, outline, stroke, type Point } from "./open-shapes.ts";
import type { PackItem, PackPart } from "./packs.ts";

const plaster = "#e1dace";
const stone = "#a9a49a";
const limestone = "#c8bcaa";
const oak = "#ae8054";
const oakLight = "#c79f73";
const oakDark = "#77513a";
const metal = "#3e505a";
const charcoal = "#293943";
const black = "#222a30";
const glass = "#7da5b3";
const glassLight = "#a5c9d0";
const led = "#ffd8a1";
const steelHandle = "#bfc9c7";

function architecture(
  id: string, [es, en, de]: [string, string, string], size: PackItem["size"], parts: PackPart[],
  options: Pick<PackItem, "mount" | "wall_y" | "group" | "light" | "slots" | "electric" | "surface"> = {},
): PackItem {
  return {
    id: `pablomz.open_arch_${id}`, name: { es, en, de }, size,
    group: "architecture", room: ["living", "hall"], mount: "floor",
    tags: ["arquitectura abierta", "open architecture", "offene architektur"],
    parts, ...options,
  };
}

function evenly<T>(count: number, from: number, to: number, make: (position: number, index: number) => T): T[] {
  return Array.from({ length: count }, (_, i) => make(from + (to - from) * i / (count - 1), i));
}

function loft(x: number, z: number, y: number, w: number, d: number, h: number, color: string, tw: number, td: number): PackPart {
  return { ...box(x, z, y, w, d, h, color), shape: "loft", tw, td };
}

function glow(p: PackPart): PackPart {
  return { ...p, glow: true };
}

function live(parts: PackPart[], bind: PartBind): PackPart[] {
  return parts.map(part => ({ ...part, bind }));
}

const opening: PackSlot = {
  id: "opening", name: { es: "Apertura", en: "Opening", de: "Öffnung" },
  domains: ["cover", "binary_sensor", "input_boolean"],
};

const drawer: PackSlot = {
  id: "drawer", name: { es: "Cajones abiertos", en: "Drawers open", de: "Schubladen offen" },
  domains: ["binary_sensor", "input_boolean"],
};

function column(kind: "round" | "square" | "steel" | "classic"): PackPart[] {
  if (kind === "steel") return [
    ...[0, 0.959].map(y => box(0, 0, y, 0.99, 0.99, 0.04, metal)),
    box(0, 0, 0.033, 0.215, 0.74, 0.935, charcoal),
    ...[-0.346, 0.346].map(z => box(0, z, 0.035, 0.8, 0.132, 0.931, metal)),
    ...[-0.328, 0.328].flatMap(x => [-0.337, 0.337].map(z => disk(x, z, 0.04, 0.11, 0.11, 0.008, stone))),
  ];
  if (kind === "square") return [
    loft(0, 0, 0, 1, 1, 0.067, limestone, 0.86, 0.86),
    box(0, 0, 0.063, 0.83, 0.83, 0.872, plaster),
    ...[-0.405, 0.405].flatMap(x => [-0.405, 0.405].map(z => box(x, z, 0.068, 0.046, 0.046, 0.862, limestone))),
    box(0, 0, 0.923, 0.92, 0.92, 0.037, limestone),
    box(0, 0, 0.96, 1, 1, 0.04, plaster),
  ];
  if (kind === "round") return [
    disk(0, 0, 0, 1, 1, 0.046, stone),
    disk(0, 0, 0.042, 0.85, 0.85, 0.023, limestone),
    disk(0, 0, 0.06, 0.766, 0.766, 0.887, plaster),
    disk(0, 0, 0.944, 0.88, 0.88, 0.026, limestone),
    disk(0, 0, 0.97, 0.98, 0.98, 0.03, stone),
  ];
  return [
    box(0, 0, 0, 1, 1, 0.048, limestone),
    disk(0, 0, 0.045, 0.866, 0.866, 0.036, plaster),
    disk(0, 0, 0.077, 0.754, 0.754, 0.027, limestone),
    disk(0, 0, 0.101, 0.66, 0.66, 0.799, plaster),
    ...Array.from({ length: 14 }, (_, i) => {
      const a = i * Math.PI / 7;
      return disk(0.316 * Math.cos(a), 0.316 * Math.sin(a), 0.102, 0.061, 0.061, 0.789, limestone);
    }),
    disk(0, 0, 0.894, 0.747, 0.747, 0.024, limestone),
    disk(0, 0, 0.915, 0.845, 0.845, 0.033, plaster),
    loft(0, 0, 0.945, 0.87, 0.87, 0.026, limestone, 1, 1),
    box(0, 0, 0.97, 1, 1, 0.03, plaster),
  ];
}

function timber(z: number, depth: number, count: number): PackPart[] {
  return [
    box(0, z, 0.08, 1, depth, 0.92, oak),
    box(0, z, 0.02, 0.995, depth * 0.87, 0.071, oakDark),
    ...[-1, 1].flatMap(sign => evenly(count, -0.3, 0.3,
      x => box(x, z + sign * depth * 0.497, 0.10, 0.024, depth * 0.017, 0.84, oakLight))),
    ...[-0.43, 0.43].flatMap(x => [
      box(x, z, 0.008, 0.044, depth * 0.91, 0.089, metal),
      ...[-1, 1].map(s => box(x, z + s * depth * 0.497, 0.08, 0.045, depth * 0.025, 0.595, metal)),
    ]),
  ];
}

function chimney(plastered: boolean): PackPart[] {
  return [
    box(0, 0, 0, 1, 0.99, plastered ? 0.076 : 0.043, plastered ? limestone : charcoal),
    box(0, -0.02, 0.04, 0.92, 0.91, 0.916, plastered ? plaster : "#9f6b55"),
    ...(plastered ? [
      box(0, 0.437, 0.075, 0.92, 0.102, 0.103, limestone),
      ...[-0.267, 0.267].map(x => box(x, 0.437, 0.173, 0.18, 0.105, 0.44, limestone)),
      box(0, 0.444, 0.157, 0.372, 0.088, 0.381, "#6a6661"),
      box(0, 0.47, 0.597, 0.97, 0.059, 0.059, oak),
    ] : [
      ...evenly(18, 0.091, 0.91, (y, i) => [
        box(0, 0.438, y, 0.917, 0.014, 0.006, limestone),
        ...[-0.318 + (i % 2) * 0.145, -0.024 + (i % 2) * 0.145, 0.270 + (i % 2) * 0.145].map(x =>
          box(x, 0.438, y + 0.005, 0.011, 0.014, 0.042, limestone)),
      ]).flat(),
    ]),
    box(0, 0, 0.953, 1, 0.992, 0.047, plastered ? limestone : oakDark),
  ];
}

function fireplace(style: "stone" | "media" | "double"): PackPart[] {
  const doubled = style === "double";
  const media = style === "media";
  const casing = media ? charcoal : limestone;
  const openingTop = media ? 0.36 : 0.47;
  return [
    box(0, -0.013, 0, 0.994, 0.946, 0.082, stone),
    ...[-0.418, 0.418].map(x => box(x, 0, 0.074, 0.164, 0.94, 0.86, casing)),
    ...(!doubled ? [box(0, -0.362, 0.081, 0.691, 0.229, openingTop, black)] : []),
    box(0, 0, openingTop, 0.974, 0.929, 0.104, casing),
    ...(media ? [
      box(0, -0.262, 0.453, 0.675, 0.4, 0.501, black),
      box(0, -0.049, 0.508, 0.579, 0.026, 0.351, "#48616c"),
      ...[0.63, 0.756, 0.879].map(y => box(0, -0.02, y, 0.686, 0.34, 0.014, metal)),
    ] : [loft(0, -0.005, openingTop + 0.103, 0.974, 0.929, 0.422, plaster, 0.735, 0.84)]),
    ...[-0.311, 0.311].map(x => box(x, 0.416, 0.087, 0.056, 0.081, openingTop - 0.095, black)),
    box(0, 0.416, 0.087, 0.65, 0.083, 0.026, black),
    box(0, 0.416, openingTop - 0.031, 0.65, 0.083, 0.027, black),
    ...(doubled ? [
      ...[-0.311, 0.311].map(x => box(x, -0.416, 0.087, 0.056, 0.084, openingTop - 0.095, charcoal)),
      box(0, -0.416, 0.087, 0.65, 0.084, 0.026, charcoal),
      box(0, -0.416, openingTop - 0.031, 0.65, 0.084, 0.027, charcoal),
    ] : []),
    box(0, 0, 0.091, 0.598, 0.51, 0.026, charcoal),
    ...[-0.211, -0.104, 0.075, 0.224].flatMap((x, i) => [
      { ...box(x, i % 2 ? 0.115 : -0.054, 0.115, 0.177, 0.151, 0.041, oakDark), rot: i % 2 ? 23 : -20 },
      glow(outline([[x - 0.057, 0.149], [x + 0.056, 0.149], [x + 0.035, 0.212],
        [x - 0.008, i % 2 ? 0.296 : 0.253], [x - 0.016, 0.208], [x - 0.045, 0.222]], i % 2 ? 0.098 : -0.04, 0.132, "#ff9f56")),
    ]),
  ];
}

/** Framed pane with muntins and inset highlights. The depth coordinate is the centre of the glazing. */
function glazed(x: number, z: number, y: number, w: number, h: number, color: string, muntins = 2): PackPart[] {
  const bar = Math.min(0.018, w * 0.10);
  return [
    box(x, z, y + 0.022, w - bar, 0.085, h - 0.044, glass),
    ...[-1, 1].flatMap(s => [
      box(x + s * (w - bar) / 2, z, y, bar, 0.42, h, color),
      box(x, z, s < 0 ? y : y + h - 0.023, w, 0.42, 0.023, color),
    ]),
    ...Array.from({ length: muntins }, (_, i) => box(x, z, y + (i + 1) * h / (muntins + 1), w, 0.32, 0.014, color)),
    ...[-1, 1].map(s => stroke(
      [x - w * 0.275, y + h * 0.27], [x + w * 0.235, y + h * 0.46],
      z + s * 0.048, 0.014, 0.006, glassLight,
    )),
  ];
}

function partition(door: boolean): PackPart[] {
  return [
    ...[-0.482, 0.482].map(x => box(x, 0, 0, 0.034, 0.68, 0.979, charcoal)),
    box(0, 0, 0.951, 0.98, 0.74, 0.049, charcoal),
    ...glazed(-0.253, 0, 0.031, 0.449, 0.919, metal, 2),
    ...(door ? live([
      ...glazed(0.242, 0.035, 0.037, 0.439, 0.896, charcoal, 2),
      box(0.407, 0.321, 0.429, 0.044, 0.328, 0.074, oakLight),
    ], { slot: "opening", kind: "open", hinge: "left", amount: 88 }) : glazed(0.242, 0, 0.031, 0.45, 0.919, metal, 2)),
    ...(!door ? [box(0, 0, 0, 0.98, 0.59, 0.031, charcoal)] : []),
  ];
}

function trackDoor(style: "partition" | "barn" | "loft"): PackPart[] {
  const fixed = style === "partition";
  const face: PackPart[] = style === "barn" ? [
    box(-0.247, 0.098, 0.022, 0.465, 0.279, 0.872, oak),
    ...evenly(7, -0.46, -0.033, (x, i) => box(x, 0.244, 0.026, 0.054, 0.016, 0.865, i % 2 ? oakLight : oak)),
    ...[0.047, 0.834].map(y => box(-0.247, 0.268, y, 0.455, 0.077, 0.046, oakDark)),
    stroke([-0.45, 0.111], [-0.043, 0.829], 0.265, 0.091, 0.039, oakDark),
  ] : glazed(-0.252, 0.13, 0.029, 0.459, 0.882, charcoal, fixed ? 1 : 3);
  return [
    box(0, -0.02, 0.948, 0.99, 0.509, 0.036, metal),
    ...[-0.464, 0.464].map(x => box(x, 0.01, 0.912, 0.035, 0.579, 0.087, charcoal)),
    ...(fixed ? [
      ...glazed(0.248, -0.236, 0.029, 0.472, 0.916, metal, 1),
      box(0, -0.101, 0.008, 0.978, 0.67, 0.018, charcoal),
    ] : []),
    ...live([
      ...face,
      box(-0.052, 0.36, 0.432, 0.03, 0.244, 0.12, steelHandle),
      ...[-0.403, -0.098].flatMap(x => [
        box(x, 0.281, 0.864, 0.046, 0.182, 0.083, charcoal),
        disk(x, 0.286, 0.932, 0.071, 0.139, 0.048, metal, "z"),
      ]),
    ], { slot: "opening", kind: "slide", axis: "x", amount: 0.462 }),
  ];
}

function niche(style: "square" | "shelves" | "led"): PackPart[] {
  const shelves = style === "shelves" ? [0.24, 0.473, 0.707] : [];
  const light = style === "led";
  return [
    box(0, -0.411, 0.05, 0.933, 0.166, 0.892, light ? metal : oakDark),
    ...[-0.46, 0.46].map(x => box(x, 0.011, 0.032, 0.08, 0.974, 0.942, plaster)),
    ...[0.014, 0.922].map(y => box(0, 0.011, y, 0.98, 0.973, 0.064, plaster)),
    ...[-0.406, 0.406].map(x => box(x, -0.012, 0.073, 0.028, 0.831, 0.844, oakLight)),
    ...shelves.map(y => box(0, -0.01, y, 0.85, 0.91, 0.034, oakLight)),
    ...(shelves.length ? [
      ...evenly(5, -0.342, -0.103, (x, i) => box(x, 0.07, 0.508, 0.045, 0.28, 0.107 + (i % 3) * 0.023, [metal, "#9d725a", "#8c9c87"][i % 3]!)),
      disk(0.221, -0.073, 0.275, 0.141, 0.427, 0.112, "#93a99f"),
      disk(0.221, -0.073, 0.38, 0.072, 0.212, 0.052, "#93a99f"),
    ] : []),
    ...(light ? [
      box(0, 0.176, 0.881, 0.839, 0.306, 0.045, metal),
      glow(box(0, 0.179, 0.869, 0.818, 0.172, 0.014, led)),
    ] : []),
  ];
}

function windowBench(storage: boolean): PackPart[] {
  return [
    box(0, 0, 0.013, 0.95, 0.901, 0.116, oakDark),
    box(0, -0.092, 0.123, 0.953, 0.737, storage ? 0.526 : 0.618, oak),
    box(0, 0, 0.721, 1, 0.988, 0.105, oakLight),
    loft(0, 0.031, 0.817, 0.917, 0.843, 0.176, "#869294", 0.874, 0.751),
    box(0, 0.06, 0.988, 0.012, 0.683, 0.011, "#a4acab"),
    ...(storage ? live([-0.238, 0.238].flatMap(x => [
      box(x, 0.337, 0.17, 0.465, 0.277, 0.527, oakLight),
      box(x, 0.481, 0.446, 0.154, 0.031, 0.065, metal),
    ]), { slot: "drawer", kind: "slide", amount: 0.43 }) : [
      ...evenly(6, -0.364, 0.364, x => box(x, 0.302, 0.174, 0.067, 0.028, 0.501, oakDark)),
    ]),
  ];
}

function coffers(lit: boolean): PackPart[] {
  return [
    box(0, 0, 0.855, 1, 1, 0.145, plaster),
    ...evenly(4, -0.462, 0.462, t => [
      box(t, 0, 0.024, 0.073, 0.997, 0.844, lit ? metal : oak),
      box(0, t, 0.024, 0.997, 0.073, 0.844, lit ? metal : oak),
    ]).flat(),
    ...evenly(3, -0.311, 0.311, x => evenly(3, -0.311, 0.311, z => [
      box(x, z, 0.759, 0.228, 0.228, 0.101, lit ? "#bbc3bb" : limestone),
      ...(lit ? [
        glow(box(x, z - 0.117, 0.709, 0.232, 0.016, 0.047, led)),
        glow(box(x, z + 0.117, 0.709, 0.232, 0.016, 0.047, led)),
        glow(box(x - 0.117, z, 0.709, 0.016, 0.216, 0.047, led)),
        glow(box(x + 0.117, z, 0.709, 0.016, 0.216, 0.047, led)),
      ] : [
        box(x, z, 0.713, 0.168, 0.168, 0.066, plaster),
      ]),
    ])).flat(2),
  ];
}

function roofWindow(motor: boolean): PackPart[] {
  const sash = [
    box(0, 0, 0.302, 0.801, 0.83, 0.101, glass),
    ...[-0.414, 0.414].map(x => box(x, 0, 0.233, 0.083, 0.848, 0.456, charcoal)),
    ...[-0.4, 0.4].map(z => box(0, z, 0.232, 0.864, 0.076, 0.457, charcoal)),
    { ...box(-0.141, 0, 0.284, 0.025, 0.605, 0.021, glassLight), rot: 22 },
    box(0, 0.373, 0.152, 0.225, 0.07, 0.082, steelHandle),
  ];
  return [
    ...[-0.466, 0.466].map(x => box(x, 0, 0.466, 0.067, 1, 0.49, oak)),
    ...[-0.463, 0.463].map(z => box(0, z, 0.466, 0.93, 0.07, 0.49, oak)),
    ...(motor ? [
      box(0, -0.441, 0.286, 0.349, 0.112, 0.36, metal),
      ...live(sash, { slot: "opening", kind: "open", hinge: "top", amount: 36 }),
    ] : sash),
  ];
}

function archway(): PackPart[] {
  const skew = 0.348;
  const sill = 0.635;
  const curve = Array.from({ length: 17 }, (_, i): Point => {
    const angle = Math.PI - i * Math.PI / 16;
    return [skew * Math.cos(angle), sill + 0.255 * Math.sin(angle)];
  });
  const inward = curve.map(([x, y]): Point => [x * 0.89, sill + (y - sill) * 0.923]);
  return [
    ...[-0.424, 0.424].flatMap(x => [
      box(x, 0, 0, 0.15, 0.96, sill + 0.001, plaster),
      box(x, 0.01, 0, 0.15, 0.98, 0.054, limestone),
    ]),
    outline([[-0.499, sill], ...curve, [0.499, sill], [0.499, 1], [-0.499, 1]], 0, 0.956, plaster),
    ...curve.slice(1).map((right, i) =>
      outline([curve[i]!, right, inward[i + 1]!, inward[i]!], 0.009, 0.98, limestone)),
    ...[-0.33, 0.33].map(x => box(x, 0.009, 0.023, 0.037, 0.98, sill - 0.023, limestone)),
    box(0, 0.487, 0.861, 0.058, 0.021, 0.063, stone),
  ];
}

function platform(lit: boolean): PackPart[] {
  return lit ? [
    box(0, 0, 0.09, 0.921, 0.928, 0.742, oakDark),
    box(0, 0, 0.773, 0.99, 0.992, 0.217, oakLight),
    ...[-0.476, 0.476].flatMap(t => [
      glow(box(t, 0, 0.684, 0.019, 0.964, 0.094, led)),
      glow(box(0, t, 0.684, 0.944, 0.02, 0.094, led)),
    ]),
    ...evenly(9, -0.398, 0.398, x => box(x, 0, 0.99, 0.005, 0.989, 0.009, oak)),
  ] : [
    box(0, 0, 0, 1, 0.98, 0.482, oak),
    box(0, -0.209, 0.482, 1, 0.562, 0.474, oak),
    box(0, 0.225, 0.477, 1, 0.529, 0.042, oakLight),
    box(0, -0.209, 0.954, 1, 0.557, 0.045, oakLight),
    ...[-0.439, 0.439].flatMap(x => [
      box(x, 0.224, 0.518, 0.029, 0.48, 0.009, oakDark),
      box(x, -0.214, 0.998, 0.029, 0.525, 0.002, oakDark),
    ]),
  ];
}

function halfWall(): PackPart[] {
  return [
    box(0, 0, 0.061, 0.982, 0.837, 0.87, plaster),
    box(0, 0, 0, 0.988, 0.92, 0.083, limestone),
    box(0, 0, 0.928, 0.999, 1, 0.072, oakLight),
    ...[-0.43, 0, 0.43].map(x => box(x, 0.425, 0.112, 0.031, 0.033, 0.73, limestone)),
  ];
}

function wallPanels(slatted: boolean): PackPart[] {
  if (slatted) return [
    box(0, -0.218, 0.024, 1, 0.554, 0.938, charcoal),
    ...evenly(19, -0.474, 0.474, (x, i) => box(x, 0.198, 0.015, 0.024, 0.512, 0.967, i % 4 === 2 ? oakLight : oak)),
    ...[-0.346, 0.346].map(x => glow(box(x, 0.162, 0.06, 0.012, 0.361, 0.871, led))),
    box(0, -0.017, 0, 0.99, 0.961, 0.025, oakDark),
    box(0, -0.017, 0.977, 0.99, 0.961, 0.023, oakDark),
  ];
  return [
    box(0, -0.109, 0, 0.995, 0.767, 0.969, "#8ca19a"),
    ...evenly(4, -0.375, 0.375, x => [
      box(x, 0.284, 0.15, 0.214, 0.28, 0.696, "#9fafa2"),
      box(x, 0.409, 0.227, 0.162, 0.125, 0.543, "#829791"),
      ...[-0.086, 0.086].map(dx => box(x + dx, 0.448, 0.174, 0.022, 0.082, 0.639, "#a9b8a9")),
      ...[0.185, 0.788].map(y => box(x, 0.448, y, 0.185, 0.082, 0.029, "#a9b8a9")),
    ]).flat(),
    box(0, 0.006, 0, 1, 0.964, 0.098, "#a9b8a9"),
    box(0, 0.006, 0.948, 1, 0.965, 0.052, "#a9b8a9"),
  ];
}

function galleryRail(): PackPart[] {
  return [
    box(0, 0, 0.934, 0.994, 0.75, 0.066, oakLight),
    ...[-0.479, 0, 0.479].flatMap(x => [
      box(x, 0, 0.046, 0.022, 0.491, 0.908, metal),
      box(x, 0, 0, 0.043, 0.913, 0.052, charcoal),
    ]),
    ...[-0.239, 0.239].flatMap(x => [
      box(x, 0, 0.095, 0.448, 0.151, 0.806, glass),
      ...[-0.161, 0.158].map(dx => box(x + dx, 0.1, 0.138, 0.03, 0.144, 0.047, metal)),
      stroke([x - 0.17, 0.23], [x + 0.158, 0.568], 0.083, 0.013, 0.016, glassLight),
    ]),
  ];
}

function glassBlocks(): PackPart[] {
  return [
    box(0, 0, 0, 0.994, 0.89, 0.041, stone),
    box(0, 0, 0.965, 0.994, 0.89, 0.035, stone),
    ...[-0.488, 0.488].map(x => box(x, 0, 0.034, 0.022, 0.866, 0.936, stone)),
    ...evenly(9, 0.047, 0.866, (y, row) => evenly(6, -0.399, 0.399, (x, col) => [
      loft(x, 0, y, 0.151, 0.855, 0.09, (row + col) % 4 === 2 ? "#96bac0" : "#7ba2a9", 0.142, 0.767),
      ...((row + col) % 2 ? [box(x - 0.036, 0.399, y + 0.025, 0.029, 0.043, 0.055, "#aecbcd")] : []),
    ])).flat(2),
  ];
}

/** Turn the side window assemblies about their own centres using the bay's real aspect ratio. */
function bay(): PackPart[] {
  const frontGlass = glazed(0, 0.294, 0.326, 0.495, 0.584, plaster, 1)
    .map(p => ({ ...p, z: 0.361 + (p.z - 0.294) * 0.247, d: p.d * 0.247 }));
  const cheeks = [-1, 1].flatMap(s => {
    const angle = -s * Math.PI * 0.252;
    const c = Math.cos(angle);
    const sin = Math.sin(angle);
    return glazed(0, 0, 0.326, 0.335, 0.584, plaster, 1).map(p => ({
      ...p, rot: angle * 180 / Math.PI,
      x: s * 0.367 + p.x * c - p.z * 0.095 * sin,
      z: 0.056 + p.x * 2.6 * sin + p.z * 0.247 * c,
      d: p.d * 0.247,
    }));
  });
  return [
    ...[-0.468, 0.468].map(x => box(x, -0.379, 0, 0.064, 0.237, 1, limestone)),
    { ...box(0, -0.034, 0, 0.996, 0.929, 0.327, limestone), shape: "poly", axis: "y",
      pts: [[-0.5, -0.5], [0.5, -0.5], [0.5, -0.27], [0.255, 0.5], [-0.255, 0.5], [-0.5, -0.27]] },
    { ...box(0, -0.034, 0.908, 0.998, 0.929, 0.09, plaster), shape: "poly", axis: "y",
      pts: [[-0.5, -0.5], [0.5, -0.5], [0.5, -0.27], [0.255, 0.5], [-0.255, 0.5], [-0.5, -0.27]] },
    box(0, 0.303, 0.302, 0.564, 0.345, 0.029, oakLight),
    ...frontGlass, ...cheeks,
  ];
}

const ceiling = { mount: "ceiling" } as const;
const floorLight = { light: "uplight" } as const;
const cover = { electric: true, slots: [opening] };

export const openArchitecture: readonly PackItem[] = [
  architecture("column_round", ["Columna circular", "Round column", "Rundstütze"], [0.3, 0.3, 2.5], column("round")),
  architecture("column_square", ["Columna cuadrada", "Square column", "Vierkantstütze"], [0.24, 0.24, 2.5], column("square")),
  architecture("column_steel", ["Columna de acero en H", "Steel H column", "Stahlstütze mit H-Profil"], [0.16, 0.16, 2.5], column("steel")),
  architecture("beams", ["Cinco vigas de madera", "Five timber ceiling beams", "Fünf Deckenbalken aus Holz"], [3, 3, 0.2],
    evenly(5, -0.416, 0.416, z => timber(z, 0.13, 3)).flat(), ceiling),
  architecture("downstand", ["Viga de descuelgue", "Downstand beam", "Unterzug"], [3, 0.3, 0.35], [
    box(0, 0, 0.14, 1, 0.916, 0.86, plaster),
    loft(0, 0, 0.041, 0.995, 0.759, 0.12, limestone, 1, 0.916),
    box(0, 0, 0.012, 0.996, 0.71, 0.043, stone),
    ...[-0.469, 0.469].map(x => box(x, 0, 0.105, 0.059, 0.954, 0.62, limestone)),
  ], ceiling),
  architecture("chimney", ["Chimenea interior de ladrillo", "Interior brick chimney", "Innenkamin aus Ziegel"], [0.5, 0.5, 2.5], chimney(false)),
  architecture("fireplace", ["Hogar empotrado", "Built-in fireplace", "Einbaukamin"], [1.4, 0.5, 2.5], fireplace("stone"), { group: "heating", ...floorLight }),
  architecture("partition", ["Divisor vidriado tipo loft", "Loft glass partition", "Loft-Trennwand aus Glas"], [2, 0.06, 2.4], partition(false)),
  architecture("sliding_wall", ["Mampara corrediza", "Sliding partition", "Schiebetrennwand"], [2.4, 0.10, 2.4], trackDoor("partition"), cover),
  architecture("slat_divider", ["Separador de listones de madera", "Timber slat room divider", "Raumteiler aus Holzlamellen"], [1.6, 0.1, 2.4], [
    ...[0, 0.944].map(y => box(0, 0, y, 1, 0.98, 0.055, oakDark)),
    ...evenly(15, -0.47, 0.47, (x, i) => box(x, 0.016, 0.055, 0.027, i % 4 === 2 ? 0.85 : 0.68, 0.896, i % 4 === 2 ? oakLight : oak)),
  ]),
  architecture("curtain", ["Cortina motorizada de dos paños", "Motorised two-panel curtain", "Motorisierter zweiteiliger Vorhang"], [2.4, 0.15, 2.4], [
    box(0, -0.123, 0.955, 0.998, 0.53, 0.045, charcoal),
    ...[-0.455, 0.455].map(x => box(x, -0.276, 0.912, 0.07, 0.427, 0.083, metal)),
    ...evenly(22, -0.471, 0.471, (x, i) => box(x, i % 2 ? 0.124 : 0.259, 0.021, 0.048, i % 2 ? 0.36 : 0.454, 0.942, "fabric")),
    box(0.453, -0.086, 0.912, 0.085, 0.312, 0.074, metal),
  ], { electric: true }),
  architecture("shelf", ["Biblioteca de nicho", "Recessed bookcase", "Nischenregal"], [1.6, 0.3, 2.4], niche("shelves"), { group: "storage" }),
  architecture("niche_led", ["Nicho mural con LED", "LED wall niche", "Wandnische mit LED"], [1.2, 0.2, 0.6], niche("led"), { mount: "wall", wall_y: 1.15, light: "wall" }),
  architecture("cove", ["Cenefa de techo con luz indirecta", "Indirect ceiling light cove", "Deckenlichtvoute"], [3, 0.3, 0.2], [
    box(0, -0.285, 0.052, 0.996, 0.417, 0.942, plaster),
    box(0, 0.044, 0.051, 0.995, 0.784, 0.296, plaster),
    box(0, 0.395, 0.273, 0.994, 0.168, 0.315, limestone),
    ...[-0.475, 0.475].map(x => box(x, 0.011, 0.329, 0.049, 0.86, 0.426, plaster)),
    glow(box(0, 0.214, 0.347, 0.924, 0.139, 0.061, led)),
  ], { ...ceiling, light: "strip" }),
  architecture("platform", ["Tarima de dos escalones", "Two-step platform", "Podest mit zwei Stufen"], [2, 1.6, 0.36], platform(false), { surface: true }),
  architecture("rail", ["Baranda de vidrio con pasamanos de madera", "Glass gallery railing with timber cap", "Glasgeländer mit Holzhandlauf"], [2, 0.08, 1], galleryRail()),
  architecture("seat", ["Banco bajo ventana", "Window seat", "Fensterbank-Sitzplatz"], [1.6, 0.5, 0.45], windowBench(false), { group: "seating" }),
  architecture("column_classic", ["Columna clásica con capitel", "Classical column with capital", "Klassische Säule mit Kapitell"], [0.4, 0.4, 2.6], column("classic")),
  architecture("beam", ["Viga maciza de techo", "Solid timber ceiling beam", "Massiver Deckenbalken"], [4, 0.18, 0.24], timber(0, 0.973, 7), ceiling),
  architecture("niche", ["Nicho mural de 60 × 80", "60 × 80 wall niche", "Wandnische 60 × 80"], [0.6, 0.2, 0.8], niche("square"), { mount: "wall", wall_y: 0.95 }),
  architecture("bay", ["Mirador de tres paños", "Three-panel bay window", "Dreiteiliges Erkerfenster"], [2.6, 1, 2.6], bay()),
  architecture("chimney_breast", ["Cuerpo de chimenea enlucido", "Plastered chimney breast", "Verputzter Kaminschacht"], [1.2, 0.4, 2.5], chimney(true)),
  architecture("fireplace_media", ["Hogar eléctrico con panel mural", "Electric fireplace media wall", "Medienwand mit Elektrokamin"], [1.8, 0.4, 2.5], fireplace("media"), { group: "heating", ...floorLight }),
  architecture("fireplace_double", ["Hogar de doble frente", "Double-sided fireplace", "Doppelseitiger Kamin"], [1.4, 0.8, 2.5], fireplace("double"), { group: "heating", ...floorLight }),
  architecture("arch", ["Arco de medio punto", "Round arch surround", "Rundbogenportal"], [1.6, 0.24, 2.6], archway()),
  architecture("partition_door", ["Divisor vidriado con puerta", "Glass partition with door", "Glastrennwand mit Tür"], [2, 0.06, 2.4], partition(true), cover),
  architecture("half_wall", ["Murete con tapa de madera", "Half-height wall with timber cap", "Halbhohe Wand mit Holzabdeckung"], [1.2, 0.16, 1], halfWall()),
  architecture("platform_led", ["Tarima con borde LED", "Platform with LED edge", "Podest mit LED-Kante"], [2, 2, 0.2], platform(true), { light: "uplight", surface: true }),
  architecture("skylight", ["Tragaluz con marco de madera", "Timber-frame skylight", "Dachfenster mit Holzrahmen"], [0.78, 1.18, 0.12], roofWindow(false), ceiling),
  architecture("skylight_motor", ["Tragaluz motorizado", "Motorised skylight", "Motorisiertes Dachfenster"], [0.78, 1.18, 0.12], roofWindow(true), { ...ceiling, ...cover }),
  architecture("coffers", ["Techo artesonado", "Coffered ceiling", "Kassettendecke"], [3, 3, 0.2], coffers(false), ceiling),
  architecture("coffers_led", ["Techo artesonado con LED", "LED coffered ceiling", "Kassettendecke mit LED"], [3, 3, 0.2], coffers(true), { ...ceiling, light: "panel" }),
  architecture("panelling", ["Zócalo de paneles a media altura", "Half-height wainscoting", "Halbhohe Wandvertäfelung"], [2, 0.05, 1], wallPanels(false), { mount: "wall", wall_y: 0 }),
  architecture("slats_led", ["Panel de listones con LED", "LED acoustic slat wall", "Akustiklamellenwand mit LED"], [1.2, 0.05, 2.4], wallPanels(true), { mount: "wall", wall_y: 0, light: "wall" }),
  architecture("seat_storage", ["Banco bajo ventana con cajones", "Window seat with drawers", "Fenstersitz mit Schubladen"], [1.6, 0.5, 0.50], windowBench(true),
    { group: "seating", electric: true, slots: [drawer] }),
  architecture("glass_blocks", ["Pared de ladrillos de vidrio", "Glass block wall", "Glasbausteinwand"], [1.2, 0.1, 2], glassBlocks()),
  architecture("barn", ["Puerta corrediza de madera", "Timber barn sliding door", "Holz-Schiebetür im Landhausstil"], [2.1, 0.1, 2.32], trackDoor("barn"), cover),
  architecture("barn_loft", ["Puerta corrediza de acero y vidrio", "Steel-and-glass sliding door", "Stahl-Glas-Schiebetür"], [2.1, 0.1, 2.32], trackDoor("loft"), cover),
];
