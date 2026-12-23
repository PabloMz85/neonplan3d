import type { PackSlot, PartBind } from "./live-parts.ts";
import { box, disk, outline, stroke, type Point } from "./open-shapes.ts";
import type { PackItem, PackPart } from "./packs.ts";

const olive = "#6c8269";
const moss = "#5b8967";
const leaf = "#83a36c";
const sage = "#a0b38b";
const clay = "#c17e62";
const pine = "#b78456";
const oak = "#d1a878";
const lightWood = "#dec29e";
const sand = "#e7d9ba";
const cream = "#e4e6d9";
const graphite = "#344550";
const iron = "#536773";
const zinc = "#9baeb1";
const teal = "#6ca9a2";
const dark = "#273640";
const charcoalColor = "#263941";
const soil = "#665547";

function balcony(
  id: string, [es, en, de]: [string, string, string], size: PackItem["size"], group: string, parts: PackPart[],
  options: Pick<PackItem, "room" | "mount" | "wall_y" | "surface" | "light" | "slots"> = {},
): PackItem {
  return {
    id: `pablomz.open_balcony_${id}`, name: { es, en, de }, size, group,
    room: ["balcony", "garden"], mount: "floor", tags: ["balcón abierto", "espacios pequeños", "open balcony", "offener balkon"],
    electric: !!(options.light || options.slots?.length), parts, ...options,
  };
}

function evenly<T>(count: number, from: number, to: number, at: (position: number, index: number) => T): T[] {
  return Array.from({ length: count }, (_, i) => at(from + (to - from) * i / (count - 1), i));
}

function loft(x: number, z: number, y: number, w: number, d: number, h: number, color: string, tw: number, td: number): PackPart {
  return { ...box(x, z, y, w, d, h, color), shape: "loft", tw, td };
}

function side(from: Point, to: Point, x: number, width: number, thickness: number, color: string): PackPart {
  const part = stroke(from, to, 0, width, thickness, color);
  return { ...part, axis: "x", x, z: part.x, w: part.d, d: part.w };
}

function bound(parts: PackPart[], bind: PartBind): PackPart[] {
  return parts.map(part => ({ ...part, bind }));
}

type Vertex = [number, number, number];
type Triangle = [Vertex, Vertex, Vertex];

function surface(faces: Triangle[], color: string): PackPart {
  // Flat fabric and panel glazing are visible from either side. Use a single pack mesh per colour.
  let verts = "";
  let indices = "";
  const word = (n: number) => String.fromCharCode(n & 255, n >>> 8);
  let index = 0;
  for (const tri of faces) {
    for (const [x, y, z] of tri) {
      for (const value of [x + 0.5, y, z + 0.5]) verts += word(Math.round(value * 65535));
    }
    for (const corner of [0, 1, 2, 0, 2, 1]) indices += word(index + corner);
    index += 3;
  }
  return { ...box(0, 0, 0, 1, 1, 1, color), shape: "mesh", mesh: { v: btoa(verts), i: btoa(indices) } };
}

function slanted(near: number, far: number, bottom: number, top: number, x0: number, x1: number): Triangle[] {
  const a: Vertex = [x0, bottom, near];
  const b: Vertex = [x1, bottom, near];
  const c: Vertex = [x1, top, far];
  const d: Vertex = [x0, top, far];
  return [[a, b, c], [a, c, d]];
}

const activity: PackSlot = {
  id: "activity", name: { es: "Estado del equipo", en: "Equipment status", de: "Gerätestatus" },
  domains: ["binary_sensor", "sensor", "switch", "input_boolean"],
};
const heating: PackSlot = {
  ...activity, id: "heater", name: { es: "Estado de calefacción", en: "Heater state", de: "Heizstatus" },
};
const charge: PackSlot = {
  id: "charge", name: { es: "Carga de la batería (%)", en: "Battery charge (%)", de: "Batterieladung (%)" },
  domains: ["sensor", "number", "input_number"],
};
const production: PackSlot = {
  ...activity, id: "production", name: { es: "Estado o potencia de generación", en: "Generation state or power", de: "Erzeugungsstatus oder Leistung" },
};
const contact: PackSlot = {
  id: "contact", name: { es: "Contacto de la puerta", en: "Door contact", de: "Türkontakt" },
  domains: ["binary_sensor", "input_boolean"],
};
const extension: PackSlot = {
  id: "extension", name: { es: "Mesa extendida", en: "Table extended", de: "Tisch ausgezogen" },
  domains: ["binary_sensor", "input_boolean"],
};

function indicator(x: number, z: number, y: number, w: number, h: number, slot = "activity"): PackPart {
  return { ...box(x, z, y, w, 0.014, h, teal), bind: { slot, kind: "blink" } };
}

const top = { surface: true };
const wall = { mount: "wall" } as const;
const inside = { room: ["living", "bedroom", "office"] };
const kitchen = { room: ["kitchen", "living"] };

function table(round: boolean): PackPart[] {
  const deck = round ? disk(0, 0, 0.917, 0.994, 0.994, 0.075, oak) : box(0, 0, 0.915, 0.996, 0.985, 0.084, oak);
  return [
    ...[-0.331, 0.331].flatMap(x => [
      side([-0.384, 0.021], [0.218, 0.938], x, 0.068, 0.042, graphite),
      side([0.384, 0.021], [-0.218, 0.938], x, 0.068, 0.042, iron),
      disk(x, 0, 0.449, 0.087, 0.094, 0.076, zinc),
    ]),
    ...[-0.371, 0.371].map(z => box(0, z, 0.006, 0.838, 0.109, 0.041, graphite)),
    deck,
    ...evenly(6, -0.317, 0.317, x => box(x, 0, 0.991, 0.009, round ? Math.sqrt(0.9 - (x * 2) ** 2) : 0.973, 0.009, pine)),
  ];
}

function chair(): PackPart[] {
  return [
    ...[-0.411, 0.411].flatMap(x => [
      side([-0.42, 0.019], [0.302, 0.55], x, 0.075, 0.038, iron),
      side([0.404, 0.019], [-0.276, 0.563], x, 0.075, 0.038, graphite),
      side([-0.267, 0.501], [-0.431, 0.98], x, 0.075, 0.05, graphite),
    ]),
    box(0, 0.032, 0.508, 0.889, 0.682, 0.06, pine),
    ...evenly(6, -0.241, 0.295, z => box(0, z, 0.564, 0.887, 0.073, 0.032, oak)),
    ...evenly(4, 0.648, 0.922, (y, i) => box(0, -0.32 - i * 0.031, y, 0.875, 0.083, 0.047, oak)),
  ];
}

function bistro(): PackPart[] {
  const resized = (p: PackPart, dx: number, sx: number, sz: number, sy: number): PackPart => ({
    ...p, x: dx + p.x * sx, z: p.z * sz, y: p.y * sy, w: p.w * sx, d: p.d * sz, h: p.h * sy,
    ...(p.tw ? { tw: p.tw * sx } : {}), ...(p.td ? { td: p.td * sz } : {}),
  });
  return [
    ...table(true).map(p => resized(p, 0, 0.38, 0.975, 0.89)),
    ...[-0.343, 0.343].flatMap(x => chair().map(p => resized(p, x, 0.286, 0.824, 1))),
  ];
}

function bench(): PackPart[] {
  return [
    ...[-0.419, 0.419].flatMap(x => [
      box(x, 0.341, 0.02, 0.062, 0.112, 0.712, graphite),
      side([-0.372, 0.015], [-0.437, 0.959], x, 0.059, 0.048, graphite),
      box(x, -0.021, 0.71, 0.096, 0.836, 0.047, pine),
      box(x, 0.033, 0.438, 0.062, 0.863, 0.061, graphite),
    ]),
    ...evenly(8, -0.306, 0.375, z => box(0, z, 0.492, 0.948, 0.076, 0.06, oak)),
    ...evenly(5, 0.587, 0.935, (y, i) => box(0, -0.349 - i * 0.019, y, 0.907, 0.066, 0.046, oak)),
    ...[-0.443, 0.443].map(x => box(x, -0.048, 0.051, 0.113, 0.76, 0.048, graphite)),
  ];
}

function lounging(kind: "linear" | "corner" | "compact"): PackPart[] {
  const corner = kind === "corner";
  const indoor = kind === "compact";
  const span = corner ? 0.472 : 0.92;
  const z = corner ? -0.22 : 0.009;
  const structure = indoor ? "#867b76" : graphite;
  const fabric = indoor ? "#9ba7ae" : "#c2ccc1";
  const cushion = indoor ? "#c1c6c2" : sand;
  return [
    ...[-0.399, 0.399].flatMap(x => [z - span * 0.398, z + span * 0.398].map(t => box(x, t, 0, 0.079, 0.091, 0.22, structure))),
    box(0, z, 0.184, 0.994, span, 0.202, indoor ? structure : oak),
    box(0, z - span * 0.405, 0.335, 0.955, span * 0.184, 0.659, structure),
    ...[-0.457, 0.457].map(x => box(x, z, 0.361, 0.079, span * 0.98, 0.337, indoor ? structure : oak)),
    ...[-0.222, 0.222].flatMap(x => [
      loft(x, z + span * 0.11, 0.372, 0.409, span * 0.76, 0.18, fabric, 0.376, span * 0.685),
      loft(x, z - span * 0.31, 0.527, 0.401, span * 0.21, 0.435, fabric, 0.364, span * 0.18),
    ]),
    { ...loft(-0.299, z - span * 0.208, 0.548, 0.204, span * 0.16, 0.267, cushion, 0.179, span * 0.136), rot: -12 },
    ...(corner ? [
      box(-0.263, 0.257, 0.183, 0.46, 0.465, 0.202, oak),
      box(-0.457, 0.251, 0.363, 0.077, 0.457, 0.552, structure),
      box(-0.399, 0.388, 0.005, 0.081, 0.102, 0.224, structure),
      loft(-0.237, 0.256, 0.372, 0.393, 0.427, 0.18, fabric, 0.369, 0.403),
      box(-0.393, 0.281, 0.541, 0.107, 0.341, 0.351, fabric),
    ] : [
      box(0.219, z - span * 0.233, 0.552, 0.195, span * 0.148, 0.247, indoor ? teal : olive),
    ]),
  ];
}

function ledge(kind: "wall" | "railing" | "desk"): PackPart[] {
  const rail = kind === "railing";
  const desk = kind === "desk";
  return [
    box(0, -0.435, rail ? 0.114 : 0.124, 0.992, 0.127, 0.768, graphite),
    loft(0, 0.032, rail ? 0.775 : 0.891, 0.997, 0.934, rail ? 0.221 : 0.108, desk ? lightWood : oak, 0.972, 0.918),
    ...[-0.351, 0.351].flatMap(x => [
      side([-0.382, rail ? 0.198 : 0.364], [0.366, rail ? 0.773 : 0.892], x, 0.073, 0.065, iron),
      box(x, -0.451, rail ? 0.154 : 0.265, 0.118, 0.093, rail ? 0.732 : 0.595, iron),
    ]),
    ...(desk ? [
      box(0, -0.343, 0.814, 0.751, 0.137, 0.086, pine),
      box(0.274, -0.178, 0.997, 0.252, 0.482, 0.003, "#638b80"),
    ] : evenly(5, -0.293, 0.293, x => box(x, 0.022, 0.995, 0.011, 0.867, 0.005, pine))),
  ];
}

function foliage(x: number, z: number, y: number, w: number, h: number, flower: boolean): PackPart[] {
  return [-1, 0, 1].flatMap((t, i) => {
    const tip = y + h * (t === 0 ? 1 : 0.81);
    const bend = x + w * t * 0.302;
    const color = [moss, leaf, sage][i]!;
    return [
      outline([[x - w * 0.08, y], [x + w * 0.073, y], [bend + w * 0.113, tip - h * 0.206],
        [bend, tip], [bend - w * 0.134, tip - h * 0.229]], z + i * 0.013, 0.089, color),
      ...(flower && i === 1 ? [disk(bend, z + 0.078, tip - h * 0.098, w * 0.322, 0.164, h * 0.155,
        x < 0 ? "#dd8f8e" : "#f2c676", "z")] : []),
    ];
  });
}

function planter(x: number, z: number, y: number, w: number, d: number, h: number, color: string): PackPart[] {
  return [
    loft(x, z, y, w * 0.823, d * 0.786, h, color, w, d),
    box(x, z, y + h * 0.88, w, d, h * 0.129, color),
    box(x, z, y + h * 0.989, w * 0.9, d * 0.813, 0.011, soil),
  ];
}

function railPlanter(count: number, color: string): PackPart[] {
  return [
    ...planter(0, 0.081, 0.127, 0.985, 0.797, 0.435, color),
    ...[-0.369, 0.369].flatMap(x => [
      box(x, -0.263, 0.144, 0.077, 0.129, 0.641, graphite),
      box(x, -0.378, 0.754, 0.078, 0.233, 0.072, graphite),
      box(x, -0.465, 0.597, 0.078, 0.051, 0.191, graphite),
    ]),
    ...evenly(count, -0.347, 0.347, (x, i) => foliage(x, 0.038 + (i % 2) * 0.182, 0.566, 0.296,
      0.322 + (i % 3) * 0.029, i % 2 === 0)).flat(),
  ];
}

function verticalGarden(raised: boolean): PackPart[] {
  if (raised) return [
    ...[-0.394, 0.394].flatMap(x => [-0.338, 0.338].map(z => box(x, z, 0, 0.087, 0.134, 0.617, graphite))),
    box(0, 0, 0.171, 0.894, 0.826, 0.048, oak),
    ...planter(0, 0.02, 0.476, 0.98, 0.923, 0.213, oak),
    ...evenly(5, -0.348, 0.348, (x, i) => foliage(x, i % 2 ? -0.113 : 0.158, 0.698, 0.299, 0.232 + i % 3 * 0.022, i % 2 === 0)).flat(),
  ];
  return [
    ...[-0.441, 0.441].map(x => box(x, -0.362, 0.021, 0.067, 0.204, 0.959, graphite)),
    ...evenly(11, 0.096, 0.936, y => box(0, -0.31, y, 0.918, 0.136, 0.043, pine)),
    ...[0.128, 0.391, 0.654].flatMap((y, row) => [-0.219, 0.221].flatMap((x, i) => [
      ...planter(x, 0.071, y, 0.397, 0.813, 0.132, row % 2 ? clay : oak),
      ...foliage(x, 0.139, y + 0.143, 0.43, 0.117 + i * 0.034, i === 1),
    ])),
  ];
}

function greenhouse(): PackPart[] {
  const degree = { slot: "contact", kind: "open", hinge: "left", amount: 93 } as const;
  return [
    box(0, 0, 0.026, 0.98, 0.949, 0.041, oak),
    ...[-0.459, 0.459].flatMap(x => [-0.419, 0.417].map(z => box(x, z, 0.055, 0.043, 0.074, 0.815, graphite))),
    ...[0.326, 0.591, 0.839].flatMap(y => [
      box(0, -0.428, y, 0.942, 0.061, 0.024, graphite),
      ...[-0.452, 0.452].map(x => box(x, 0, y, 0.044, 0.904, 0.024, graphite)),
      ...(y < 0.8 ? evenly(7, -0.39, 0.39, x => box(x, -0.004, y - 0.021, 0.027, 0.907, 0.018, zinc)) : []),
    ]),
    ...[-0.452, 0.452].flatMap(x => [
      side([-0.452, 0.844], [0, 0.979], x, 0.047, 0.043, graphite),
      side([0, 0.979], [0.453, 0.844], x, 0.047, 0.043, graphite),
    ]),
    box(0, 0, 0.949, 0.964, 0.044, 0.048, zinc),
    surface(slanted(-0.434, 0, 0.856, 0.974, -0.442, 0.442), "#96b7b2"),
    surface(slanted(0.434, 0, 0.856, 0.974, -0.442, 0.442), "#b6cac3"),
    ...[0.067, 0.329, 0.592].flatMap((y, row) => [-0.239, 0.17].flatMap(x => [
      ...planter(x, 0.034, y, 0.26, 0.44, 0.079, row === 0 ? oak : clay),
      ...foliage(x, 0.011, y + 0.095, 0.298, 0.11, row === 2),
    ])),
    ...bound([
      ...[-0.417, 0.418].map(x => box(x, 0.431, 0.081, 0.038, 0.039, 0.747, graphite)),
      ...[0.074, 0.447, 0.808].map(y => box(0, 0.435, y, 0.871, 0.047, 0.022, graphite)),
      stroke([-0.391, 0.146], [0.37, 0.796], 0.44, 0.012, 0.015, "#aac3bb"),
      box(0.359, 0.466, 0.469, 0.041, 0.031, 0.116, zinc),
    ], degree),
  ];
}

function solar(count: number, tilt: boolean): PackPart[] {
  const panel = 0.96 / count;
  if (tilt) {
    const near = 0.394;
    const far = -0.371;
    const bottom = 0.207;
    const top = 0.856;
    const rows = 4;
    const rowZ = (i: number) => near + (far - near) * i / rows;
    const rowY = (i: number) => bottom + (top - bottom) * i / rows;
    return [
      ...[-0.424, 0.424].flatMap(x => [
        box(x, 0.038, 0, 0.082, 0.927, 0.046, graphite),
        side([0.381, 0.026], [0.382, 0.214], x, 0.063, 0.047, zinc),
        side([-0.349, 0.042], [-0.36, 0.849], x, 0.064, 0.054, graphite),
        side([near, bottom], [far, top], x * 1.095, 0.033, 0.061, zinc),
      ]),
      surface(slanted(near + 0.014, far - 0.01, bottom - 0.019, top - 0.018, -0.466, 0.466), zinc),
      ...[0, 1].map(shade => surface(Array.from({ length: rows }, (_, row) =>
        Array.from({ length: 10 }, (_, col) => {
          if ((row + col) % 2 !== shade) return [];
          return slanted(rowZ(row + 0.05), rowZ(row + 0.95), rowY(row + 0.05), rowY(row + 0.95),
            -0.448 + col * 0.09, -0.453 + (col + 1) * 0.09);
        }).flat()).flat(), shade ? "#315772" : "#254965")),
      box(0.35, -0.381, 0.084, 0.15, 0.216, 0.179, graphite),
      indicator(0.351, -0.265, 0.159, 0.075, 0.029, "production"),
    ];
  }
  return [
    ...[-0.43, 0.43].flatMap(x => [
      box(x, -0.195, 0.039, 0.036, 0.175, 0.921, graphite),
      box(x, 0.067, 0.156, 0.067, 0.616, 0.083, zinc),
      box(x, 0.093, 0.909, 0.067, 0.594, 0.068, zinc),
    ]),
    ...Array.from({ length: count }, (_, n) => {
      const x = panel * (n - (count - 1) / 2);
      return [
        box(x, 0.237, 0.176, panel - 0.015, 0.226, 0.754, zinc),
        box(x, 0.357, 0.204, panel - 0.036, 0.041, 0.702, "#25435b"),
        ...Array.from({ length: 9 }, (_, i) => evenly(6, x - panel * 0.394, x + panel * 0.394, (cell, col) =>
          box(cell, 0.383, 0.216 + i * 0.075, panel * 0.137, 0.012, 0.068, (i + col) % 2 ? "#365c79" : "#294f6e"))).flat(),
      ];
    }).flat(),
    box(0.327, 0.329, 0.091, 0.217, 0.191, 0.083, charcoalColor),
    indicator(0.354, 0.432, 0.118, 0.069, 0.025, "production"),
  ];
}
function battery(portable: boolean): PackPart[] {
  return [
    loft(0, -0.014, 0.089, 0.954, 0.918, portable ? 0.726 : 0.836, portable ? iron : cream, 0.914, 0.857),
    box(0, 0.008, 0, 0.937, 0.947, 0.117, graphite),
    box(0, 0.445, 0.18, 0.817, 0.086, 0.595, portable ? charcoalColor : zinc),
    box(portable ? -0.126 : 0, 0.477, 0.458, portable ? 0.275 : 0.515, 0.023, 0.23, graphite),
    { ...box(portable ? -0.127 : 0, 0.493, 0.512, portable ? 0.166 : 0.322, 0.01, 0.132, teal), bind: { slot: "charge", kind: "level" } },
    indicator(0.245, 0.493, 0.665, 0.075, 0.035),
    ...(portable ? [
      ...[-0.221, 0.138].flatMap(x => [0.27, 0.373].map(y => disk(x, 0.488, y, 0.118, 0.021, 0.081, dark, "z"))),
      ...[-0.259, 0.259].map(x => box(x, -0.002, 0.783, 0.092, 0.477, 0.097, graphite)),
      box(0, 0, 0.875, 0.61, 0.314, 0.114, graphite),
    ] : [
      box(0, -0.023, 0.914, 0.904, 0.878, 0.08, iron),
      ...evenly(6, 0.208, 0.389, y => box(0, 0.491, y, 0.603, 0.01, 0.014, graphite)),
      ...[-0.264, 0.263].map(x => disk(x, -0.213, 0.941, 0.125, 0.125, 0.057, charcoalColor)),
    ]),
  ];
}

function bamboo(): PackPart[] {
  return [
    ...evenly(40, -0.484, 0.484, (x, i) => [
      disk(x, 0, 0.023 + i % 4 * 0.006, 0.022, i % 3 ? 0.618 : 0.694, 0.954 - i % 4 * 0.006, i % 3 ? oak : pine),
      ...[0.302, 0.603, 0.801].map(y => box(x, 0.228, y + i % 2 * 0.022, 0.021, 0.153, 0.015, lightWood)),
    ]).flat(),
    ...[0.143, 0.505, 0.868].map(y => box(0, -0.366, y, 0.985, 0.257, 0.035, graphite)),
  ];
}

function parasol(half: boolean): PackPart[] {
  const pole = half ? -0.441 : 0;
  const radiusZ = half ? 0.916 : 0.475;
  const canopy = (i: number, scale: number, height: number): Vertex => {
    const angle = i * Math.PI / (half ? 8 : 4);
    return [0.48 * Math.cos(angle) * scale, height, pole + radiusZ * Math.sin(angle) * scale];
  };
  const top = 0.972;
  const cap: Vertex = [0, top, pole];
  const panels = Array.from({ length: 8 }, (_, i): Triangle[] => {
    const a = canopy(i, 0.61, 0.915);
    const b = canopy(i + 1, 0.61, 0.915);
    const c = canopy(i + 1, 1, 0.81);
    const d = canopy(i, 1, 0.81);
    const e = canopy(i, 1, 0.779);
    const f = canopy(i + 1, 1, 0.779);
    return [[cap, a, b], [a, d, b], [b, d, c], [d, e, c], [c, e, f]];
  });
  return [
    ...(half ? [box(0, -0.341, 0, 0.24, 0.276, 0.038, graphite)] : [disk(0, pole, 0, 0.296, 0.296, 0.042, graphite)]),
    disk(0, pole, 0.033, 0.029, 0.049, 0.933, pine),
    disk(0, pole + 0.009, 0.562, 0.047, 0.049, 0.039, graphite),
    box(0.028, pole + 0.014, 0.57, 0.053, 0.028, 0.018, zinc),
    disk(0, pole, 0.959, 0.045, 0.059, 0.04, pine),
    ...[0, 1].map(t => surface(panels.filter((_, i) => i % 2 === t).flat(), half ? (t ? "#c9aa89" : sand) : (t ? "#84a39a" : "#dce1cb"))),
  ];
}

function stringLights(): PackPart[] {
  const sag = (x: number) => 0.45 + 0.496 * (x / 0.477) ** 2;
  const points = evenly(13, -0.478, 0.478, (x): Point => [x, sag(x)]);
  return [
    ...points.slice(1).map((p, i) => stroke(points[i]!, p, -0.03, 0.22, 0.026, graphite)),
    ...points.slice(1, -1).flatMap(([x,y], i) => [
      box(x, 0.005, y - 0.166, 0.014, 0.141, 0.17, graphite),
      { ...disk(x, 0.055, y - 0.371, 0.032, 0.527, 0.232, i % 3 === 1 ? "#ffe0a6" : "#ffd28c"), glow: true },
    ]),
  ];
}

function heater(standing: boolean): PackPart[] {
  if (standing) return [
    disk(0, 0, 0, 0.944, 0.944, 0.053, graphite),
    disk(0, 0, 0.047, 0.641, 0.641, 0.177, iron),
    disk(0, 0, 0.198, 0.154, 0.154, 0.603, zinc),
    disk(0, 0, 0.775, 0.357, 0.357, 0.155, graphite),
    { ...disk(0, 0, 0.809, 0.469, 0.469, 0.084, "#ed8651"), bind: { slot: "heater", kind: "glow" } },
    disk(0, 0, 0.914, 0.963, 0.963, 0.031, zinc),
    disk(0, 0, 0.944, 0.782, 0.782, 0.034, iron),
    disk(0, 0, 0.977, 0.586, 0.586, 0.021, zinc),
  ];
  return [
    box(0, -0.281, 0.122, 0.85, 0.408, 0.778, graphite),
    loft(0, 0.147, 0.036, 0.996, 0.692, 0.942, iron, 0.971, 0.635),
    box(0, 0.455, 0.236, 0.849, 0.079, 0.546, graphite),
    { ...box(0, 0.498, 0.391, 0.802, 0.004, 0.237, "#e78950"), bind: { slot: "heater", kind: "glow" } },
    ...[0.273, 0.486, 0.695].map(y => box(0, 0.494, y, 0.862, 0.012, 0.037, zinc)),
  ];
}

function outdoorCabinet(tall: boolean): PackPart[] {
  return [
    box(0, -0.054, 0.058, 0.976, 0.892, 0.896, tall ? olive : "#a8ada0"),
    ...[-0.386, 0.386].flatMap(x => [-0.361, 0.351].map(z => box(x, z, 0, 0.114, 0.11, 0.078, graphite))),
    box(0, 0.001, 0.943, 1, 0.997, 0.056, tall ? graphite : pine),
    ...[-0.244, 0.244].flatMap(x => [
      box(x, 0.422, 0.093, 0.461, 0.116, 0.824, tall ? "#8f9c82" : cream),
      ...evenly(tall ? 13 : 7, 0.167, 0.839, y => box(x, 0.483, y, 0.394, 0.011, 0.017, tall ? olive : zinc)),
      box(x * 0.385, 0.489, 0.456, 0.047, 0.02, 0.169, graphite),
    ]),
  ];
}

function cushionBox(): PackPart[] {
  return [
    box(0, -0.017, 0.042, 0.981, 0.91, 0.814, graphite),
    ...[-0.444, 0.444].flatMap(x => [-0.41, 0.41].map(z => box(x, z, 0, 0.083, 0.115, 0.13, graphite))),
    ...evenly(13, -0.44, 0.44, x => box(x, 0.449, 0.119, 0.054, 0.084, 0.714, oak)),
    loft(0, 0, 0.83, 0.997, 0.992, 0.169, pine, 0.965, 0.943),
    box(0, 0.493, 0.763, 0.348, 0.014, 0.067, zinc),
  ];
}

function kitchenUnit(width: 100 | 120 | 150): PackPart[] {
  const sinkX = width === 100 ? -0.191 : -0.243;
  const hobX = width === 100 ? 0.227 : 0.243;
  const lower = width === 150 ? "#9ba9a1" : "#b8c5ba";
  return [
    box(0, -0.024, 0.005, 0.958, 0.936, 0.439, lower),
    box(0, 0.007, 0.021, 0.949, 0.926, 0.052, graphite),
    ...[-0.248, 0.249].flatMap(x => [
      box(x, 0.439, 0.074, 0.463, 0.09, 0.342, x > 0 && width > 100 ? cream : lower),
      box(x * 0.68, 0.49, 0.311, 0.102, 0.017, 0.027, graphite),
    ]),
    box(0, -0.417, 0.448, 0.979, 0.124, 0.534, width === 150 ? pine : zinc),
    loft(0, 0.006, 0.428, 0.993, 0.984, 0.053, lightWood, 0.982, 0.975),
    box(sinkX, 0.052, 0.48, width === 100 ? 0.441 : 0.406, 0.622, 0.015, zinc),
    box(sinkX, 0.071, 0.493, 0.271, 0.41, 0.008, graphite),
    disk(sinkX, -0.208, 0.486, 0.076, 0.14, 0.109, zinc),
    box(sinkX, -0.127, 0.584, 0.054, 0.218, 0.02, zinc),
    box(hobX, -0.004, 0.482, 0.39, 0.601, 0.015, charcoalColor),
    ...[-0.167, 0.163].map((z, i) => disk(hobX, z, 0.496, width === 100 ? 0.18 : 0.164, i === 1 ? 0.22 : 0.201, 0.003, iron)),
    indicator(hobX + 0.107, 0.181, 0.497, 0.041, 0.009),
    ...(width === 150 ? [
      box(0.25, 0.439, 0.2, 0.425, 0.094, 0.163, graphite),
      box(0.25, 0.487, 0.23, 0.359, 0.017, 0.074, "#536f77"),
    ] : []),
    box(0, -0.26, 0.743, 0.981, 0.458, 0.252, width === 150 ? cream : pine),
    ...[-0.248, 0.248].flatMap(x => [
      box(x, -0.022, 0.769, 0.461, 0.06, 0.218, width === 100 ? lightWood : cream),
      box(x * 0.69, 0.013, 0.797, 0.109, 0.014, 0.023, graphite),
    ]),
    box(0, -0.077, 0.726, 0.842, 0.115, 0.03, graphite),
  ];
}

function wallBed(closed: boolean): PackPart[] {
  const closetZ = closed ? 0 : -0.411;
  const closetDepth = closed ? 0.977 : 0.173;
  return [
    box(0, closetZ, 0.034, 0.994, closetDepth, 0.956, lightWood),
    ...[-0.449, 0.449].map(x => box(x, closetZ, 0, 0.07, closetDepth, 0.992, pine)),
    box(0, closetZ, 0.958, 0.998, closetDepth, 0.041, oak),
    ...(closed ? [
      box(0, 0.473, 0.082, 0.828, 0.042, 0.825, cream),
      box(0, 0.496, 0.747, 0.431, 0.008, 0.027, graphite),
      ...[-0.391, 0.393].map(x => box(x, 0.495, 0.091, 0.016, 0.009, 0.79, zinc)),
    ] : [
      box(0, -0.313, 0.147, 0.833, 0.058, 0.742, graphite),
      box(0, 0.069, 0.142, 0.876, 0.823, 0.062, pine),
      ...[-0.386, 0.386].map(x => box(x, 0.401, 0.011, 0.084, 0.109, 0.18, graphite)),
      loft(0, 0.058, 0.201, 0.851, 0.782, 0.074, cream, 0.822, 0.761),
      box(0, 0.208, 0.261, 0.835, 0.501, 0.032, teal),
      ...[-0.223, 0.223].map(x => loft(x, -0.229, 0.262, 0.319, 0.169, 0.039, sand, 0.28, 0.14)),
      ...evenly(6, 0.013, 0.433, z => box(0, z, 0.291, 0.78, 0.013, 0.004, "#9ac5b9")),
    ]),
  ];
}

function loftBed(): PackPart[] {
  return [
    ...[-0.449, 0.449].flatMap(x => [-0.431, 0.431].map(z => box(x, z, 0, 0.072, 0.066, 0.989, pine))),
    box(0, 0, 0.705, 0.96, 0.921, 0.064, oak),
    loft(0, 0.01, 0.764, 0.899, 0.878, 0.091, cream, 0.859, 0.833),
    box(0, 0.217, 0.846, 0.878, 0.407, 0.035, "#8ca78f"),
    loft(0, -0.27, 0.858, 0.714, 0.187, 0.039, sand, 0.645, 0.16),
    ...[-0.457, 0.457].map(x => box(x, -0.023, 0.925, 0.061, 0.819, 0.064, oak)),
    ...[-0.39, 0.386].map(z => box(0, z, 0.921, 0.943, 0.062, 0.069, oak)),
    box(-0.109, -0.131, 0.031, 0.572, 0.573, 0.651, "#94a698"),
    ...evenly(4, 0.134, 0.569, y => [
      box(-0.107, 0.166, y, 0.529, 0.036, 0.127, lightWood),
      box(-0.107, 0.189, y + 0.046, 0.192, 0.015, 0.029, graphite),
    ]).flat(),
    ...[0.222, 0.425].map(x => side([0.454, 0.019], [0.351, 0.874], x, 0.049, 0.052, pine)),
    ...evenly(6, 0.128, 0.754, (y,i) => box(0.325, 0.438 - i * 0.016, y, 0.191, 0.082, 0.031, oak)),
  ];
}

function consoleTable(): PackPart[] {
  return [
    ...[-0.422, 0.422].flatMap(x => [-0.371, 0.371].map(z => box(x, z, 0.014, 0.091, 0.136, 0.883, graphite))),
    box(0, -0.219, 0.791, 0.852, 0.472, 0.097, pine),
    box(0, -0.224, 0.897, 0.998, 0.541, 0.102, lightWood),
    ...bound([
      box(0, 0.053, 0.876, 0.867, 0.866, 0.066, oak),
      ...[-0.341, 0.341].flatMap(x => [
        box(x, 0.053, 0.836, 0.041, 0.821, 0.045, zinc),
        box(x, 0.386, 0.01, 0.062, 0.104, 0.833, iron),
      ]),
    ], { slot: "extension", kind: "slide", amount: 0.38 }),
  ];
}

function narrowShelf(mode: "trolley" | "tall" | "wall"): PackPart[] {
  const mobile = mode === "trolley";
  const tall = mode === "tall";
  const shelfY = mobile ? [0.118, 0.375, 0.632, 0.874] : tall ? [0.06, 0.283, 0.505, 0.725, 0.907] : [0.09, 0.517, 0.907];
  return [
    ...[-0.421, 0.421].map(x => box(x, tall ? 0 : -0.097, mobile ? 0.087 : 0.014, 0.147, mobile ? 0.69 : 0.786, mobile ? 0.854 : 0.969, tall ? pine : graphite)),
    ...shelfY.flatMap(y => [
      box(0, -0.007, y, 0.883, 0.927, 0.051, tall ? oak : cream),
      mobile ? box(0, 0.393, y + 0.049, 0.87, 0.1, 0.073, zinc) : box(0, -0.405, y + 0.049, 0.888, 0.091, 0.043, pine),
    ]),
    ...(mobile ? [
      ...[-0.294, 0.291].flatMap(x => [-0.344, 0.336].map(z => disk(x, z, 0.008, 0.19, 0.109, 0.076, graphite, "x"))),
      box(0, 0.363, 0.958, 0.676, 0.117, 0.041, graphite),
    ] : [
      box(0, -0.435, 0.04, 0.914, 0.105, 0.884, tall ? lightWood : graphite),
      ...shelfY.slice(0, 2).flatMap(y => [-0.211, 0.223].map((x,i) => box(x, 0.093, y + 0.053, 0.251, 0.421, 0.134, i ? teal : sand))),
    ]),
  ];
}

function washerDryer(): PackPart[] {
  return [
    loft(0, -0.018, 0.032, 0.99, 0.941, 0.937, cream, 0.961, 0.916),
    box(0, 0.428, 0.052, 0.944, 0.122, 0.856, zinc),
    box(0, 0.449, 0.755, 0.921, 0.092, 0.168, graphite),
    disk(0, 0.486, 0.207, 0.706, 0.023, 0.527, charcoalColor, "z"),
    disk(0, 0.497, 0.259, 0.562, 0.006, 0.422, "#527781", "z"),
    stroke([-0.218, 0.326], [0.209, 0.608], 0.499, 0.002, 0.011, "#82abb0"),
    disk(-0.045, 0.497, 0.799, 0.115, 0.005, 0.076, cream, "z"),
    box(-0.321, 0.496, 0.826, 0.176, 0.009, 0.046, zinc),
    indicator(0.296, 0.491, 0.826, 0.098, 0.026),
  ];
}

export const openBalcony: readonly PackItem[] = [
  balcony("table_square", ["Mesa plegable cuadrada de 60 cm", "60 cm square folding table", "Quadratischer 60-cm-Klapptisch"], [0.6, 0.6, 0.73], "table", table(false), top),
  balcony("table_round", ["Mesa plegable redonda de 60 cm", "60 cm round folding table", "Runder 60-cm-Klapptisch"], [0.6, 0.6, 0.73], "table", table(true), top),
  balcony("chair", ["Silla plegable de balcón", "Folding balcony chair", "Balkonklappstuhl"], [0.44, 0.5, 0.82], "seating", chair()),
  balcony("bistro", ["Conjunto bistró con dos sillas", "Bistro table and two chairs", "Bistroset mit zwei Stühlen"], [1.5, 0.6, 0.82], "seating", bistro()),
  balcony("bench", ["Banco de balcón de 120 cm", "120 cm balcony bench", "120-cm-Balkonbank"], [1.2, 0.58, 0.85], "seating", bench()),
  balcony("lounge", ["Sofá exterior de dos cuerpos", "Two-seat balcony lounge", "Balkon-Loungesofa für zwei"], [1.3, 0.7, 0.7], "sofa", lounging("linear")),
  balcony("lounge_corner", ["Sofá esquinero de balcón", "Corner balcony lounge", "Balkon-Ecksofa"], [1.5, 1.4, 0.7], "sofa", lounging("corner")),
  balcony("lounge_table", ["Mesa baja auxiliar de balcón", "Low balcony side table", "Niedriger Balkon-Beistelltisch"], [0.5, 0.5, 0.4], "table", [
    ...[-0.41, 0.41].flatMap(x => [-0.411, 0.41].map(z => box(x, z, 0, 0.103, 0.109, 0.897, graphite))),
    box(0, 0, 0.214, 0.899, 0.919, 0.069, iron),
    box(0, 0, 0.837, 0.987, 0.987, 0.162, pine),
    ...evenly(6, -0.394, 0.394, x => box(x, 0, 0.987, 0.134, 0.946, 0.013, oak)),
  ], top),
  balcony("wall_table", ["Mesa abatible de pared", "Wall-mounted folding table", "Wandklapptisch"], [0.8, 0.5, 0.76], "table", ledge("wall"), { ...wall, wall_y: 0, ...top }),
  balcony("railing_table", ["Mesa auxiliar para baranda", "Railing bar table", "Balkonbrüstungstisch"], [0.6, 0.38, 0.18], "table", ledge("railing"), { ...wall, wall_y: 0.98, ...top }),
  ...([
    ["planter_60", "Jardinera de baranda de 60 cm", "60 cm railing planter", "60-cm-Balkonkasten", 0.6, 3, clay],
    ["planter_80", "Jardinera de baranda de 80 cm", "80 cm railing planter", "80-cm-Balkonkasten", 0.8, 4, "#819486"],
    ["planter_100", "Jardinera de baranda de 100 cm", "100 cm railing planter", "100-cm-Balkonkasten", 1, 5, cream],
  ] satisfies [string, string, string, string, number, number, string][]).map(([id, es, en, de, width, count, color]) =>
    balcony(id, [es, en, de], [width, 0.24, 0.36], "plant", railPlanter(count, color), { ...wall, wall_y: 0.88 })),
  balcony("vertical_garden", ["Huerta vertical de pared", "Vertical wall garden", "Vertikaler Wandgarten"], [1, 0.22, 1.6], "plant", verticalGarden(false), { ...wall, wall_y: 0.28 }),
  balcony("raised_planter", ["Huerta elevada de balcón", "Raised balcony planter", "Balkon-Hochbeet"], [0.8, 0.4, 0.85], "plant", verticalGarden(true)),
  balcony("plant_trio", ["Trío de macetas con follaje", "Three-planter set", "Dreier-Set mit Pflanzgefäßen"], [0.9, 0.5, 1.2], "plant", [
    ...[-0.295, 0, 0.295].flatMap((x,i) => {
      const z = i === 1 ? -0.141 : 0.186;
      const h = [0.207, 0.431, 0.283][i]!;
      return [
        ...planter(x, z, 0.036, 0.328, 0.597, h, [clay, "#91a59a", "#b9a082"][i]!),
        disk(x, z, 0.011, 0.319, 0.501, 0.033, graphite),
        ...foliage(x, z - 0.019, h + 0.045, 0.431, [0.382, 0.481, 0.319][i]!, i !== 1),
      ];
    }),
  ]),
  balcony("greenhouse", ["Miniinvernadero con estantes", "Mini greenhouse with shelves", "Mini-Gewächshaus mit Regalen"], [0.8, 0.5, 1.6], "plant", greenhouse(), { slots: [contact] }),
  balcony("solar_rail_1", ["Panel solar de baranda", "Single-panel balcony solar", "Balkonsolar mit einem Modul"], [1.8, 0.3, 1.2], "energy", solar(1, false), { slots: [production] }),
  balcony("solar_rail_2", ["Dos paneles solares de baranda", "Twin-panel balcony solar", "Balkonsolar mit zwei Modulen"], [3.56, 0.3, 1.2], "energy", solar(2, false), { slots: [production] }),
  balcony("solar_stand", ["Panel solar sobre soporte inclinado", "Balcony solar on tilted stand", "Balkonsolar auf Schrägständer"], [1.8, 1.1, 0.7], "energy", solar(1, true), { slots: [production] }),
  balcony("battery", ["Batería de balcón de 2 kWh", "2 kWh balcony battery", "Balkonspeicher 2 kWh"], [0.45, 0.3, 0.55], "energy", battery(false), { slots: [activity, charge] }),
  balcony("power_station", ["Estación de energía portátil", "Portable power station", "Tragbare Powerstation"], [0.4, 0.28, 0.32], "energy", battery(true), { slots: [activity, charge] }),
  balcony("bamboo_screen", ["Panel de privacidad de bambú", "Bamboo privacy screen", "Bambus-Sichtschutz"], [1.8, 0.1, 1.2], "architecture", bamboo()),
  balcony("side_awning", ["Toldo lateral de 3 m", "3 m side awning", "3-m-Seitenmarkise"], [3, 0.25, 1.6], "architecture", [
    ...[-0.479, 0.474].flatMap(x => [
      box(x, 0, 0, 0.033, 0.902, 0.044, graphite),
      box(x, 0, 0.042, 0.024, 0.615, 0.953, graphite),
    ]),
    box(0, 0.021, 0.109, 0.947, 0.162, 0.832, "#b4b1a1"),
    ...evenly(15, -0.436, 0.436, (x,i) => box(x, 0.102, 0.127, 0.053, 0.027, 0.796, i % 2 ? "#bbb8a9" : "#c3bfad")),
    box(0.457, 0.38, 0.459, 0.043, 0.135, 0.089, zinc),
    box(-0.478, -0.035, 0.928, 0.036, 0.717, 0.072, zinc),
  ]),
  balcony("parasol", ["Sombrilla de balcón de 2 m", "2 m balcony parasol", "Balkonschirm Ø 200"], [2, 2, 2.2], "outdoor", parasol(false)),
  balcony("half_parasol", ["Media sombrilla de pared de 2,5 m", "2.5 m half parasol", "Halbschirm 250 für die Wand"], [2.5, 1.25, 2.3], "outdoor", parasol(true)),
  balcony("string_lights", ["Guirnalda de luces de balcón", "Balcony string lights", "Balkon-Lichterkette"], [3, 0.12, 0.4], "lamp", stringLights(),
    { ...wall, wall_y: 1.82, light: "wall" }),
  balcony("heater_stand", ["Estufa de patio de pie", "Standing patio heater", "Terrassenheizer auf Standfuß"], [0.45, 0.45, 2], "heating", heater(true), { slots: [heating] }),
  balcony("heater_wall", ["Calefactor infrarrojo de pared", "Infrared wall patio heater", "Infrarot-Wandheizer"], [0.9, 0.16, 0.14], "heating", heater(false), { ...wall, wall_y: 1.91, slots: [heating] }),
  balcony("cabinet_low", ["Armario bajo de balcón", "Low balcony cupboard", "Niedriger Balkonschrank"], [0.7, 0.42, 0.9], "storage", outdoorCabinet(false), top),
  balcony("cabinet_tall", ["Armario alto de balcón", "Tall balcony cupboard", "Hoher Balkonschrank"], [0.7, 0.42, 1.75], "storage", outdoorCabinet(true)),
  balcony("cushion_box", ["Baúl para almohadones de 120 cm", "120 cm cushion storage chest", "120-cm-Auflagenbox"], [1.2, 0.55, 0.62], "storage", cushionBox(), top),
  balcony("rug", ["Alfombra exterior de 120 × 180", "120 × 180 outdoor rug", "Outdoor-Teppich 120 × 180"], [1.2, 1.8, 0.02], "deco", [
    box(0, 0, 0, 0.985, 0.969, 0.631, "#8da393"),
    ...[-0.445, 0.445].map(x => box(x, 0, 0.632, 0.043, 0.933, 0.322, "#d4d1aa")),
    ...[-0.451, 0.449].map(z => box(0, z, 0.632, 0.94, 0.038, 0.322, "#d4d1aa")),
    ...evenly(16, -0.383, 0.383, (z,i) => box(0, z, 0.632, 0.832, i % 3 === 1 ? 0.021 : 0.011, 0.252, i % 3 === 1 ? "#6d8b7e" : "#a8b6a4")),
    ...evenly(19, -0.448, 0.448, x => [-0.479, 0.479].map(z => box(x, z, 0.03, 0.014, 0.041, 0.65, sand))).flat(),
  ]),
  ...([
    [100, "Minicocina de 100 cm", "100 cm compact kitchenette", "100-cm-Miniküche"],
    [120, "Minicocina de 120 cm", "120 cm compact kitchenette", "120-cm-Miniküche"],
    [150, "Minicocina de 150 cm", "150 cm compact kitchenette", "150-cm-Miniküche"],
  ] satisfies [100 | 120 | 150, string, string, string][]).map(([w, es, en, de]) =>
    balcony(`kitchen_${w}`, [es, en, de], [w / 100, 0.6, 2], "kitchen", kitchenUnit(w), { ...kitchen, slots: [activity] })),
  balcony("bed_90", ["Cama rebatible de 90 cm abierta", "90 cm wall bed, open", "90-cm-Schrankbett, offen"], [1.06, 2.5, 2.2], "bed", wallBed(false), inside),
  balcony("bed_140", ["Cama rebatible de 140 cm abierta", "140 cm wall bed, open", "140-cm-Schrankbett, offen"], [1.56, 2.5, 2.2], "bed", wallBed(false), inside),
  balcony("bed_140_closed", ["Cama rebatible de 140 cm cerrada", "140 cm wall bed, closed", "140-cm-Schrankbett, geschlossen"], [1.56, 0.5, 2.2], "bed", wallBed(true), inside),
  balcony("sofa_bed", ["Sofá cama compacto de 140 cm", "140 cm compact sofa bed", "140-cm-Kompaktschlafsofa"], [1.45, 0.82, 0.8], "sofa", lounging("compact"), inside),
  balcony("loft_bed", ["Cama alta con cajonera", "Loft bed with storage", "Hochbett mit Stauraum"], [1.05, 2.1, 1.95], "bed", loftBed(), inside),
  balcony("wall_desk", ["Escritorio abatible de pared", "Fold-down wall desk", "Wandklappschreibtisch"], [0.8, 0.55, 0.75], "office", ledge("desk"), { ...inside, ...wall, wall_y: 0, ...top }),
  balcony("console", ["Mesa consola extensible", "Extendable console table", "Ausziehbarer Konsolentisch"], [0.9, 0.45, 0.76], "table", consoleTable(),
    { ...inside, ...top, slots: [extension] }),
  balcony("trolley", ["Carrito angosto de 15 cm", "15 cm slim niche trolley", "15-cm-Nischenwagen"], [0.15, 0.55, 1.05], "storage", narrowShelf("trolley"), kitchen),
  balcony("shelf_tall", ["Estante alto angosto de 30 cm", "30 cm slim tall shelf", "Schmales 30-cm-Hochregal"], [0.3, 0.3, 1.9], "storage", narrowShelf("tall"), inside),
  balcony("shelf_wall", ["Estante mural de 20 cm de fondo", "20 cm deep wall shelf", "Wandregal mit 20 cm Tiefe"], [0.6, 0.2, 0.9], "storage", narrowShelf("wall"),
    { ...inside, ...wall, wall_y: 0.86 }),
  balcony("washer_dryer", ["Lavarropas con secado compacto", "Compact washer-dryer", "Kompakter Waschtrockner"], [0.6, 0.45, 0.85], "appliance", washerDryer(),
    { room: ["utility", "kitchen"], slots: [activity] }),
];
