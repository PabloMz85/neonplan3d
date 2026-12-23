import { box, disk, outline, stroke, type Point } from "./open-shapes.ts";
import type { PackItem, PackPart } from "./packs.ts";

const orange = "#d77838";
const burnt = "#ac4e31";
const ember = "#ffb052";
const moss = "#526650";
const bone = "#e5daca";
const charcoal = "#332d40";
const purple = "#73627b";

function halloween(
  id: string, [es, en, de]: [string, string, string], size: PackItem["size"], parts: PackPart[],
  options: Pick<PackItem, "mount" | "wall_y" | "room" | "light" | "group"> = {},
): PackItem {
  return {
    id: `pablomz.open_halloween_${id}`, name: { es, en, de }, size,
    group: "deco", room: ["living", "hall"],
    tags: ["halloween abierto", "open halloween", "halloween", "decoración"],
    ...options,
    parts,
  };
}

function pumpkin(color: string): PackPart[] {
  const lobes = Array.from({ length: 10 }, (_, i) => {
    const angle = i * Math.PI / 5;
    return disk(0.13 * Math.cos(angle), 0.13 * Math.sin(angle), 0.13, 0.67, 0.69, 0.61, i % 2 ? color : orange);
  });
  return [
    disk(0, 0, 0.02, 0.62, 0.62, 0.16, color),
    ...lobes, disk(0, 0, 0.72, 0.67, 0.64, 0.10, color),
    { ...box(0, -0.02, 0.79, 0.13, 0.14, 0.20, moss), shape: "loft", tx: -0.035, tw: 0.08, td: 0.09 },
  ];
}

/** Place a set of round and solid pumpkin parts within a shared larger footprint. */
function scale(parts: PackPart[], x: number, z: number, w: number, d: number, h: number): PackPart[] {
  return parts.map(part => ({
    ...part, x: x + part.x * w, z: z + part.z * d, y: part.y * h,
    w: part.w * w, d: part.d * d, h: part.h * h,
    ...(part.tx === undefined ? {} : { tx: x + part.tx * w }),
    ...(part.tw === undefined ? {} : { tw: part.tw * w }),
    ...(part.td === undefined ? {} : { td: part.td * d }),
  }));
}

const carvedEyes: Point[] = [[-0.18, 0.61], [-0.28, 0.43], [-0.07, 0.445]];
const grin: Point[] = [[-0.24, 0.35], [-0.07, 0.29], [-0.02, 0.325], [0.07, 0.315],
  [0.09, 0.275], [0.25, 0.35], [0.19, 0.21], [0.04, 0.18], [-0.13, 0.195]];
const lantern = [
  ...pumpkin(burnt),
  ...[carvedEyes, carvedEyes.map(([x, y]): Point => [-x, y + 0.02]).reverse(), grin,
    [[0.008, 0.435], [-0.048, 0.36], [0.062, 0.36]] satisfies Point[]].map(points => ({
    ...outline(points, 0.467, 0.057, "#8c4a34"), glow: true,
  })),
];

function webLine(from: Point, to: Point, y = 0.32): PackPart {
  const strand = stroke(from, to, 0, 0.08, 0.010, "#c8c0ca");
  return { ...strand, axis: "y", z: strand.y + strand.h / 2, d: strand.h, y, h: 0.08 };
}

const hub: Point = [-0.34, -0.34];
const spokes: Point[] = [[0.43, -0.41], [0.458, -0.14], [0.441, 0.19], [0.406, 0.41], [0.14, 0.45], [-0.15, 0.44], [-0.407, 0.40]];
const web = [
  ...spokes.map(end => webLine(hub, end)),
  ...[0.26, 0.48, 0.70, 0.91].flatMap(radius => {
    const ring = spokes.map(([x, z]): Point => [hub[0] + (x - hub[0]) * radius, hub[1] + (z - hub[1]) * radius]);
    return ring.slice(1).map((end, i) => webLine(ring[i], end, 0.39));
  }),
  disk(0.15, 0.13, 0.16, 0.050, 0.074, 0.30, charcoal),
  ...[-0.031, 0.032].flatMap(dx => [0.09, 0.12, 0.15, 0.18].map(z => ({
    ...webLine([0.15, z], [0.15 + dx, z - 0.022], 0.21), color: charcoal,
  }))),
];

const bat: Point[] = [[-0.49, 0.84], [-0.37, 0.93], [-0.25, 0.73], [-0.1, 0.7], [-0.08, 0.89], [-0.018, 0.78],
  [0.018, 0.78], [0.08, 0.89], [0.1, 0.7], [0.25, 0.73], [0.37, 0.93], [0.49, 0.84], [0.37, 0.36],
  [0.27, 0.52], [0.16, 0.36], [0.07, 0.49], [0, 0.26], [-0.07, 0.49], [-0.16, 0.36], [-0.27, 0.52], [-0.37, 0.36]];
const bats = [-0.37, -0.19, 0, 0.19, 0.37].flatMap((x, i) => {
  const y = 0.89 - (2 - Math.abs(2 - i)) * 0.07;
  return [
    box(x, 0, y - 0.28, 0.010, 0.22, 0.3, "#6b5868"),
    outline(bat.map(([bx, by]) => [x + bx * 0.17, y - 0.63 + by * 0.50]), 0.07, 0.32, i % 2 ? purple : charcoal),
  ];
});

const headstone = [
  box(0, 0, 0, 0.91, 0.90, 0.109, "#565869"),
  outline([[-0.36, 0.08], [0.36, 0.08], [0.36, 0.63], [0.27, 0.81], [0.13, 0.94], [0, 0.97], [-0.13, 0.94], [-0.27, 0.81], [-0.36, 0.63]], 0, 0.65, "#787586"),
  outline([[-0.27, 0.19], [0.27, 0.19], [0.27, 0.64], [0.15, 0.78], [0, 0.82], [-0.15, 0.78], [-0.27, 0.64]], 0.34, 0.034, "#716c7b"),
  ...[0.48, 0.40, 0.33].map((y, i) => box(0, 0.363, y, 0.28 - i * 0.04, 0.013, 0.012, "#9a92a0")),
  box(-0.17, 0.36, 0.11, 0.23, 0.07, 0.056, moss),
];

const cross = [
  box(0, 0, 0, 0.92, 0.93, 0.09, "#565869"),
  box(0, 0, 0.08, 0.25, 0.64, 0.86, "#777581"),
  box(0, 0, 0.56, 0.86, 0.64, 0.155, "#777581"),
  box(0, 0.335, 0.15, 0.045, 0.025, 0.735, "#936b85"),
  box(0, 0.335, 0.628, 0.73, 0.025, 0.025, "#936b85"),
  disk(0, 0.369, 0.583, 0.30, 0.075, 0.108, moss, "z"),
];

const limbs: [Point, Point][] = [
  [[-0.21, 0.719], [-0.35, 0.561]], [[-0.35, 0.561], [-0.39, 0.416]],
  [[0.21, 0.719], [0.35, 0.561]], [[0.35, 0.561], [0.39, 0.416]],
  [[-0.13, 0.427], [-0.16, 0.237]], [[-0.16, 0.237], [-0.18, 0.052]],
  [[0.13, 0.427], [0.16, 0.237]], [[0.16, 0.237], [0.18, 0.052]],
];
const skeleton = [
  disk(0, 0, 0.775, 0.48, 0.75, 0.22, bone, "z"),
  box(0, 0.09, 0.750, 0.30, 0.39, 0.077, bone),
  ...[-0.109, 0.109].map(x => disk(x, 0.383, 0.857, 0.096, 0.025, 0.032, charcoal, "z")),
  outline([[-0.041, 0.822], [0.041, 0.822], [0, 0.864]], 0.393, 0.023, charcoal),
  ...[-0.073, 0, 0.073].map(x => box(x, 0.299, 0.772, 0.016, 0.012, 0.025, charcoal)),
  box(0, 0, 0.38, 0.065, 0.26, 0.405, bone),
  ...[0.58, 0.629, 0.677, 0.723].flatMap((y, i) => [-1, 1].flatMap(side => {
    const reach = 0.125 + i * 0.024;
    return [stroke([0, y], [side * reach, y + 0.034], 0, 0.345, 0.026, bone),
      stroke([side * reach, y + 0.034], [side * reach * 0.88, y - 0.007], 0.126, 0.17, 0.026, bone)];
  })),
  disk(0, 0, 0.385, 0.43, 0.43, 0.077, bone),
  ...limbs.map(([from, to]) => stroke(from, to, 0, 0.27, 0.05, bone)),
  ...[-0.173, 0.173].map(x => box(x, 0.13, 0.015, 0.13, 0.51, 0.045, bone)),
];

const cauldron = [
  ...[[-0.23, -0.15], [0.23, -0.15], [0, 0.24]].map(([x, z]) => disk(x, z, 0.01, 0.14, 0.14, 0.19, charcoal)),
  ...[0.58, 0.74, 0.88, 0.93, 0.91, 0.82].map((span, i) => disk(0, 0, 0.145 + i * 0.09, span, span, 0.095, charcoal)),
  disk(0, 0, 0.67, 0.85, 0.85, 0.058, "#544a59"),
  { ...disk(0, 0, 0.727, 0.72, 0.72, 0.038, "#6ac9a0"), glow: true },
  ...[[-0.19, 0.02], [0.12, 0.10], [0.04, -0.15]].map(([x, z], i) => ({
    ...disk(x, z, 0.759, 0.11 - i * 0.023, 0.11 - i * 0.023, 0.06 + i * 0.07, "#8ce1ba"), glow: true,
  })),
  ...[-0.43, 0.43].map(x => disk(x, 0, 0.61, 0.13, 0.26, 0.087, purple, "z")),
];

const candle = [
  disk(0, 0, 0, 0.42, 0.83, 0.072, charcoal), disk(0, 0, 0.06, 0.112, 0.33, 0.43, purple),
  ...[-1, 1].flatMap(side => [
    stroke([0, 0.24], [side * 0.25, 0.245], 0, 0.28, 0.039, charcoal),
    stroke([side * 0.25, 0.245], [side * 0.34, 0.355], 0, 0.28, 0.037, charcoal),
  ]),
  ...[-0.34, 0, 0.34].flatMap(x => {
    const y = x === 0 ? 0.48 : 0.35;
    return [
      disk(x, 0, y, 0.22, 0.51, 0.039, purple),
      disk(x, 0, y + 0.035, 0.132, 0.35, 0.21, bone),
      { ...outline([[x - 0.044, y + 0.24], [x + 0.013, y + 0.365], [x + 0.047, y + 0.27], [x + 0.026, y + 0.24]], 0, 0.25, ember), glow: true },
    ];
  }),
];

const orangeLine: Point[] = Array.from({ length: 17 }, (_, i) => [-0.48 + 0.96 * i / 16, 0.74 - Math.abs(Math.sin(i * Math.PI / 8)) * 0.45]);
const orangeLights = [
  ...orangeLine.slice(1).map((point, i) => stroke(orangeLine[i], point, 0, 0.16, 0.017, charcoal)),
  ...orangeLine.flatMap(([x, y], i) => [
    box(x, 0, y - 0.072, 0.014, 0.26, 0.080, charcoal),
    { ...disk(x, 0.062, y - 0.19, 0.025, 0.35, 0.133, i % 2 ? ember : orange), glow: true },
  ]),
];

const ghost = [
  ...[0.90, 0.75, 0.70, 0.65, 0.62, 0.60, 0.49].map((span, i) => disk(0, 0, 0.055 + i * 0.13, span, span, 0.14, "#dce2df")),
  disk(0, 0, 0.94, 0.31, 0.31, 0.055, "#eae8df"),
  ...[-0.11, 0.11].map(x => disk(x, 0.28, 0.653, 0.083, 0.052, 0.101, charcoal, "z")),
  disk(0, 0.305, 0.52, 0.105, 0.058, 0.095, charcoal, "z"),
  ...[-0.36, 0.34].map(x => disk(x, -0.02, 0.076, 0.19, 0.34, 0.213, "#c8d6d3")),
];

const broom = [
  stroke([-0.16, 0.22], [0.34, 0.987], -0.065, 0.092, 0.065, "#815946"),
  outline([[-0.43, 0.024], [0.13, 0.032], [0.04, 0.21], [-0.12, 0.28], [-0.26, 0.231]], 0, 0.77, "#a27342"),
  ...[-0.37, -0.28, -0.20, -0.11, -0.025, 0.062].map((x, i) => stroke([-0.12, 0.239], [x, 0.031], 0.4,
    0.075, 0.025, i % 2 ? "#cb9b61" : "#795642")),
  stroke([-0.261, 0.188], [0.051, 0.19], 0.408, 0.079, 0.032, purple),
];

const garden = { room: ["garden"], group: "outdoor" };
export const openHalloween: readonly PackItem[] = [
  halloween("carved_pumpkin", ["Calabaza tallada luminosa", "Glowing carved pumpkin", "Leuchtender geschnitzter Kürbis"], [0.42, 0.40, 0.38], lantern,
    { mount: "surface", light: "table" }),
  halloween("pumpkin", ["Calabaza pequeña", "Small pumpkin", "Kleiner Kürbis"], [0.26, 0.25, 0.22], pumpkin(orange), { mount: "surface" }),
  halloween("pumpkin_trio", ["Trío de calabazas", "Pumpkin trio", "Kürbistrio"], [0.90, 0.40, 0.42], [
    ...scale(pumpkin(burnt), -0.304, -0.08, 0.36, 0.8, 0.71),
    ...scale(pumpkin(orange), 0.01, -0.08, 0.40, 0.82, 1),
    ...scale(pumpkin("#e09a5a"), 0.335, 0.075, 0.30, 0.65, 0.57),
  ]),
  halloween("web", ["Telaraña de esquina", "Corner cobweb", "Spinnennetz für die Ecke"], [0.70, 0.70, 0.05], web, { mount: "ceiling" }),
  halloween("bats", ["Guirnalda de murciélagos", "Bat garland", "Fledermausgirlande"], [1.60, 0.04, 0.30], [
    ...bats, stroke([-0.475, 0.913], [-0.19, 0.845], 0, 0.19, 0.016, charcoal),
    stroke([-0.19, 0.845], [0, 0.755], 0, 0.19, 0.016, charcoal),
    stroke([0, 0.755], [0.19, 0.845], 0, 0.19, 0.016, charcoal),
    stroke([0.19, 0.845], [0.475, 0.913], 0, 0.19, 0.016, charcoal),
  ], { mount: "wall", wall_y: 1.65 }),
  halloween("headstone", ["Lápida redondeada", "Rounded headstone", "Runder Grabstein"], [0.50, 0.16, 0.75], headstone, garden),
  halloween("cross", ["Cruz de piedra", "Stone grave cross", "Steinernes Grabkreuz"], [0.45, 0.10, 0.90], cross, garden),
  halloween("skeleton", ["Esqueleto decorativo", "Decorative skeleton", "Deko-Skelett"], [0.50, 0.25, 1.70], skeleton),
  halloween("cauldron", ["Caldero luminoso", "Glowing cauldron", "Leuchtender Hexenkessel"], [0.60, 0.60, 0.55], cauldron, { light: "floor" }),
  halloween("candelabra", ["Candelabro de tres velas", "Three-candle candelabra", "Kerzenleuchter mit drei Kerzen"], [0.36, 0.12, 0.50], candle,
    { mount: "surface", light: "table" }),
  halloween("orange_lights", ["Guirnalda de luces naranjas", "Orange string lights", "Orangefarbene Lichterkette"], [2, 0.05, 0.15], orangeLights,
    { mount: "wall", wall_y: 1.8, light: "wall" }),
  halloween("ghost", ["Fantasma de sobremesa", "Tabletop ghost figure", "Tischgeist"], [0.30, 0.30, 0.42], ghost, { mount: "surface" }),
  halloween("broom", ["Escoba de bruja", "Witch's broom", "Hexenbesen"], [0.30, 0.30, 1.40], broom),
];
