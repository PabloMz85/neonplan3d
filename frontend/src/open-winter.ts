import type { PackItem, PackPart } from "./packs.ts";

type Point = [number, number];
const pine = "#245a52";
const evergreen = "#347567";
const gold = "#ffc575";
const red = "#b8404c";
const navy = "#34445d";
const wire = "#45423a";

function box(x: number, z: number, y: number, w: number, d: number, h: number, color: string): PackPart {
  return { shape: "box", x, z, y, w, d, h, color };
}

function disk(x: number, z: number, y: number, w: number, d: number, h: number, color: string, axis: "y" | "z" = "y"): PackPart {
  return { ...box(x, z, y, w, d, h, color), shape: "cyl", axis };
}

/** A flat outline in the item's normalized XY plane, with depth along Z. */
function outline(points: Point[], z: number, depth: number, color: string): PackPart {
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

function stroke([x1, y1]: Point, [x2, y2]: Point, z: number, depth: number, width: number, color: string): PackPart {
  const length = Math.hypot(x2 - x1, y2 - y1);
  const nx = (y1 - y2) * width / (2 * length);
  const ny = (x2 - x1) * width / (2 * length);
  return outline([[x1 + nx, y1 + ny], [x1 - nx, y1 - ny], [x2 - nx, y2 - ny], [x2 + nx, y2 + ny]], z, depth, color);
}

function bulb(x: number, z: number, y: number, size: number, height: number, color = gold): PackPart {
  return { ...disk(x, z, y, size, size, height, color), glow: true };
}

function winter(
  id: string, [es, en, de]: [string, string, string], size: PackItem["size"], parts: PackPart[],
  options: Pick<PackItem, "mount" | "wall_y" | "room" | "light" | "group"> = {},
): PackItem {
  return {
    id: `pablomz.open_winter_${id}`, name: { es, en, de }, size,
    group: "deco", room: ["living", "dining", "hall"],
    tags: ["invierno abierto", "open winter", "navidad", "winterdekoration"],
    ...options,
    parts,
  };
}

function tree(small: boolean): PackItem {
  const boughs = Array.from({ length: 5 }, (_, tier) => {
    const r = 0.90 - tier * 0.155;
    const y = 0.14 + tier * 0.145;
    return [
      ...Array.from({ length: 5 }, (_, step) => {
        const span = r * (1 - 0.15 * step);
        return disk(0, 0, y + step * 0.035, span, span, 0.036, tier % 2 ? evergreen : pine);
      }),
      ...Array.from({ length: 5 }, (_, n) => {
        const angle = n * 2 * Math.PI / 5 + tier * 0.63;
        const reach = r * (n % 2 ? 0.415 : 0.455);
        return bulb(Math.cos(angle) * reach, Math.sin(angle) * reach, y + 0.022, 0.053, 0.027, n % 2 ? red : gold);
      }),
    ];
  });
  return winter(small ? "tree_table" : "tree_floor", small
    ? ["Árbol navideño de sobremesa", "Tabletop Christmas tree", "Tisch-Weihnachtsbaum"]
    : ["Árbol navideño con luces", "Christmas tree with lights", "Weihnachtsbaum mit Lichtern"],
  small ? [0.32, 0.32, 0.55] : [1.10, 1.10, 2.00], [
    disk(0, 0, 0, 0.31, 0.31, 0.13, small ? red : "#51413a"),
    disk(0, 0, 0.10, 0.10, 0.10, 0.32, "wood"),
    ...boughs.flat(),
    { ...outline([[0, 0.998], [-0.081, 0.925], [0, 0.85], [0.081, 0.925]], 0, 0.047, gold), glow: true },
  ], { mount: small ? "surface" : "floor", light: "floor", group: "plant" });
}

function wreath(): PackItem {
  const branches = Array.from({ length: 14 }, (_, i) => {
    const angle = Math.PI * i / 7;
    return disk(Math.cos(angle) * 0.335, Math.sin(angle) * 0.335, 0.02, 0.27, 0.27, 0.225, i % 2 ? evergreen : pine);
  });
  const candles = [0, 1, 2, 3].flatMap(i => {
    const angle = Math.PI * (i / 2 + 0.25);
    const x = Math.cos(angle) * 0.295;
    const z = Math.sin(angle) * 0.295;
    return [disk(x, z, 0.14, 0.14, 0.14, 0.64, i === 2 ? "#cb7990" : "#8a586f"),
      { ...bulb(x, z, 0.78, 0.062, 0.21), advent: i + 1 }];
  });
  return winter("wreath", ["Corona de Adviento", "Advent wreath", "Adventskranz"], [0.42, 0.42, 0.24],
    [...branches, ...candles], { mount: "surface", light: "table" });
}

const star: Point[] = Array.from({ length: 10 }, (_, n) => {
  const angle = Math.PI / 2 + n * Math.PI / 5;
  const radius = n % 2 ? 0.211 : 0.44;
  return [Math.cos(angle) * radius, 0.50 + Math.sin(angle) * radius];
});

const archPoints: Point[] = [-0.44, -0.29, -0.145, 0, 0.145, 0.29, 0.44].map(x => [x, 0.19 + 0.41 * (1 - (x / 0.46) ** 2)]);
const arch = [
  box(0, 0, 0, 1, 0.86, 0.12, "#623939"),
  ...archPoints.slice(1).map((point, i) => stroke(archPoints[i], point, 0, 0.55, 0.074, "#794a3f")),
  ...archPoints.flatMap(([x, y], i) => {
    const height = i === 3 ? 0.18 : 0.145;
    return [disk(x, 0, y, 0.061, 0.58, height, "#f7e3c2"), bulb(x, 0, y + height, 0.040, 0.115)];
  }),
];

const antler: [Point, Point][] = [
  [[0.27, 0.74], [0.16, 0.87]], [[0.16, 0.87], [0.10, 0.97]], [[0.16, 0.87], [0.235, 0.94]],
  [[0.29, 0.76], [0.33, 0.90]], [[0.33, 0.90], [0.31, 0.974]], [[0.33, 0.90], [0.40, 0.957]],
];

const reindeer = [
  disk(-0.15, 0, 0.38, 0.66, 0.80, 0.20, "#816150"),
  outline([[-0.37, 0.43], [-0.14, 0.34], [0.12, 0.46], [0.21, 0.70], [0.33, 0.69], [0.41, 0.63], [0.47, 0.66],
    [0.42, 0.75], [0.22, 0.77], [0.08, 0.59], [-0.31, 0.56], [-0.46, 0.62], [-0.43, 0.53]], 0, 0.60, "#8c6951"),
  ...[-0.37, -0.22, 0.025, 0.12].map((x, i) => stroke([x, 0.45], [x - 0.067 + (i % 2) * 0.088, 0.028], i % 2 ? -0.25 : 0.25, 0.19, 0.043, "#755443")),
  ...antler.map(([from, to], i) => stroke(from, to, i < 3 ? -0.18 : 0.18, 0.13, 0.033, "#cfaa78")),
  ...[-0.38, -0.26, -0.14, -0.02, 0.10, 0.19, 0.30].map((x, i) => bulb(x, 0.325, [0.51, 0.54, 0.55, 0.54, 0.58, 0.675, 0.72][i], 0.034, 0.031)),
  bulb(0.422, 0.145, 0.677, 0.064, 0.048, red),
];

function snowmanBall(radius: number, height: number, bottom: number, color: string): PackPart[] {
  return Array.from({ length: 7 }, (_, i) => {
    const span = 2 * radius * Math.sqrt(1 - ((i + 0.5) * 2 / 7 - 1) ** 2);
    return disk(0, 0, bottom + height * i / 7, span, span, height / 7, color);
  });
}

const snowman: PackPart[] = [
  ...snowmanBall(0.47, 0.39, 0, "#e4ecec"),
  ...snowmanBall(0.36, 0.29, 0.31, "#e8f1ef"),
  ...snowmanBall(0.255, 0.235, 0.55, "#eff7f0"),
  disk(0, 0, 0.547, 0.62, 0.62, 0.050, red),
  box(0.16, 0.275, 0.385, 0.13, 0.09, 0.185, red),
  ...[-0.091, 0.091].map(x => disk(x, 0.235, 0.693, 0.047, 0.045, 0.028, navy, "z")),
  { ...box(0, 0.315, 0.663, 0.082, 0.21, 0.046, "#eb884b"), shape: "loft", tw: 0.025, td: 0.17, tz: 0.32 },
  ...[0.39, 0.46, 0.525].map(y => disk(0, 0.32, y, 0.056, 0.04, 0.025, navy, "z")),
  disk(0, 0, 0.756, 0.70, 0.70, 0.05, navy),
  disk(0, 0, 0.796, 0.425, 0.425, 0.184, navy),
  disk(0, 0, 0.8, 0.437, 0.437, 0.036, red),
];

function gift(x: number, z: number, y: number, w: number, d: number, h: number, paper: string): PackPart[] {
  const ribbon = "#e7bb78";
  return [
    box(x, z, y, w, d, h, paper), box(x, z, y + h, w, d, 0.035, paper),
    box(x, z, y + h + 0.039, w, d * 0.16, 0.009, ribbon),
    box(x, z, y + h + 0.039, w * 0.15, d, 0.009, ribbon),
    box(x, z + d / 2 + 0.002, y, w * 0.15, 0.016, h, ribbon),
    ...[-0.10, 0.1].map(turn => ({ ...box(x + w * turn, z, y + h + 0.052, w * 0.22, d * 0.16, 0.036, ribbon), rot: turn * 285 })),
  ];
}

function garland(colored: boolean): PackItem {
  const shades = [red, gold, "#79bce8", "#82d6bb", "#b992e9"];
  const points: Point[] = Array.from({ length: 15 }, (_, i) => {
    const u = i / 14;
    return [-0.475 + 0.95 * u, 0.78 - 0.52 * Math.abs(Math.sin(u * 3 * Math.PI))];
  });
  return winter(colored ? "garland_color" : "garland_warm", colored
    ? ["Guirnalda de luces multicolor", "Multicolor string lights", "Bunte Lichterkette"]
    : ["Guirnalda de luces cálidas", "Warm white string lights", "Warmweiße Lichterkette"],
  [2, 0.05, 0.15], [
    ...points.slice(1).map((point, i) => stroke(points[i], point, 0, 0.14, 0.023, wire)),
    ...points.flatMap(([x, y], i) => [
      box(x, 0, y - 0.058, 0.016, 0.28, 0.082, wire),
      { ...disk(x, 0.085, y - 0.19, 0.027, 0.33, 0.14, colored ? shades[i % shades.length] : gold), glow: !colored },
      ...(colored ? [{ ...disk(x, 0.28, y - 0.152, 0.013, 0.13, 0.066, gold), glow: true }] : []),
    ]),
  ], { mount: "wall", wall_y: 1.8, light: "wall" });
}

const poinsettiaLeaves = Array.from({ length: 13 }, (_, i): PackPart => {
  const angle = i * 360 / 13;
  const inner = i % 2 === 0;
  return {
    ...box(Math.sin(angle * Math.PI / 180) * 0.17, Math.cos(angle * Math.PI / 180) * 0.17,
      inner ? 0.79 : 0.65, inner ? 0.22 : 0.28, 0.53, 0.08, inner ? red : "#427853"),
    shape: "poly", rot: angle, pts: [[0, -0.5], [0.5, 0.05], [0, 0.5], [-0.5, 0.05]],
  };
});

export const openWinter: readonly PackItem[] = [
  tree(false), tree(true), wreath(),
  winter("window_star", ["Estrella luminosa de ventana", "Lighted window star", "Leuchtender Fensterstern"], [0.42, 0.04, 0.42], [
    outline(star, 0, 0.68, "#a6754c"),
    { ...outline(star.map(([x, y]) => [x * 0.88, 0.5 + (y - 0.5) * 0.88]), 0.35, 0.16, gold), glow: true },
    box(0, 0, 0.9, 0.03, 0.23, 0.1, wire),
  ], { mount: "wall", wall_y: 1.45, light: "wall" }),
  winter("candle_arch", ["Arco de siete velas", "Seven-candle arch", "Schwibbogen mit sieben Kerzen"], [0.62, 0.10, 0.36], arch,
    { mount: "surface", light: "table" }),
  winter("reindeer", ["Reno luminoso de jardín", "Lighted garden reindeer", "Leuchtrentier für den Garten"], [1, 0.32, 1.15], reindeer,
    { room: ["garden"], light: "garden", group: "outdoor" }),
  winter("snowman", ["Muñeco de nieve con bufanda", "Snowman with a scarf", "Schneemann mit Schal"], [0.60, 0.60, 1.15], snowman,
    { room: ["garden"], group: "outdoor" }),
  winter("gifts", ["Regalos apilados", "Stacked wrapped gifts", "Gestapelte Geschenke"], [0.72, 0.50, 0.45], [
    ...gift(-0.16, -0.07, 0, 0.59, 0.63, 0.48, "#56766a"),
    ...gift(0.24, 0.18, 0, 0.42, 0.54, 0.32, red),
    ...gift(-0.15, -0.07, 0.545, 0.42, 0.45, 0.34, navy),
  ]),
  garland(false), garland(true),
  winter("poinsettia", ["Flor de Nochebuena", "Poinsettia", "Weihnachtsstern im Topf"], [0.36, 0.36, 0.42], [
    disk(0, 0, 0, 0.52, 0.52, 0.34, "#946355"),
    disk(0, 0, 0.33, 0.64, 0.64, 0.08, "#bc8067"),
    disk(0, 0, 0.40, 0.54, 0.54, 0.018, "#56413b"),
    disk(0, 0, 0.39, 0.052, 0.052, 0.49, evergreen), ...poinsettiaLeaves,
    ...[-0.055, 0, 0.057].map(x => disk(x, 0, 0.88, 0.063, 0.063, 0.075, "#e7c372")),
  ], { mount: "surface", group: "plant" }),
];
