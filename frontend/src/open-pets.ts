import type { PackSlot } from "./live-parts.ts";
import { box, disk, outline, stroke, type Point } from "./open-shapes.ts";
import type { PackItem, PackPart } from "./packs.ts";

const birch = "#bd8d5f";
const rope = "#b8986e";
const sand = "#e3d2ad";
const shell = "#d6ded9";
const slate = "#3e505e";
const dark = "#283640";
const metal = "#82959a";
const teal = "#54988f";
const moss = "#649060";
const aqua = "#76cecf";

function pet(
  id: string, [es, en, de]: [string, string, string], size: PackItem["size"], parts: PackPart[],
  options: Pick<PackItem, "mount" | "wall_y" | "room" | "light" | "electric" | "slots"> = {},
): PackItem {
  return {
    id: `pablomz.open_pet_${id}`, name: { es, en, de }, size,
    group: "pets", room: ["living", "hall"], mount: "floor",
    tags: ["mascotas abiertas", "open pets", "offene haustiere"],
    parts, ...options,
  };
}

function evenly(count: number, from: number, to: number, part: (position: number, index: number) => PackPart): PackPart[] {
  return Array.from({ length: count }, (_, i) => part(from + (to - from) * i / (count - 1), i));
}

/** Polygon for a horizontal board or a profile cut from a vertical panel. */
function flat(points: Point[], y: number, height: number, color: string): PackPart {
  const part = outline(points, 0, height, color);
  return { ...part, axis: "y", y, z: part.y + part.h / 2, d: part.h, h: height };
}

/** A rounded rim made of sectors, with a genuine empty centre. */
function ring(
  x: number, cy: number, rx: number, ry: number, inner: number, position: number,
  thickness: number, color: string, axis: "y" | "z", count = 16, frontGap = false,
): PackPart[] {
  const point = (r: number, i: number): Point => {
    const angle = i * Math.PI * 2 / count;
    return [x + r * rx * Math.cos(angle), cy + r * ry * Math.sin(angle)];
  };
  return Array.from({ length: count }, (_, i) => i)
    .filter(i => !frontGap || i < count / 8 || i >= 3 * count / 8)
    .map(i => {
      const corners = [point(1, i), point(1, i + 1), point(inner, i + 1), point(inner, i)];
      return axis === "y" ? flat(corners, position, thickness, color) : outline(corners, position, thickness, color);
    });
}

function column(x: number, z: number, bottom: number, height: number, diameter: number): PackPart[] {
  return [
    disk(x, z, bottom, diameter, diameter, height, rope),
    ...evenly(11, bottom + height * 0.05, bottom + height * 0.92,
      y => disk(x, z, y, diameter + 0.013, diameter + 0.013, height * 0.025, sand)),
  ];
}

/** Front of a shelter with the doorway cut into the same outline. */
function archedDoor(z: number, bottom: number, top: number, color: string): PackPart {
  const crown = bottom + (top - bottom) * 0.44;
  const rx = 0.245;
  const ry = (top - bottom) * 0.35;
  const opening = Array.from({ length: 9 }, (_, i): Point => {
    const a = Math.PI - i * Math.PI / 8;
    return [rx * Math.cos(a), crown + ry * Math.sin(a)];
  });
  return outline([[-0.465, bottom], [-rx, bottom], ...opening,
    [rx, bottom], [0.465, bottom], [0.465, top], [-0.465, top]], z, 0.045, color);
}

function bed(color: string, cushion: string, basket = false): PackPart[] {
  return [
    { ...box(0, 0, 0.04, 0.79, 0.80, 0.26, color), shape: "loft", tw: 0.97, td: 0.94 },
    box(0, 0.016, 0.3, 0.82, 0.76, 0.23, cushion),
    ...[-0.436, 0.436].flatMap(x => [
      { ...box(x, -0.02, 0.28, 0.123, 0.92, 0.63, color), shape: "loft" as const, tw: 0.095, td: 0.88 },
      ...(basket ? evenly(8, -0.38, 0.4, z => box(x * 1.08, z, 0.31, 0.035, 0.035, 0.56, rope)) : []),
    ]),
    box(0, -0.428, 0.28, 0.83, 0.14, 0.65, color),
    box(0, 0.433, 0.28, 0.84, 0.12, basket ? 0.24 : 0.29, color),
    ...[-0.19, 0.19].map(x => box(x, 0.016, 0.53, 0.016, 0.69, 0.014, sand)),
    ...(basket ? [box(0, -0.421, 0.92, 0.98, 0.12, 0.044, sand), box(0, 0.437, 0.53, 0.87, 0.084, 0.045, sand)] : []),
  ];
}

function bowl(x: number, z: number, w: number, d: number, y: number, height: number, color: string, inside: string): PackPart[] {
  const ellipse = (scale: number): Point[] => Array.from({ length: 12 }, (_, i) => {
    const angle = i * Math.PI / 6;
    return [x + w * scale * Math.cos(angle), z + d * scale * Math.sin(angle)];
  });
  return [
    flat(ellipse(0.5), y, height * 0.38, color),
    ...ring(x, z, w / 2, d / 2, 0.79, y + height * 0.38, height * 0.62, color, "y", 12),
    flat(ellipse(0.395), y + height * 0.38, height * 0.11, inside),
  ];
}

function grid(bottom: number, top: number, end: number, count: number, color = metal): PackPart[] {
  return [
    ...[-end, end].flatMap(z => [
      ...evenly(count, -0.46, 0.46, x => box(x, z, bottom, 0.009, 0.022, top - bottom, color)),
      ...evenly(3, bottom + 0.023, top - 0.025, y => box(0, z, y, 0.93, 0.019, 0.019, color)),
    ]),
    ...[-0.462, 0.462].flatMap(x => [
      ...evenly(Math.ceil(count * 0.65), -end, end, z => box(x, z, bottom, 0.017, 0.013, top - bottom, color)),
      ...evenly(3, bottom + 0.03, top - 0.02, y => box(x, 0, y, 0.018, end * 2, 0.016, color)),
    ]),
  ];
}

function gate(): PackPart[] {
  return [
    ...[-0.46, 0.46].map(x => box(x, 0, 0, 0.073, 0.78, 1, birch)),
    ...[0.11, 0.87].map(y => box(0, 0, y, 0.91, 0.61, 0.06, birch)),
    ...evenly(12, -0.36, 0.36, x => box(x, 0, 0.165, 0.022, 0.31, 0.72, slate)),
    box(0.35, 0.36, 0.81, 0.14, 0.25, 0.061, metal),
    ...[0.18, 0.71].map(y => box(-0.391, 0.34, y, 0.13, 0.25, 0.067, dark)),
  ];
}

const activity: PackSlot = {
  id: "activity", name: { es: "Estado del equipo", en: "Device status", de: "Gerätestatus" },
  domains: ["binary_sensor", "sensor", "switch", "input_boolean"],
};
const food: PackSlot = {
  id: "food", name: { es: "Nivel de alimento (%)", en: "Food level (%)", de: "Futterstand (%)" },
  domains: ["sensor", "number", "input_number"],
};

const aquatics = "#3798af";
const aquariumSand = "#bba675";

function plants(x: number, z: number, base: number, scale: number, colors: [string, string]): PackPart[] {
  return [-1, 0, 1].map((dir, i) => {
    const tip = base + (0.25 - Math.abs(dir) * 0.047) * scale;
    return outline([[x - 0.019, base], [x + 0.019, base],
      [x + dir * 0.076 * scale + 0.013, tip - 0.037], [x + dir * 0.085 * scale, tip],
      [x + dir * 0.046 * scale - 0.024, tip - 0.061]], z + i * 0.013, 0.014, colors[i % 2]!);
  });
}

function fish(x: number, z: number, y: number, s: number, color: string): PackPart[] {
  return [
    outline([[x - 0.084 * s, y], [x - 0.026 * s, y - 0.045 * s], [x + 0.044 * s, y - 0.034 * s],
      [x + 0.083 * s, y + 0.006 * s], [x + 0.042 * s, y + 0.039 * s], [x - 0.022 * s, y + 0.049 * s]], z, 0.026, color),
    outline([[x - 0.15 * s, y - 0.049 * s], [x - 0.07 * s, y], [x - 0.15 * s, y + 0.047 * s]], z, 0.016, color),
    disk(x + 0.045 * s, z + 0.016, y - 0.002 * s, 0.016 * s, 0.012, 0.016 * s, dark, "z"),
  ];
}

function enclosure(base: number, aquatic: boolean): PackPart[] {
  const span = 0.93 - base;
  const y = (fraction: number) => base + span * fraction;
  const substrate = aquatic ? aquariumSand : "#947048";
  const tint = aquatic ? aquatics : "#607762";
  return [
    box(0, 0, base, 1, 0.98, span * 0.065, slate),
    box(0, -0.42, y(0.063), 0.91, 0.095, span * 0.94, tint),
    box(0, -0.012, y(0.066), 0.9, 0.85, span * 0.16, substrate),
    ...[-0.476, 0.476].flatMap(x => [
      box(x, -0.405, y(0.054), 0.038, 0.1, span * 0.94, slate),
      box(x, 0.464, y(0.045), 0.039, 0.035, span * 0.95, slate),
      box(x, 0.008, y(0.91), 0.039, 0.91, span * 0.045, slate),
      box(x, 0.008, y(0.077), 0.035, 0.91, span * 0.24, tint),
    ]),
    box(0, 0.455, y(0.093), 0.95, 0.06, span * 0.13, tint),
    box(0, -0.106, 0.93, 1, 0.76, 0.07, dark),
    box(0, 0.429, 0.939, 0.99, 0.12, 0.054, slate),
    { ...box(0, 0.407, 0.924, 0.81, 0.097, 0.018, aquatic ? "#c5f9ff" : "#ffd78e"), glow: true },
    ...plants(-0.29, -0.04, y(0.22), span * 1.8, aquatic ? [teal, moss] : [moss, "#b1a368"]),
    ...plants(0.28, -0.12, y(0.22), span * 2.2, aquatic ? ["#5d9c67", "#98a949"] : ["#a38452", moss]),
    { ...box(0.12, 0.015, y(0.215), 0.22, 0.49, span * 0.16, "#78766e"), shape: "loft", tw: 0.095, td: 0.24 },
    ...(aquatic ? [
      ...fish(-0.13, 0.29, y(0.64), span * 1.10, "#e5aa54"),
      ...fish(0.25, 0.185, y(0.48), span * 0.86, "#e9765d"),
      box(0.374, -0.309, y(0.59), 0.104, 0.16, span * 0.38, dark),
      ...evenly(3, y(0.47), y(0.65), height => disk(0.35, -0.2, height, 0.032, 0.035, span * 0.023, aqua)),
    ] : [
      outline([[-0.40, y(0.215)], [-0.12, y(0.215)], [-0.145, y(0.37)], [-0.22, y(0.48)],
        [-0.32, y(0.46)], [-0.375, y(0.36)]], 0.15, 0.27, "#8c6645"),
      disk(-0.264, 0.294, y(0.226), 0.132, 0.022, span * 0.19, dark, "z"),
      box(0, 0.46, y(0.60), 0.028, 0.037, span * 0.14, slate),
      ...evenly(7, -0.32, 0.32, x => box(x, -0.23, 0.998, 0.045, 0.24, 0.002, metal)),
    ]),
  ];
}

export const openPets: readonly PackItem[] = [
  pet("cat_tree", ["Torre de juegos para gatos", "Cat activity tower", "Katzen-Kletterturm"], [0.6, 0.6, 1.65], [
    box(0, 0, 0, 0.99, 0.98, 0.046, birch),
    ...column(-0.29, 0.15, 0.046, 0.31, 0.18),
    ...column(0.25, -0.21, 0.045, 0.63, 0.19),
    ...column(-0.067, -0.17, 0.686, 0.259, 0.19),
    box(-0.22, 0.19, 0.34, 0.53, 0.52, 0.048, teal),
    box(0.17, -0.17, 0.64, 0.64, 0.65, 0.051, teal),
    disk(-0.067, -0.16, 0.927, 0.63, 0.63, 0.043, birch),
    disk(-0.067, -0.16, 0.968, 0.57, 0.57, 0.031, teal),
    box(0.29, 0.03, 0.51, 0.016, 0.016, 0.133, rope),
    disk(0.29, 0.03, 0.48, 0.07, 0.07, 0.034, "#e58977"),
  ]),
  pet("scratch_post", ["Rascador con poste y juguete", "Scratching post with toy", "Kratzsäule mit Spielball"], [0.4, 0.4, 0.85], [
    disk(0, 0, 0, 0.99, 0.99, 0.08, birch),
    disk(0, 0, 0.075, 0.79, 0.79, 0.042, slate),
    ...column(0, 0, 0.115, 0.81, 0.28),
    box(0.14, 0.01, 0.914, 0.36, 0.091, 0.034, birch),
    disk(0, 0, 0.945, 0.37, 0.37, 0.054, teal),
    box(0.299, 0.01, 0.67, 0.015, 0.015, 0.25, sand),
    disk(0.299, 0.01, 0.628, 0.125, 0.125, 0.053, "#cb7463"),
  ]),
  pet("scratch_panel", ["Panel rascador de pared", "Wall scratching panel", "Kratzbrett für die Wand"], [0.3, 0.04, 0.6], [
    box(0, -0.104, 0, 0.98, 0.75, 0.99, birch),
    box(0, 0.291, 0.12, 0.81, 0.23, 0.76, rope),
    ...evenly(22, 0.15, 0.85, y => box(0, 0.435, y, 0.77, 0.113, 0.012, sand)),
    ...[0.057, 0.927].map(y => disk(0, 0.293, y, 0.062, 0.059, 0.027, metal, "z")),
  ], { mount: "wall", wall_y: 0.19 }),
  pet("cat_cave", ["Cueva para gatos con almohadón", "Cat cubby with cushion", "Katzenhöhle mit Kissen"], [0.45, 0.45, 0.38], [
    box(0, 0, 0, 0.93, 0.94, 0.112, slate),
    ...[-0.434, 0.434].map(x => box(x, 0, 0.112, 0.096, 0.88, 0.69, teal)),
    box(0, -0.412, 0.11, 0.89, 0.104, 0.73, teal),
    archedDoor(0.428, 0.11, 0.825, teal),
    { ...box(0, 0, 0.805, 0.97, 0.94, 0.195, teal), shape: "loft", tw: 0.80, td: 0.78 },
    box(0, 0.03, 0.111, 0.68, 0.77, 0.081, sand),
  ]),
  pet("cat_bed", ["Cama redonda para gatos", "Round cat bed", "Rundes Katzenbett"], [0.55, 0.55, 0.18], [
    disk(0, 0, 0, 0.87, 0.87, 0.36, "#bd7b68"),
    disk(0, 0, 0.32, 0.70, 0.70, 0.17, sand),
    ...ring(0, 0, 0.489, 0.489, 0.74, 0.35, 0.50, "#bd7b68", "y", 16, true),
    ...ring(0, 0, 0.465, 0.465, 0.81, 0.85, 0.15, "#d3947e", "y", 16, true),
    disk(0, 0, 0.483, 0.24, 0.24, 0.014, "#c2a883"),
  ]),
  pet("cat_shelf", ["Repisa acolchada para gatos", "Padded cat wall shelf", "Gepolstertes Katzen-Wandbrett"], [0.6, 0.35, 0.12], [
    { ...box(0, 0.009, 0.42, 0.99, 0.98, 0.24, birch), shape: "loft", tw: 0.92, td: 0.94 },
    box(0, 0.042, 0.66, 0.85, 0.78, 0.28, teal),
    ...[-0.31, 0.31].map(x => box(x, -0.38, 0, 0.065, 0.24, 0.49, slate)),
    box(0, -0.431, 0.66, 0.91, 0.117, 0.34, birch),
  ], { mount: "wall", wall_y: 1.05 }),
  pet("cat_steps", ["Escalones murales para gatos", "Cat climbing steps", "Katzen-Kletterstufen"], [1, 0.25, 1.2], [
    ...evenly(4, -0.365, 0.365, (x, i) => box(x, -0.413, i * 0.296, 0.068, 0.166, 0.095, slate)),
    ...evenly(4, -0.365, 0.365, (x, i) => box(x, 0, 0.061 + i * 0.296, 0.266, 0.97, 0.029, birch)),
    ...evenly(4, -0.365, 0.365, (x, i) => box(x, 0.041, 0.091 + i * 0.296, 0.211, 0.76, 0.021, i % 2 ? teal : moss)),
  ], { mount: "wall", wall_y: 0.32 }),
  pet("litter_box", ["Arenero cubierto con filtro", "Covered litter box with filter", "Katzentoilette mit Filterhaube"], [0.55, 0.42, 0.42], [
    { ...box(0, 0, 0, 0.84, 0.87, 0.27, slate), shape: "loft", tw: 0.98, td: 0.98 },
    box(0, 0.045, 0.26, 0.75, 0.77, 0.054, sand),
    ...[-0.438, 0.438].map(x => box(x, 0, 0.27, 0.094, 0.93, 0.50, shell)),
    box(0, -0.441, 0.27, 0.88, 0.095, 0.54, shell),
    archedDoor(0.43, 0.27, 0.79, shell),
    { ...box(0, 0, 0.77, 0.97, 0.95, 0.221, shell), shape: "loft", tw: 0.74, td: 0.76 },
    ...evenly(6, -0.21, 0.21, x => box(x, -0.12, 0.99, 0.035, 0.25, 0.01, slate)),
  ]),
  pet("litter_robot", ["Arenero autolimpiante", "Self-cleaning litter box", "Selbstreinigende Katzentoilette"], [0.60, 0.62, 0.72], [
    { ...box(0, 0, 0, 0.89, 0.96, 0.27, slate), shape: "loft", tw: 0.82, td: 0.84 },
    disk(0, -0.055, 0.19, 0.97, 0.77, 0.81, shell, "z"),
    disk(0, 0.323, 0.28, 0.72, 0.024, 0.61, dark, "z"),
    ...ring(0, 0.586, 0.38, 0.322, 0.81, 0.344, 0.097, metal, "z"),
    box(0, 0.414, 0.15, 0.48, 0.16, 0.13, slate),
    box(0, 0.437, 0.221, 0.34, 0.125, 0.017, birch),
    { ...box(0.276, 0.427, 0.118, 0.071, 0.018, 0.04, aqua), bind: { slot: "activity", kind: "blink" } },
  ], { electric: true, slots: [activity] }),
  pet("dog_bed", ["Colchón para perros con borde", "Bolster dog bed", "Hundebett mit Seitenpolstern"], [1, 0.75, 0.25], bed("#5c8097", "#b2c3bc")),
  pet("dog_basket", ["Canasto tejido para perros", "Woven dog basket", "Geflochtener Hundekorb"], [0.8, 0.6, 0.3], bed(birch, "#ded4b8", true)),
  pet("dog_house", ["Cucha de madera con techo a dos aguas", "Timber dog house with pitched roof", "Holz-Hundehütte mit Satteldach"], [0.9, 1.1, 0.95], [
    box(0, 0, 0.062, 0.91, 0.87, 0.086, birch),
    ...[-0.35, 0.35].map(x => box(x, 0, 0, 0.102, 0.85, 0.071, slate)),
    ...[-0.41, 0.41].flatMap(x => evenly(6, 0.147, 0.602, y => box(x, -0.012, y, 0.105, 0.85, 0.075, birch))),
    box(0, -0.402, 0.143, 0.83, 0.063, 0.532, birch),
    archedDoor(0.402, 0.143, 0.675, birch),
    ...[-0.394, 0.394].map(z => outline([[-0.421, 0.663], [0.421, 0.663], [0, 0.966]], z, 0.064, birch)),
    stroke([-0.471, 0.66], [0, 0.976], 0, 0.995, 0.044, "#55706e"),
    stroke([0, 0.976], [0.471, 0.66], 0, 0.995, 0.044, "#55706e"),
    box(0, 0, 0.976, 0.065, 0.994, 0.023, slate),
  ], { room: ["garden", "garage"] }),
  pet("bowls", ["Comedero y bebedero dobles", "Food and water bowl set", "Futter- und Wassernapf"], [0.5, 0.25, 0.1], [
    { ...box(0, 0, 0, 0.99, 0.92, 0.13, "#3b6669"), shape: "loft", tw: 0.91, td: 0.87 },
    ...bowl(-0.237, 0, 0.387, 0.76, 0.13, 0.83, metal, "#97613d"),
    ...bowl(0.237, 0, 0.387, 0.76, 0.13, 0.83, metal, aqua),
    ...[-0.34, -0.242, -0.161].map((x, i) => disk(x, i % 2 ? -0.14 : 0.118, 0.512, 0.053, 0.10, 0.12, sand)),
  ], { room: ["kitchen", "utility"] }),
  pet("feeder", ["Comedero automático con visor", "Automatic feeder with level gauge", "Futterautomat mit Füllstand"], [0.3, 0.32, 0.42], [
    box(0, -0.123, 0, 0.85, 0.74, 0.15, slate),
    { ...box(0, -0.117, 0.152, 0.89, 0.72, 0.79, shell), shape: "loft", tw: 0.74, td: 0.67 },
    box(0, -0.117, 0.933, 0.75, 0.67, 0.065, teal),
    box(0, 0.249, 0.54, 0.21, 0.025, 0.32, dark),
    { ...box(0, 0.267, 0.557, 0.14, 0.021, 0.286, "#c68357"), bind: { slot: "food", kind: "level" } },
    box(0, 0.25, 0.215, 0.38, 0.072, 0.147, slate),
    ...bowl(0, 0.321, 0.74, 0.35, 0.008, 0.185, metal, "#a26e47"),
    { ...disk(0.28, 0.254, 0.628, 0.061, 0.022, 0.045, aqua, "z"), bind: { slot: "activity", kind: "blink" } },
  ], { electric: true, slots: [activity, food], room: ["kitchen", "utility"] }),
  pet("fountain", ["Fuente de agua para mascotas", "Pet drinking fountain", "Trinkbrunnen für Haustiere"], [0.25, 0.25, 0.18], [
    ...bowl(0, 0, 0.99, 0.99, 0, 0.56, shell, "#569eac"),
    disk(0, -0.15, 0.25, 0.29, 0.29, 0.59, teal),
    disk(0, -0.15, 0.795, 0.39, 0.39, 0.094, shell),
    box(0, -0.03, 0.865, 0.10, 0.225, 0.13, metal),
    { ...box(0, 0.08, 0.35, 0.05, 0.019, 0.53, aqua), bind: { slot: "activity", kind: "glow" } },
  ], { electric: true, slots: [activity], room: ["kitchen", "utility"] }),
  pet("gate", ["Barrera para mascotas", "Pet gate", "Haustiergitter"], [0.9, 0.06, 0.8], gate()),
  pet("steps", ["Escalera baja para mascotas", "Three-step pet stairs", "Dreistufige Haustiertreppe"], [0.4, 0.6, 0.45], [
    ...[0.31, 0, -0.31].flatMap((z, i) => {
      const top = 0.33 * (i + 1);
      return [
        box(0, z, 0, 0.99, 0.331, top - 0.057, birch),
        box(0, z, top - 0.057, 0.97, 0.318, 0.057, teal),
        ...[-0.26, 0, 0.26].map(x => box(x, z, top, 0.03, 0.259, 0.01, "#7bbbaf")),
      ];
    }),
  ]),
  pet("hamster_cage", ["Hábitat de hámster con rueda", "Hamster habitat with wheel", "Hamstergehege mit Laufrad"], [0.8, 0.5, 0.5], [
    { ...box(0, 0, 0, 0.91, 0.91, 0.28, teal), shape: "loft", tw: 0.99, td: 0.99 },
    box(0, -0.013, 0.275, 0.9, 0.86, 0.038, sand),
    ...grid(0.27, 0.968, 0.465, 16),
    ...evenly(12, -0.43, 0.43, x => box(x, 0, 0.97, 0.012, 0.949, 0.017, metal)),
    ...ring(0.241, 0.585, 0.174, 0.27, 0.78, -0.173, 0.178, "#c88666", "z"),
    disk(0.241, -0.283, 0.32, 0.34, 0.041, 0.53, sand, "z"),
    disk(0.241, -0.085, 0.525, 0.062, 0.044, 0.12, slate, "z"),
    { ...box(-0.25, -0.23, 0.31, 0.29, 0.35, 0.29, birch), shape: "loft", tw: 0.23 },
    disk(-0.25, -0.045, 0.313, 0.14, 0.021, 0.19, dark, "z"),
  ], { mount: "surface" }),
  pet("small_pet_cage", ["Recinto para animales pequeños", "Small animal enclosure", "Kleintiergehege"], [1.2, 0.6, 0.6], [
    { ...box(0, 0, 0, 0.92, 0.93, 0.30, slate), shape: "loft", tw: 0.99, td: 0.99 },
    box(0, 0, 0.296, 0.92, 0.90, 0.051, sand),
    ...grid(0.30, 0.962, 0.476, 21),
    ...evenly(14, -0.46, 0.46, x => box(x, 0, 0.975, 0.012, 0.97, 0.021, metal)),
    box(0.25, -0.161, 0.345, 0.38, 0.49, 0.215, moss),
    box(0.28, -0.224, 0.556, 0.365, 0.54, 0.062, slate),
    ...bowl(-0.27, 0.208, 0.199, 0.33, 0.35, 0.14, teal, rope),
    ...[0.39, 0.82].map(y => box(-0.133, 0.487, y, 0.34, 0.025, 0.031, slate)),
  ]),
  pet("rabbit_run", ["Parque exterior para conejos", "Outdoor rabbit run", "Kaninchen-Freilaufgehege"], [2, 1, 0.9], [
    ...[-0.468, 0, 0.468].flatMap(x => [-0.47, 0.47].map(z => box(x, z, 0, 0.032, 0.055, 0.87, birch))),
    ...grid(0.083, 0.844, 0.471, 19, "#a9b392"),
    ...[-0.47, 0.47].flatMap(z => [0.042, 0.835].map(y => box(0, z, y, 0.98, 0.053, 0.047, birch))),
    box(-0.25, 0, 0.88, 0.495, 0.985, 0.053, moss),
    ...evenly(9, 0.016, 0.475, x => box(x, 0, 0.897, 0.013, 0.949, 0.016, metal)),
    ...[-0.468, -0.028].map(x => box(x, -0.024, 0, 0.023, 0.86, 0.84, birch)),
    box(-0.213, -0.36, 0.024, 0.40, 0.23, 0.072, sand),
  ], { room: ["garden"] }),
  pet("bird_cage", ["Jaula alta para aves con pedestal", "Bird cage on a pedestal", "Vogelkäfig auf Standfuß"], [0.5, 0.5, 1.5], [
    disk(0, 0, 0, 0.79, 0.79, 0.038, slate),
    disk(0, 0, 0.031, 0.13, 0.13, 0.34, metal),
    disk(0, 0, 0.358, 0.95, 0.95, 0.084, teal),
    disk(0, 0, 0.440, 0.76, 0.76, 0.013, sand),
    ...Array.from({ length: 24 }, (_, i) => {
      const a = i * Math.PI / 12;
      return disk(0.432 * Math.cos(a), 0.432 * Math.sin(a), 0.431, 0.023, 0.023, 0.451, metal);
    }),
    ...ring(0, 0, 0.442, 0.442, 0.94, 0.651, 0.012, metal, "y"),
    ...ring(0, 0, 0.445, 0.445, 0.90, 0.87, 0.022, slate, "y"),
    disk(0, 0, 0.883, 0.91, 0.91, 0.04, teal),
    disk(0, 0, 0.919, 0.71, 0.71, 0.026, teal),
    ...ring(0, 0.972, 0.072, 0.027, 0.56, 0, 0.033, metal, "z", 10),
    box(0, 0.05, 0.575, 0.79, 0.068, 0.026, birch),
    box(0.109, -0.17, 0.73, 0.64, 0.055, 0.022, birch),
    ...bowl(0, 0.343, 0.22, 0.173, 0.471, 0.076, teal, sand),
  ]),
  pet("aquarium", ["Acuario de 100 l con iluminación", "Illuminated 100 l aquarium", "Beleuchtetes 100-l-Aquarium"], [0.8, 0.35, 0.5],
    enclosure(0, true), { mount: "surface", light: "table" }),
  pet("aquarium_cabinet", ["Acuario de 240 l con mueble", "240 l aquarium and cabinet", "240-l-Aquarium mit Unterschrank"], [1.2, 0.45, 1.4], [
    box(0, 0, 0.031, 0.96, 0.94, 0.478, slate),
    ...[-0.236, 0.236].map(x => box(x, 0.466, 0.055, 0.461, 0.055, 0.423, birch)),
    ...[-0.081, 0.081].map(x => box(x, 0.495, 0.297, 0.025, 0.01, 0.118, metal)),
    box(0, 0.017, 0, 0.87, 0.85, 0.048, dark),
    ...enclosure(0.508, true),
  ], { light: "table" }),
  pet("terrarium", ["Terrario con lámpara y refugio", "Terrarium with lamp and hide", "Terrarium mit Lampe und Versteck"], [1, 0.5, 0.6],
    enclosure(0, false), { mount: "surface", light: "table" }),
];
