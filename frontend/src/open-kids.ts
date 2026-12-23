import type { PackSlot, PartBind } from "./live-parts.ts";
import { box, disk, meshSurface, outline, stroke, type Point, type Triangle, type Vertex } from "./open-shapes.ts";
import type { PackItem, PackPart } from "./packs.ts";

const birch = "#cbab83";
const maple = "#e3cda9";
const pine = "#b08a66";
const ink = "#344551";
const teal = "#70a69c";
const sage = "#9cba9a";
const blush = "#d59b96";
const coral = "#cd7e75";
const lilac = "#ab9fb9";
const sky = "#90b4c8";
const cream = "#ece5d2";
const pale = "#d8dfe0";
const gold = "#e9c278";
const dark = "#27323e";
const graphiteLeg = "#657e81";

function kids(
  id: string, [es, en, de]: [string, string, string], size: PackItem["size"], group: string, parts: PackPart[],
  options: Pick<PackItem, "mount" | "wall_y" | "light" | "surface" | "slots"> = {},
): PackItem {
  return {
    id: `pablomz.open_kids_${id}`, name: { es, en, de }, size, group, parts,
    room: ["kids", "bedroom"], mount: "floor", tags: ["infantil abierto", "habitación infantil", "open kids", "offenes kinderzimmer"],
    electric: !!(options.light || options.slots?.length),
    ...options,
  };
}

function evenly<T>(count: number, from: number, to: number, make: (position: number, index: number) => T): T[] {
  return Array.from({ length: count }, (_, i) => make(from + (to - from) * i / (count - 1), i));
}

function loft(x: number, z: number, y: number, w: number, d: number, h: number, color: string, tw: number, td: number): PackPart {
  return { ...box(x, z, y, w, d, h, color), shape: "loft", tw, td };
}

function side(from: Point, to: Point, x: number, width: number, thickness: number, color: string): PackPart {
  const part = stroke(from, to, 0, width, thickness, color);
  return { ...part, axis: "x", x, z: part.x, w: part.d, d: part.w };
}

function across(points: [number, number][], x: number, width: number, color: string): PackPart {
  const part = outline(points, 0, width, color);
  return { ...part, axis: "x", x, z: part.x, w: part.d, d: part.w };
}

function bound(parts: PackPart[], bind: PartBind): PackPart[] {
  return parts.map(part => ({ ...part, bind }));
}

function emitter(part: PackPart): PackPart {
  return { ...part, glow: true };
}

const activity: PackSlot = {
  id: "activity", name: { es: "Estado del equipo", en: "Equipment status", de: "Gerätestatus" },
  domains: ["binary_sensor", "sensor", "switch", "input_boolean"],
};
const contact: PackSlot = {
  id: "contact", name: { es: "Contacto de apertura", en: "Opening contact", de: "Öffnungskontakt" },
  domains: ["binary_sensor", "input_boolean"],
};
const filter: PackSlot = {
  id: "filter", name: { es: "Vida útil del filtro (%)", en: "Filter life (%)", de: "Filterzustand (%)" },
  domains: ["sensor", "number", "input_number"],
};

const surface = { surface: true };
const tableLamp = { mount: "surface", light: "table" } as const;

function signal(x: number, z: number, y: number, w: number, h: number): PackPart {
  return { ...box(x, z, y, w, 0.013, h, teal), bind: { slot: "activity", kind: "blink" } };
}

function bedding(x: number, z: number, y: number, w: number, d: number, thickness: number, color: string): PackPart[] {
  return [
    loft(x, z, y, w, d, thickness, cream, w * 0.98, d * 0.97),
    box(x, z + d * 0.104, y + thickness, w * 0.98, d * 0.738, thickness * 0.23, color),
    box(x, z - d * 0.248, y + thickness * 0.98, w * 0.976, d * 0.045, thickness * 0.34, pale),
    loft(x, z - d * 0.371, y + thickness, w * 0.713, d * 0.174, thickness * 0.58, cream, w * 0.621, d * 0.145),
  ];
}

function juniorBed(house: boolean, junior: boolean): PackPart[] {
  const mattress = house ? 0.157 : 0.314;
  const posts = house ? 0.685 : junior ? 0.78 : 0.805;
  return [
    ...[-0.445, 0.445].flatMap(x => [-0.448, 0.448].map(z => box(x, z, 0.015, 0.095, 0.067, posts, birch))),
    ...[-0.435, 0.435].map(x => box(x, 0, mattress - 0.072, 0.095, 0.921, 0.071, pine)),
    ...[-0.402, 0.408].map(z => box(0, z, mattress - 0.101, 0.812, 0.065, 0.095, birch)),
    ...bedding(0, 0.015, mattress - 0.013, 0.872, 0.895, house ? 0.076 : 0.143, junior ? lilac : teal),
    ...(house ? [
      ...[-0.447, 0.447].flatMap(z => [
        stroke([-0.447, 0.673], [0, 0.976], z, 0.075, 0.039, maple),
        stroke([0, 0.976], [0.447, 0.673], z, 0.075, 0.039, maple),
      ]),
      box(0, 0, 0.961, 0.06, 0.966, 0.038, pine),
    ] : [
      box(0, -0.432, mattress - 0.011, 0.874, 0.066, 0.549, junior ? lilac : maple),
      box(0, 0.435, mattress - 0.009, 0.889, 0.07, 0.332, junior ? lilac : maple),
      ...[-0.438, 0.438].map(x => box(x, -0.257, mattress + 0.125, 0.052, 0.337, 0.178, cream)),
    ]),
  ];
}

function stackedBed(kind: "desk" | "den" | "bunk", right: boolean): PackPart[] {
  const rungX = right ? 0.378 : -0.378;
  const denX = right ? -0.179 : 0.179;
  const y = kind === "bunk" ? 0.648 : 0.688;
  const accent = kind === "den" ? blush : kind === "bunk" ? sky : sage;
  return [
    ...[-0.457, 0.457].flatMap(x => [-0.441, 0.44].flatMap(z => [
      box(x, z, 0.01, 0.057, 0.082, 0.972, birch),
      box(x, z, 0.973, 0.066, 0.088, 0.025, maple),
    ])),
    box(0, 0, y - 0.043, 0.945, 0.955, 0.046, pine),
    ...bedding(0.001, 0.002, y, 0.912, 0.861, 0.073, accent).map(part => ({
      ...part, x: part.z, z: -part.x, w: part.d, d: part.w,
      ...(part.shape === "loft" ? { tw: part.td, td: part.tw } : {}),
    })),
    box(0, -0.448, y + 0.11, 0.927, 0.052, 0.137, accent),
    ...[-0.469, 0.469].map(x => box(x, 0, y + 0.084, 0.048, 0.913, 0.147, birch)),
    box(-rungX * 0.413, 0.437, y + 0.126, 0.6, 0.043, 0.089, birch),
    ...[-0.086, 0.086].map(dx => side([0.481, 0.023], [0.419, y + 0.22], rungX + dx, 0.03, 0.045, pine)),
    ...evenly(6, 0.156, y + 0.14, (sy, i) => box(rungX, 0.468 - i * 0.008, sy, 0.169, 0.054, 0.028, maple)),
    ...(kind === "desk" ? [
      box(denX, 0.077, 0.422, 0.572, 0.695, 0.057, maple),
      ...[-0.239, 0.239].map(x => box(denX + x, -0.204, 0.012, 0.073, 0.113, 0.417, pine)),
      box(denX + 0.1, -0.261, 0.487, 0.187, 0.146, 0.089, accent),
      box(denX - 0.106, -0.007, 0.481, 0.197, 0.205, 0.015, sky),
    ] : kind === "den" ? [
      ...[-0.356, 0.359].map(x => box(x, -0.409, 0.059, 0.164, 0.093, 0.57, blush)),
      box(denX, 0.04, 0.018, 0.562, 0.688, 0.064, lilac),
      loft(denX + 0.108, -0.164, 0.081, 0.231, 0.229, 0.137, cream, 0.188, 0.189),
      loft(denX - 0.115, -0.092, 0.083, 0.185, 0.201, 0.145, sky, 0.153, 0.163),
    ] : [
      box(0, 0, 0.119, 0.961, 0.905, 0.062, pine),
      ...bedding(0, 0, 0.178, 0.894, 0.861, 0.103, lilac).map(part => ({
        ...part, x: part.z, z: -part.x, w: part.d, d: part.w,
        ...(part.shape === "loft" ? { tw: part.td, td: part.tw } : {}),
      })),
    ]),
  ];
}

function slide(x: number, width: number, y: number, from: number, end: number): PackPart[] {
  const profile: Point[] = [[from, y], [from + (end - from) * 0.18, y * 0.91],
    [from + (end - from) * 0.58, y * 0.42], [end - (end - from) * 0.1, 0.064], [end, 0.048]];
  return [
    ...[-0.46, 0, 0.46].flatMap(t => profile.slice(1).map((p, i) =>
      side(profile[i]!, p, x + width * t, t === 0 ? width * 0.88 : width * 0.07,
        t === 0 ? 0.036 : 0.079, t === 0 ? sky : teal))),
    ...[-0.373, 0.373].map(s => box(x + width * s, end - 0.072, 0, width * 0.096, 0.086, 0.058, pine)),
  ];
}

function slideBed(): PackPart[] {
  return [
    ...[-0.436, 0.436].flatMap(x => [-0.449, -0.008].map(z => box(x, z, 0, 0.091, 0.079, 0.991, birch))),
    box(0, -0.232, 0.507, 0.942, 0.509, 0.068, pine),
    ...bedding(0, -0.236, 0.574, 0.856, 0.47, 0.074, sky),
    ...[-0.454, 0.455].map(x => box(x, -0.225, 0.787, 0.067, 0.503, 0.064, maple)),
    box(0, -0.446, 0.791, 0.883, 0.052, 0.073, maple),
    ...[-0.321, -0.139].map(x => side([0.169, 0.052], [-0.011, 0.788], x, 0.055, 0.051, pine)),
    ...evenly(6, 0.14, 0.7, (y, i) => box(-0.233, 0.148 - 0.027 * i, y, 0.174, 0.051, 0.036, maple)),
    ...slide(0.202, 0.448, 0.571, -0.019, 0.473),
  ];
}

function crib(bedside: boolean): PackPart[] {
  const mattress = bedside ? 0.477 : 0.39;
  return [
    box(0, 0, mattress - 0.061, 0.945, 0.923, 0.072, birch),
    ...bedding(0, 0.01, mattress + 0.009, 0.854, 0.856, 0.081, bedside ? cream : sage),
    ...[-0.445, 0.445].flatMap(x => [-0.445, 0.447].map(z => box(x, z, 0.01, 0.092, 0.074, 0.982, birch))),
    ...[-0.449, 0.449].flatMap((x,i) => {
      const rail = bedside && i === 1 ? 0.61 : 0.936;
      return [
        box(x, 0.005, rail, 0.091, 0.93, 0.046, maple),
        ...evenly(11, -0.391, 0.388, z => box(x, z, mattress, bedside ? 0.049 : 0.033, 0.031, rail - mattress, bedside ? sky : cream)),
      ];
    }),
    ...[-0.448, 0.449].map(z => box(0, z, mattress + 0.044, 0.86, 0.066, 0.944 - mattress, bedside ? sky : maple)),
    ...[-0.36, 0.36].map(x => box(x, 0, 0.003, 0.135, 0.949, 0.049, bedside ? ink : pine)),
  ];
}

function toyBin(x: number, z: number, y: number, w: number, d: number, h: number, color: string): PackPart[] {
  return [
    loft(x, z, y, w * 0.79, d * 0.81, h * 0.58, color, w, d),
    ...[-1, 1].map(s => box(x + s * w * 0.454, z, y + h * 0.51, w * 0.092, d * 0.96, h * 0.49, color)),
    box(x, z - d * 0.446, y + h * 0.54, w * 0.913, d * 0.095, h * 0.46, color),
    box(x, z + d * 0.447, y + h * 0.54, w * 0.913, d * 0.092, h * 0.34, color),
    box(x, z + d * 0.498, y + h * 0.658, w * 0.296, d * 0.015, h * 0.099, pine),
  ];
}

function cubeShelf(columns: number, bins: boolean): PackPart[] {
  const pitch = 0.912 / columns;
  return [
    box(0, -0.417, 0.036, 0.983, 0.129, 0.933, pine),
    ...[0.021, 0.479, 0.941].map(y => box(0, 0, y, 0.993, 0.973, 0.056, maple)),
    ...evenly(columns + 1, -0.466, 0.466, x => box(x, 0, 0.068, columns === 2 ? 0.058 : 0.038, 0.97, 0.875, birch)),
    ...Array.from({ length: columns }, (_, i) => {
      const x = (i - (columns - 1) / 2) * pitch;
      const color = [sage, blush, sky, lilac][i % 4]!;
      return [
        ...(bins || i % 2 === 0 ? toyBin(x, 0.109, 0.077, pitch * 0.875, 0.759, 0.288, color) : [
          box(x, -0.025, 0.079, 0.112, 0.512, 0.214, color),
          box(x + pitch * 0.22, -0.019, 0.084, 0.093, 0.514, 0.167, cream),
        ]),
        ...(i % 2 ? toyBin(x, 0.107, 0.537, pitch * 0.866, 0.751, 0.287, i % 3 ? lilac : teal) : [
          disk(x + pitch * 0.084, 0.03, 0.536, pitch * 0.51, 0.348, 0.224, color),
          box(x - pitch * 0.22, 0.053, 0.536, pitch * 0.31, 0.435, 0.13, gold),
        ]),
      ];
    }).flat(),
  ];
}

function wardrobe(kind: "regular" | "house" | "wide"): PackPart[] {
  const house = kind === "house";
  const wide = kind === "wide";
  const h = house ? 0.755 : 0.95;
  const count = wide ? 3 : 2;
  const pitch = 0.939 / count;
  return [
    ...(kind === "regular" ? [
      box(0, -0.419, 0.033, 0.988, 0.148, h, pine),
      ...[-0.461, 0.461].map(x => box(x, -0.014, 0.033, 0.064, 0.889, h, maple)),
      box(0, -0.023, 0.057, 0.043, 0.869, 0.882, maple),
      ...[0.104, 0.309, 0.581, 0.818].map(y => box(0.244, -0.066, y, 0.453, 0.785, 0.041, birch)),
      box(0.212, -0.191, 0.351, 0.255, 0.371, 0.101, lilac),
      box(0.307, -0.144, 0.623, 0.167, 0.382, 0.09, sage),
    ] : [box(0, -0.06, 0.032, 0.988, 0.861, h, house ? birch : maple)]),
    box(0, -0.007, 0, 0.943, 0.887, 0.052, pine),
    ...(house ? [
      outline([[-0.484, 0.757], [0.484, 0.757], [0, 0.968]], 0.002, 0.915, cream),
      stroke([-0.465, 0.752], [0, 0.973], 0, 0.966, 0.033, pine),
      stroke([0, 0.973], [0.465, 0.752], 0, 0.966, 0.033, pine),
      disk(0, 0.468, 0.828, 0.147, 0.034, 0.063, lilac, "z"),
    ] : [box(0, 0, 0.945, 0.999, 0.975, 0.054, birch)]),
    ...Array.from({ length: count }, (_, n) => {
      const x = pitch * (n - (count - 1) / 2);
      const panels = [
        box(x, 0.43, 0.103, pitch - 0.014, 0.112, h - 0.12, [sage, cream, sky][n]!),
        disk(x + (n % 2 ? -1 : 1) * pitch * 0.33, 0.489, 0.46, pitch * 0.16, 0.021, 0.038, pine, "z"),
        box(x, 0.488, 0.162, pitch * 0.84, 0.021, 0.025, maple),
      ];
      return kind === "regular" && n === 1 ? bound(panels, { slot: "contact", kind: "open", hinge: "right", amount: 86 }) : panels;
    }).flat(),
  ];
}

function changing(wide: boolean): PackPart[] {
  return [
    ...(wide ? [
      box(0, -0.035, 0.044, 0.969, 0.893, 0.803, birch),
      ...evenly(4, 0.121, 0.691, (y, i) => [
        box(0, 0.438, y, 0.888, 0.094, 0.152, i % 2 ? cream : sage),
        box(0, 0.492, y + 0.064, 0.267, 0.013, 0.026, pine),
      ]).flat(),
    ] : [
      ...[-0.443, 0.443].flatMap(x => [-0.419, 0.416].map(z => box(x, z, 0, 0.076, 0.119, 0.926, pine))),
      ...[0.206, 0.563].map(y => box(0, 0, y, 0.893, 0.928, 0.057, birch)),
      ...[-0.221, 0.221].flatMap((x,i) => toyBin(x, 0.079, 0.266, 0.342, 0.728, 0.219, i ? sky : lilac)),
      box(0, 0.432, 0.596, 0.811, 0.074, 0.164, cream),
      box(0, 0.481, 0.665, 0.216, 0.025, 0.033, pine),
    ]),
    box(0, 0.017, 0.821, 0.99, 0.944, 0.059, maple),
    ...[-0.443, 0.443].map(x => box(x, 0.005, 0.855, 0.097, 0.977, 0.144, wide ? sage : maple)),
    box(0, -0.429, 0.855, 0.893, 0.121, 0.144, birch),
    loft(0, 0.038, 0.879, 0.772, 0.773, 0.067, blush, 0.735, 0.732),
    box(0, -0.178, 0.943, 0.675, 0.069, 0.014, cream),
  ];
}

function toyChest(): PackPart[] {
  return [
    loft(0, 0.018, 0.036, 0.863, 0.849, 0.273, teal, 0.991, 0.937),
    ...[-0.441, 0.441].map(x => box(x, 0.004, 0.29, 0.1, 0.93, 0.561, teal)),
    ...[-0.391, 0.401].map(z => box(0, z, 0.29, 0.844, 0.131, 0.549, teal)),
    ...[-0.228, 0.212].map((x,i) => box(x, 0.018, 0.307, 0.204, 0.38, 0.187, i === 1 ? lilac : gold)),
    ...bound([
      loft(0, 0, 0.834, 0.995, 0.992, 0.164, maple, 0.942, 0.919),
      box(0, -0.472, 0.915, 0.336, 0.047, 0.039, pine),
    ], { slot: "contact", kind: "open", hinge: "bottom", amount: 63 }),
    box(0, 0.478, 0.551, 0.376, 0.028, 0.106, birch),
  ];
}

function desk(growing: boolean): PackPart[] {
  const top = growing ? 0.891 : 0.778;
  return [
    ...[-0.391, 0.391].flatMap(x => [
      box(x, 0.047, 0.018, 0.164, 0.8, 0.079, growing ? sage : graphiteLeg),
      box(x, -0.162, 0.09, 0.103, 0.129, top - 0.065, growing ? maple : birch),
      ...(growing ? [
        box(x, -0.165, 0.204, 0.119, 0.158, 0.339, sage),
        ...evenly(5, 0.356, 0.691, y => box(x, -0.083, y, 0.029, 0.017, 0.026, ink)),
      ] : []),
    ]),
    box(0, -0.167, 0.243, 0.769, 0.098, 0.078, growing ? sage : birch),
    loft(0, 0.018, top, 0.994, 0.956, 0.108, maple, 0.972, 0.911),
    ...(growing ? [
      box(-0.141, 0.027, 0.995, 0.519, 0.626, 0.004, sage),
      box(0.318, -0.286, 0.958, 0.178, 0.159, 0.039, lilac),
    ] : [
      box(0, -0.372, 0.888, 0.951, 0.155, 0.106, lilac),
      box(0.158, 0.414, 0.633, 0.463, 0.076, 0.14, sky),
      box(0.157, 0.465, 0.678, 0.206, 0.026, 0.039, maple),
      ...[0.259, 0.316, 0.377].map((x, i) => box(x, -0.16, 0.886, 0.051, 0.173, 0.072 + i * 0.011, [sage, coral, sky][i]!)),
    ]),
  ];
}

function table(round: boolean): PackPart[] {
  const short = round ? 0.485 : 0.637;
  return [
    ...(round ? [disk(0, 0, short, 0.64, 0.64, 0.111, maple)] : [box(0, 0, short, 0.541, 0.568, 0.093, maple)]),
    ...[-0.226, 0.226].flatMap(x => [-0.217, 0.216].map(z => box(x, z, 0.028, 0.08, 0.079, short, birch))),
    ...(round ? [[-0.372, 0], [0.372, 0], [0, -0.372], [0, 0.372]].flatMap(([x,z],i) =>
      [disk(x!, z!, 0.214, 0.246, 0.246, 0.09, [sky, lilac, sage, blush][i]!),
       disk(x!, z!, 0, 0.126, 0.126, 0.231, birch)]) :
      [-0.369, 0.366].flatMap((z,i) => [
        box(0, z, 0.312, 0.421, 0.24, 0.075, i ? lilac : sky),
        box(0, z * 1.218, 0.387, 0.411, 0.073, 0.574, i ? lilac : sky),
        ...[-0.146, 0.146].flatMap(x => [-0.066, 0.066].map(dz => box(x, z + dz, 0.014, 0.074, 0.081, 0.306, birch))),
      ])),
    ...[-0.069, 0.058].map((x,i) => box(x, -0.035, short + (round ? 0.112 : 0.094), 0.084, 0.141, 0.017, i ? sage : blush)),
  ];
}

function playKitchen(): PackPart[] {
  return [
    box(0, -0.018, 0.061, 0.984, 0.87, 0.546, birch),
    box(0, 0.002, 0.575, 0.985, 0.975, 0.079, maple),
    box(0, -0.387, 0.617, 0.981, 0.163, 0.38, lilac),
    box(0.235, 0.427, 0.13, 0.465, 0.096, 0.414, sage),
    box(-0.228, 0.429, 0.127, 0.465, 0.094, 0.406, cream),
    box(-0.226, 0.479, 0.202, 0.344, 0.022, 0.213, ink),
    ...[-0.226, 0.232].map(x => box(x, 0.491, 0.465, 0.172, 0.015, 0.031, pine)),
    ...[-0.318, -0.125].map(x => disk(x, 0.072, 0.653, 0.172, 0.53, 0.02, ink)),
    box(0.229, 0.068, 0.655, 0.368, 0.565, 0.02, pale),
    box(0.234, 0.066, 0.676, 0.239, 0.401, 0.013, graphiteLeg),
    disk(0.274, -0.261, 0.654, 0.073, 0.146, 0.183, pale),
    box(0.274, -0.144, 0.817, 0.055, 0.269, 0.033, pale),
    box(-0.193, -0.193, 0.895, 0.476, 0.397, 0.044, birch),
    ...[-0.284, -0.135].map((x,i) => disk(x, -0.108, 0.942, 0.107, 0.183, 0.055, i ? coral : gold)),
  ];
}

function tent(house: boolean): PackPart[] {
  const panel: Triangle[][] = [];
  if (house) {
    const ends = [-0.415, 0.415];
    for (const sign of [-1, 1]) {
      const wall0: Vertex = [sign * 0.448, 0.033, ends[0]!];
      const wall1: Vertex = [sign * 0.448, 0.033, ends[1]!];
      const eave0: Vertex = [sign * 0.448, 0.603, ends[0]!];
      const eave1: Vertex = [sign * 0.448, 0.603, ends[1]!];
      const ridge0: Vertex = [0, 0.976, ends[0]!];
      const ridge1: Vertex = [0, 0.976, ends[1]!];
      panel.push([[wall0, wall1, eave1], [wall0, eave1, eave0]],
        [[eave0, eave1, ridge1], [eave0, ridge1, ridge0]]);
    }
  } else {
    const cap: Vertex = [0, 0.894, 0];
    const sides = 6;
    const floor = (i: number): Vertex => {
      const a = i * Math.PI * 2 / sides;
      return [0.453 * Math.cos(a), 0.042, 0.453 * Math.sin(a)];
    };
    for (let i=0; i<sides; i++) {
      if (i !== 1) panel.push([[floor(i), floor(i + 1), cap]]);
    }
  }
  return [
    ...(house ? [
      box(0, 0.002, 0.009, 0.916, 0.85, 0.047, lilac),
      ...[-0.441, 0.441].flatMap(x => [-0.415, 0.415].map(z => box(x, z, 0.025, 0.048, 0.046, 0.595, pine))),
      ...[-0.418, 0.418].flatMap(z => [
        stroke([-0.442, 0.601], [0, 0.977], z, 0.051, 0.032, pine),
        stroke([0, 0.977], [0.442, 0.601], z, 0.051, 0.032, pine),
      ]),
      box(0, 0, 0.964, 0.052, 0.902, 0.032, maple),
      box(0, -0.417, 0.028, 0.872, 0.037, 0.593, cream),
      outline([[-0.447, 0.61], [0.447, 0.61], [0, 0.976]], 0.416, 0.032, blush),
      ...[-0.424, 0.424].map(x => box(x, 0.417, 0.034, 0.087, 0.028, 0.617, blush)),
    ] : [
      disk(0, 0, 0.015, 0.889, 0.889, 0.047, cream),
      ...[-1, 1].flatMap(x => [-0.29, 0.313].map(z => stroke([x * 0.251, 0.738], [x * -0.04, 0.987], z * 0.26, 0.058, 0.031, pine))),
      ...[-0.213, 0.214].map(x => stroke([x, 0.062], [x * 0.16, 0.886], 0.352, 0.042, 0.037, birch)),
      box(0, 0.01, 0.873, 0.177, 0.121, 0.028, pine),
    ]),
    ...[0, 1].map(t => meshSurface(panel.filter((_, i) => i % 2 === t).flat(), house ? (t ? blush : "#e5bcb1") : (t ? "#ebdabe" : "#c7a996"))),
    loft(-0.174, -0.064, 0.063, 0.303, 0.183, 0.105, teal, 0.27, 0.161),
    loft(0.123, 0.079, 0.061, 0.228, 0.169, 0.087, gold, 0.208, 0.15),
  ];
}

function beanbag(x: number, z: number, w: number, d: number, h: number, color: string): PackPart[] {
  return [
    loft(x, z, 0.014, w * 0.775, d * 0.825, h * 0.31, color, w, d),
    loft(x, z, h * 0.306, w, d, h * 0.302, color, w * 0.923, d * 0.878),
    { ...loft(x, z, h * 0.599, w * 0.927, d * 0.882, h * 0.26, color, w * 0.71, d * 0.62), tz: z - d * 0.109 },
    { ...loft(x, z - d * 0.106, h * 0.85, w * 0.713, d * 0.625, h * 0.14, color, w * 0.382, d * 0.332), tz: z - d * 0.146 },
    box(x, z - d * 0.071, h * 0.985, w * 0.06, d * 0.124, h * 0.015, cream),
  ];
}

function cosy(reading: boolean): PackPart[] {
  return [
    disk(0, 0, 0.012, 0.98, 0.98, reading ? 0.041 : 0.099, lilac),
    ...beanbag(-0.107, 0.067, 0.634, 0.682, reading ? 0.36 : 0.95, reading ? teal : blush),
    ...[-0.274, 0.289].map((x,i) => loft(x, -0.278 + i * 0.367, reading ? 0.052 : 0.102, 0.299, 0.267,
      reading ? 0.065 : 0.176, i ? sage : cream, 0.251, 0.229)),
    ...(reading ? [
      disk(0.359, -0.315, 0.026, 0.256, 0.256, 0.031, pine),
      disk(0.359, -0.315, 0.049, 0.026, 0.026, 0.649, ink),
      stroke([0.359, 0.693], [0.27, 0.89], -0.279, 0.049, 0.021, ink),
      stroke([0.27, 0.89], [0.086, 0.961], -0.279, 0.049, 0.021, ink),
      disk(0.075, -0.279, 0.818, 0.271, 0.263, 0.14, sky),
      emitter(disk(0.075, -0.279, 0.792, 0.188, 0.18, 0.036, "#fff0bc")),
      box(0.229, 0.309, 0.052, 0.229, 0.189, 0.015, gold),
      box(0.241, 0.316, 0.067, 0.196, 0.165, 0.019, cream),
    ] : [
      ...evenly(4, -0.272, 0.254, x => loft(x, -0.225, 0.1, 0.166, 0.266, 0.169, x < 0 ? sage : sky, 0.149, 0.243)),
    ]),
  ];
}


function horse(): PackPart[] {
  const rocker = [[-0.448, 0.141], [-0.312, 0.073], [-0.14, 0.047], [0.125, 0.047], [0.319, 0.084], [0.449, 0.155]] satisfies Point[];
  return [
    ...[-0.353, 0.353].flatMap(x => rocker.slice(1).map((p,i) => side(rocker[i]!, p, x, 0.111, 0.064, pine))),
    ...[-0.278, 0.295].map(z => box(0, z, 0.069, 0.745, 0.095, 0.057, birch)),
    ...[-0.225, 0.234].map(x => side([-0.266, 0.094], [-0.162, 0.465], x, 0.116, 0.094, birch)),
    ...[-0.225, 0.234].map(x => side([0.271, 0.109], [0.15, 0.455], x, 0.116, 0.094, birch)),
    across([[-0.348, 0.493], [-0.249, 0.383], [0.111, 0.373], [0.246, 0.508],
      [0.305, 0.677], [0.414, 0.735], [0.396, 0.857], [0.194, 0.894], [0.104, 0.983], [0.068, 0.841],
      [0.076, 0.683], [-0.121, 0.611], [-0.308, 0.61]], 0, 0.473, birch),
    loft(0, -0.148, 0.604, 0.531, 0.295, 0.058, teal, 0.489, 0.263),
    box(0, 0.19, 0.803, 0.928, 0.06, 0.045, pine),
    ...[-0.241, 0.241].map(x => disk(x, 0.303, 0.777, 0.012, 0.044, 0.04, ink, "x")),
    side([-0.298, 0.565], [-0.41, 0.391], 0, 0.188, 0.065, graphiteLeg),
  ];
}

function mat(city: boolean): PackPart[] {
  const blocks = city ? [[-0.279, -0.279], [-0.272, 0.214], [0.259, 0.232], [0.263, -0.263]] : [[-0.273, -0.257], [0.271, 0.245]];
  return [
    box(0, 0, 0.014, 0.993, 0.99, 0.552, sage),
    box(0, 0, 0.565, city ? 0.166 : 0.155, 0.947, 0.18, graphiteLeg),
    box(0, 0.002, 0.565, 0.949, city ? 0.173 : 0.126, 0.18, graphiteLeg),
    ...evenly(9, -0.426, 0.426, z => box(0, z, 0.757, 0.013, 0.04, 0.121, cream)),
    ...evenly(8, -0.437, 0.437, x => box(x, 0.001, 0.759, 0.045, 0.014, 0.118, cream)),
    ...blocks.flatMap(([x,z],i) => [
      box(x!, z!, 0.58, city ? 0.28 : 0.307, city ? 0.277 : 0.279, 0.109, i % 2 ? "#c0c99b" : "#a7bd9b"),
      ...[0.061, -0.061].flatMap((t,j) => [
        box(x! + t, z! - 0.027, 0.696, 0.082, 0.119, 0.115, [coral, sky, lilac, gold][(i+j)%4]!),
        box(x! + t, z! + 0.085, 0.698, 0.034, 0.051, 0.116, cream),
      ]),
    ]),
    ...[0.231, -0.233].map((x,i) => disk(x, -0.333 + i * 0.662, 0.739, 0.081, 0.095, 0.121, "#568b73")),
    ...[-0.47, 0.469].flatMap(t => [
      box(t, 0, 0.578, 0.023, 0.947, 0.219, teal),
      box(0, t, 0.578, 0.93, 0.023, 0.219, teal),
    ]),
  ];
}

function pit(playpen: boolean): PackPart[] {
  const colors = [sky, blush, gold, sage, lilac];
  return playpen ? [
    box(0, 0, 0.008, 0.981, 0.98, 0.098, lilac),
    ...[-0.45, 0.45].flatMap(t => [
      box(t, 0, 0.897, 0.094, 0.979, 0.097, cream),
      box(0, t, 0.897, 0.901, 0.094, 0.097, cream),
      ...evenly(9, -0.407, 0.407, s => [
        box(t, s, 0.098, 0.043, 0.018, 0.81, birch),
        box(s, t, 0.098, 0.018, 0.043, 0.81, birch),
      ]).flat(),
    ]),
    ...[-0.45, 0.45].flatMap(x => [-0.45, 0.45].map(z => box(x,z,0.038,0.083,0.083,0.925,teal))),
    loft(-0.19, 0.213, 0.103, 0.268, 0.258, 0.146, sky, 0.237, 0.221),
    loft(0.21, -0.134, 0.103, 0.151, 0.137, 0.173, gold, 0.113, 0.097),
  ] : [
    disk(0, 0, 0.012, 0.982, 0.982, 0.257, lilac),
    ...evenly(16, 0, 15, i => {
      const a = i * Math.PI / 8;
      return { ...box(Math.cos(a) * 0.433, Math.sin(a) * 0.433, 0.153, 0.102, 0.177, 0.756, lilac), rot: a * 180 / Math.PI };
    }),
    ...[0.17, 0.334].flatMap((r, row) => evenly(13, 0, 12, i => {
      const a = (i + row * 0.47) * 2 * Math.PI / 13;
      const x = r * Math.cos(a);
      const z = r * Math.sin(a);
      const color = colors[(i + 2 * row) % colors.length]!;
      const y = 0.247 + (i % 3) * 0.064;
      return [disk(x,z,y,0.114,0.114,0.165,color), disk(x,z,y+0.151,0.079,0.079,0.061,color)];
    }).flat()),
  ];
}

function climbingTriangle(ramp: boolean): PackPart[] {
  const peak: Point = [ramp ? -0.224 : 0, 0.96];
  const rear: Point = [ramp ? -0.452 : -0.438, 0.056];
  const front: Point = [ramp ? 0.031 : 0.438, 0.056];
  const at = (p: Point, t: number): Point => [peak[0] + (p[0] - peak[0]) * t, peak[1] + (p[1] - peak[1]) * t];
  return [
    ...[-0.433, 0.433].flatMap(x => [
      side(rear, peak, x, 0.07, 0.091, birch),
      side(peak, front, x, 0.07, 0.091, birch),
      box(x, rear[0], 0.021, 0.109, 0.086, 0.058, pine),
      box(x, front[0], 0.021, 0.109, 0.086, 0.058, pine),
    ]),
    ...evenly(6, 0.139, 0.866, t => [at(rear,t),at(front,t)].map(([z,y]) =>
      disk(0,z,y - 0.022,0.896,0.046,0.045,maple,"x"))).flat(),
    disk(0, peak[0], 0.934, 0.928, 0.071, 0.059, pine, "x"),
    ...(ramp ? [
      side([-0.163, 0.809], [0.446, 0.075], 0, 0.766, 0.087, birch),
      ...evenly(5, 0.149, 0.845, (t,i) => box((i%2 ? 1 : -1)*0.168, -0.163+0.609*t, 0.855-0.734*t, 0.22, 0.066, 0.064, [sage, coral, sky, gold, lilac][i]!)),
      ...[-0.351, 0.351].map(x => side([-0.163, 0.836], [0.453, 0.105], x, 0.072, 0.089, pine)),
    ] : []),
  ];
}

function playSlide(): PackPart[] {
  return [
    ...[-0.411, 0.411].flatMap(x => [
      side([-0.443, 0.063], [-0.237, 0.932], x, 0.069, 0.078, pine),
      box(x, -0.168, 0.04, 0.11, 0.092, 0.919, birch),
      side([-0.238, 0.968], [-0.039, 0.946], x, 0.084, 0.047, teal),
    ]),
    ...evenly(5, 0.169, 0.723, (y,i) => box(0, -0.408 + i * 0.043, y, 0.87, 0.095, 0.051, maple)),
    box(0, -0.15, 0.765, 0.949, 0.222, 0.066, maple),
    ...slide(0, 0.904, 0.817, -0.039, 0.467),
  ];
}

function wallClimb(): PackPart[] {
  return [
    box(0, -0.371, 0.013, 0.986, 0.202, 0.986, birch),
    ...[-0.461, 0.461].map(x => box(x, -0.255, 0.08, 0.072, 0.115, 0.872, pine)),
    ...evenly(15, 0.108, 0.916, (y,i) => {
      const x = [-0.344, 0.159, -0.103, 0.339, 0.021][i % 5]!;
      const colors = [coral, sage, sky, gold, lilac];
      return { ...loft(x, -0.221, y, 0.143, 0.149, 0.046, colors[i % 5]!, 0.11, 0.11), rot: (i % 3 - 1) * 21 };
    }),
    loft(0, 0.157, 0, 0.988, 0.667, 0.061, sky, 0.926, 0.611),
    ...[-0.23, 0.23].map(x => box(x, 0.157, 0.061, 0.017, 0.571, 0.005, pale)),
  ];
}

function moon(): PackPart[] {
  const shape: Point[] = [[0.227, 0.963], [0.035, 0.947], [-0.185, 0.865], [-0.342, 0.703], [-0.389, 0.516],
    [-0.358, 0.323], [-0.243, 0.157], [-0.076, 0.094], [0.132, 0.11], [0.301, 0.224], [0.386, 0.363],
    [0.187, 0.289], [0.016, 0.337], [-0.105, 0.475], [-0.132, 0.637], [-0.073, 0.771], [0.053, 0.885]];
  return [
    box(0, 0, 0, 0.831, 0.875, 0.099, birch),
    outline(shape, -0.021, 0.701, cream),
    emitter(outline(shape, 0.329, 0.08, "#ffe8a6")),
  ];
}

function cloud(): PackPart[] {
  return [
    outline([[-0.46, 0.249], [-0.396, 0.559], [-0.292, 0.574], [-0.222, 0.795], [-0.118, 0.868],
      [-0.006, 0.852], [0.112, 0.995], [0.249, 0.938], [0.321, 0.74], [0.437, 0.671],
      [0.482, 0.434], [0.419, 0.184], [0.286, 0.082], [-0.273, 0.083], [-0.397, 0.146]],
    -0.064, 0.74, "#bccacc"),
    emitter(outline([[-0.431, 0.25], [-0.384, 0.518], [-0.272, 0.539], [-0.199, 0.752], [-0.097, 0.811],
      [0.014, 0.814], [0.115, 0.951], [0.226, 0.894], [0.308, 0.691], [0.406, 0.621],
      [0.449, 0.432], [0.392, 0.215], [0.27, 0.126], [-0.273, 0.129], [-0.375, 0.183]], 0.329, 0.113, "#e5f2ee")),
  ];
}

function projector(): PackPart[] {
  return [
    disk(0, 0, 0.006, 0.978, 0.978, 0.311, ink),
    disk(0, 0, 0.3, 0.996, 0.996, 0.124, lilac),
    ...evenly(5, 0.421, 0.829, (y,i) => disk(0, 0, y, 0.934 - i * 0.128, 0.934 - i * 0.128, 0.108, sky)),
    ...evenly(7, 0, 6, i => {
      const angle = i * 2 * Math.PI / 7;
      return emitter(disk(Math.cos(angle)*0.254,Math.sin(angle)*0.254,0.789,0.093,0.093,0.071,i%2 ? "#e6ceff" : "#b2e8ff"));
    }),
    emitter(disk(0, 0, 0.928, 0.201, 0.201, 0.069, "#ffe9b7")),
    box(0.274, 0.368, 0.224, 0.089, 0.071, 0.079, pale),
  ];
}

function balloon(): PackPart[] {
  const bands = [0.311, 0.527, 0.754, 0.946, 0.985, 0.916, 0.757, 0.503, 0.259];
  return [
    disk(0, 0, 0.964, 0.276, 0.276, 0.033, pine),
    disk(0, 0, 0.737, 0.039, 0.039, 0.231, graphiteLeg),
    ...bands.map((d,i) => disk(0, 0, 0.278 + i * 0.055, d, d, 0.057, [blush, cream, sky][i % 3]!)),
    ...[-0.119, 0.119].flatMap(x => [-0.119, 0.119].map(z => box(x, z, 0.132, 0.023, 0.026, 0.16, pine))),
    loft(0, 0, 0.018, 0.286, 0.278, 0.118, birch, 0.348, 0.329),
    box(0, 0, 0.127, 0.371, 0.364, 0.032, pine),
    emitter(disk(0, 0, 0.157, 0.172, 0.172, 0.131, "#ffe6b4")),
  ];
}

function camera(x: number, scale: number): PackPart[] {
  return [
    disk(x, 0, 0.009, scale * 0.902, 0.928, 0.119, ink),
    box(x, -0.056, 0.087, scale * 0.213, 0.238, 0.33, sky),
    loft(x, -0.063, 0.392, scale * 0.848, 0.715, 0.488, cream, scale * 0.744, 0.638),
    disk(x, 0.309, 0.497, scale * 0.619, 0.193, 0.344, dark, "z"),
    disk(x, 0.415, 0.554, scale * 0.319, 0.09, 0.231, "#456978", "z"),
    disk(x, 0.465, 0.604, scale * 0.138, 0.03, 0.107, "#87b8c5", "z"),
    signal(x + scale * 0.250, 0.379, 0.492, scale * 0.098, 0.059),
    disk(x, -0.043, 0.858, scale * 0.443, 0.428, 0.113, cream),
  ];
}

function babyMonitor(parent: boolean): PackPart[] {
  return parent ? [
    ...camera(-0.3, 0.359),
    box(0.186, -0.035, 0.023, 0.619, 0.876, 0.126, ink),
    loft(0.186, -0.057, 0.134, 0.628, 0.763, 0.799, cream, 0.581, 0.69),
    box(0.186, 0.338, 0.352, 0.498, 0.151, 0.45, ink),
    box(0.186, 0.423, 0.415, 0.434, 0.022, 0.324, "#618890"),
    ...[-0.123, 0.035, 0.19].map(x => disk(0.187+x, 0.416, 0.197, 0.062, 0.032, 0.082, sky, "z")),
    signal(0.356, 0.435, 0.318, 0.061, 0.026),
  ] : camera(0, 1);
}

function airPurifier(): PackPart[] {
  return [
    disk(0, 0, 0.012, 0.9, 0.9, 0.062, ink),
    disk(0, 0, 0.069, 0.97, 0.97, 0.721, cream),
    disk(0, 0, 0.781, 0.921, 0.921, 0.142, sky),
    disk(0, 0, 0.915, 0.852, 0.852, 0.083, ink),
    ...evenly(10, -0.279, 0.281, x => box(x, -0.05, 0.998, 0.019, 0.455, 0.002, pale)),
    ...evenly(20, 0, 19, i => {
      const a = i * Math.PI / 10;
      return evenly(8, 0.16, 0.43, y => disk(Math.cos(a) * 0.477, Math.sin(a) * 0.477, y, 0.034, 0.034, 0.014, graphiteLeg));
    }).flat(),
    box(0, 0.479, 0.566, 0.347, 0.027, 0.183, ink),
    { ...box(-0.058, 0.496, 0.589, 0.088, 0.009, 0.136, teal), bind: { slot: "filter", kind: "level" } },
    signal(0.099, 0.491, 0.663, 0.08, 0.03),
  ];
}

export const openKids: readonly PackItem[] = [
  kids("loft_slide", ["Cama alta con tobogán", "Loft bed with slide", "Hochbett mit Rutsche"], [1.1, 3, 1.9], "bed", slideBed()),
  kids("teepee", ["Tipi infantil de tela", "Fabric play teepee", "Kinder-Tipi aus Stoff"], [1.3, 1.3, 1.8], "kids", tent(false)),
  kids("play_kitchen", ["Cocinita de juguete", "Toy kitchen", "Spielküche"], [0.9, 0.35, 0.95], "kids", playKitchen()),
  kids("desk", ["Escritorio infantil con cajón", "Kids desk with drawer", "Kinderschreibtisch mit Schublade"], [1, 0.95, 0.9], "office", desk(false), surface),
  kids("toy_shelf", ["Estante de juguetes con cajas", "Toy shelf with bins", "Spielzeugregal mit Boxen"], [1.2, 0.35, 0.8], "storage", cubeShelf(3, true), surface),
  kids("cosy", ["Rincón de almohadones", "Cosy cushion corner", "Kuschelecke mit Kissen"], [1.4, 1.4, 0.55], "kids", cosy(false)),
  kids("horse", ["Caballito mecedor de madera", "Wooden rocking horse", "Schaukelpferd aus Holz"], [0.35, 0.95, 0.75], "kids", horse()),
  kids("road_rug", ["Alfombra de juego con caminos", "Road play rug", "Spielteppich mit Straßen"], [2, 1.5, 0.02], "deco", mat(false)),
  kids("table_rect", ["Mesa infantil con dos sillas", "Kids table and two chairs", "Kindertisch mit zwei Stühlen"], [0.8, 1.2, 0.65], "table", table(false)),
  kids("moon", ["Luz nocturna de luna", "Moon night light", "Mond-Nachtlicht"], [0.22, 0.12, 0.22], "lamp", moon(), tableLamp),
  kids("ball_pit", ["Pelotero redondo", "Round ball pit", "Rundes Bällebad"], [1.2, 1.2, 0.45], "kids", pit(false)),
  kids("house_bed", ["Cama casita de madera", "Timber house bed", "Hausbett aus Holz"], [1, 2.05, 1.7], "bed", juniorBed(true, false)),
  kids("baby_camera", ["Cámara de monitor para bebé", "Baby monitor camera", "Babymonitor-Kamera"], [0.1, 0.1, 0.16], "tech", babyMonitor(false),
    { mount: "surface", slots: [activity] }),
  kids("projector", ["Proyector nocturno de estrellas", "Star night projector", "Sternenprojektor"], [0.16, 0.16, 0.14], "lamp", projector(), tableLamp),
  kids("crib", ["Cuna de bebé", "Baby cot", "Babybett mit Gitter"], [0.75, 1.3, 0.95], "bed", crib(false)),
  kids("changing_table", ["Cambiador con estantes", "Changing table with shelves", "Wickeltisch mit Ablagen"], [0.9, 0.55, 1], "storage", changing(false)),
  kids("wardrobe", ["Armario infantil de dos puertas", "Two-door children's wardrobe", "Zweitüriger Kinderschrank"], [1, 0.5, 1.6], "storage", wardrobe("regular"), { slots: [contact] }),
  kids("toy_bins", ["Conjunto de tres cajas de juguetes", "Three toy boxes", "Drei Spielzeugboxen"], [1.2, 0.4, 0.4], "storage", [
    ...[-0.328, 0, 0.328].flatMap((x,i) => [
      ...toyBin(x, 0.014, 0.03, 0.316, 0.937, 0.832, [lilac, sage, blush][i]!),
      disk(x - 0.017, -0.076, 0.49, 0.148, 0.273, 0.238, [gold, coral, sky][i]!),
    ]),
  ]),
  kids("loft_desk_left", ["Cama alta con escritorio y escalera izquierda", "Loft bed with desk and left ladder", "Hochbett mit Schreibtisch und Leiter links"], [2.08, 1.05, 1.9],
    "bed", stackedBed("desk", false)),
  kids("loft_desk_right", ["Cama alta con escritorio y escalera derecha", "Loft bed with desk and right ladder", "Hochbett mit Schreibtisch und Leiter rechts"], [2.08, 1.05, 1.9],
    "bed", stackedBed("desk", true)),
  kids("loft_den_left", ["Cama alta con rincón de juegos y escalera izquierda", "Loft play bed with left ladder", "Spiel-Hochbett mit Leiter links"], [2.08, 1.05, 1.9],
    "bed", stackedBed("den", false)),
  kids("loft_den_right", ["Cama alta con rincón de juegos y escalera derecha", "Loft play bed with right ladder", "Spiel-Hochbett mit Leiter rechts"], [2.08, 1.05, 1.9],
    "bed", stackedBed("den", true)),
  kids("bunk_left", ["Cucheta con escalera izquierda", "Bunk bed with left ladder", "Etagenbett mit Leiter links"], [2.08, 1.05, 1.65], "bed", stackedBed("bunk", false)),
  kids("bunk_right", ["Cucheta con escalera derecha", "Bunk bed with right ladder", "Etagenbett mit Leiter rechts"], [2.08, 1.05, 1.65], "bed", stackedBed("bunk", true)),
  kids("bed_70", ["Cama infantil de 70 × 140", "70 × 140 junior bed", "Juniorbett 70 × 140"], [0.78, 1.48, 0.62], "bed", juniorBed(false, true)),
  kids("bed_90", ["Cama infantil de 90 × 200", "90 × 200 children's bed", "Kinderbett 90 × 200"], [0.98, 2.08, 0.75], "bed", juniorBed(false, false)),
  kids("bedside_crib", ["Cuna colecho", "Bedside crib", "Beistellbett"], [0.55, 0.9, 0.8], "bed", crib(true)),
  kids("changing_dresser", ["Cómoda cambiador de 120 cm", "120 cm changing dresser", "120-cm-Wickelkommode"], [1.2, 0.55, 1], "storage", changing(true)),
  kids("wardrobe_house", ["Armario infantil tipo casita", "Little house wardrobe", "Schrank im Häuschenstil"], [0.65, 0.45, 1.55], "storage", wardrobe("house")),
  kids("wardrobe_wide", ["Armario infantil de 150 cm", "150 cm children's wardrobe", "150-cm-Kinderschrank"], [1.5, 0.55, 1.85], "storage", wardrobe("wide")),
  kids("cube_2", ["Estante cúbico pastel de 2 × 2", "2 × 2 pastel cube shelf", "Pastell-Würfelregal 2 × 2"], [0.78, 0.39, 0.78], "storage",
    cubeShelf(2, false), surface),
  kids("cube_4", ["Estante cúbico pastel de 4 × 2", "4 × 2 pastel cube shelf", "Pastell-Würfelregal 4 × 2"], [1.47, 0.39, 0.78], "storage",
    cubeShelf(4, false), surface),
  kids("chest", ["Baúl de juguetes con tapa", "Toy chest with lid", "Spielzeugtruhe mit Deckel"], [0.8, 0.45, 0.5], "storage", toyChest(), { slots: [contact] }),
  kids("table_round", ["Mesa infantil redonda con cuatro banquitos", "Round kids table with four stools", "Runder Kindertisch mit vier Hockern"], [1.1, 1.1, 0.52], "table", table(true)),
  kids("beanbag", ["Puf infantil", "Kids beanbag", "Kinder-Sitzsack"], [0.65, 0.65, 0.55], "seating", beanbag(0, 0, 0.98, 0.968, 1, lilac)),
  kids("desk_growing", ["Escritorio infantil regulable en altura", "Height-adjustable kids desk", "Höhenverstellbarer Kinderschreibtisch"], [0.9, 0.62, 0.78], "office", desk(true), surface),
  kids("book_display", ["Biblioteca frontal infantil", "Front-facing children's bookshelf", "Frontales Kinder-Bücherregal"], [0.8, 0.3, 1], "storage", [
    ...[-0.448, 0.448].map(x => box(x, 0, 0, 0.097, 0.971, 0.977, birch)),
    box(0, -0.404, 0.039, 0.893, 0.158, 0.943, pine),
    ...[0.148, 0.388, 0.631].flatMap((y,row) => [
      box(0, 0.013, y, 0.904, 0.932, 0.047, maple),
      box(0, 0.439, y + 0.045, 0.89, 0.122, 0.073, sage),
      ...evenly(4, -0.323, 0.319, (x,i) => [
        box(x, 0.219, y + 0.049, 0.169, 0.12, 0.149 + 0.017*(i%2), [blush, teal, sky, gold][(i+row)%4]!),
        box(x, 0.285, y + 0.13, 0.099, 0.015, 0.032, cream),
      ]).flat(),
    ]),
    box(0, -0.011, 0.947, 0.978, 0.976, 0.051, maple),
  ]),
  kids("reading", ["Rincón de lectura con lámpara de arco", "Reading corner with arc lamp", "Leseecke mit Bogenlampe"], [1.2, 1.2, 1.6], "kids", cosy(true), { light: "floor" }),
  kids("play_tent", ["Carpa de juegos tipo casita", "Play tent house", "Spielzelt als Häuschen"], [1, 1.4, 1.25], "kids", tent(true)),
  kids("triangle", ["Triángulo de trepa", "Climbing triangle", "Kletterdreieck"], [0.8, 0.9, 0.75], "kids", climbingTriangle(false)),
  kids("triangle_ramp", ["Triángulo de trepa con rampa", "Climbing triangle with ramp", "Kletterdreieck mit Rampe"], [0.8, 1.75, 0.75], "kids", climbingTriangle(true)),
  kids("slide", ["Tobogán de interior", "Indoor slide", "Indoor-Rutsche"], [0.55, 1.7, 1.05], "kids", playSlide()),
  kids("climb_wall", ["Pared de escalada con colchoneta", "Climbing wall with mat", "Kletterwand mit Matte"], [1.2, 0.9, 2.2], "kids", wallClimb()),
  kids("playpen", ["Corralito cuadrado", "Square playpen", "Quadratischer Laufstall"], [1, 1, 0.75], "kids", pit(true)),
  kids("city_rug", ["Alfombra de ciudad de 300 × 200", "300 × 200 city play rug", "Stadt-Spielteppich 300 × 200"], [3, 2, 0.02], "deco", mat(true)),
  kids("cloud", ["Luz nocturna de nube", "Cloud night light", "Wolken-Nachtlicht"], [0.32, 0.06, 0.2], "lamp", cloud(), { mount: "wall", wall_y: 1.25, light: "wall" }),
  kids("balloon", ["Lámpara colgante de globo aerostático", "Hot-air balloon pendant", "Heißluftballon-Pendelleuchte"], [0.34, 0.34, 0.75],
    "lamp", balloon(), { mount: "ceiling", light: "pendant" }),
  kids("baby_monitor", ["Monitor para bebé con unidad receptora", "Baby monitor with parent unit", "Babymonitor mit Elterneinheit"], [0.3, 0.14, 0.18],
    "tech", babyMonitor(true), { mount: "surface", slots: [activity] }),
  kids("purifier", ["Purificador de aire con indicador de filtro", "Air purifier with filter gauge", "Luftreiniger mit Filteranzeige"], [0.3, 0.3, 0.62],
    "household", airPurifier(), { slots: [activity, filter] }),
];
