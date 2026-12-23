import type { PackSlot, PartBind } from "./live-parts.ts";
import { box, disk, outline, stroke, type Point } from "./open-shapes.ts";
import type { PackItem, PackPart } from "./packs.ts";

const oak = "#bc9168";
const oakLight = "#dbbb91";
const walnut = "#8b634d";
const walnutDark = "#714e3b";
const ink = "#334552";
const steel = "#849495";
const brass = "#c8a576";
const ivory = "#e7dfd1";
const linen = "#c1b6a7";
const moss = "#839878";
const blue = "#7b9aa6";
const teal = "#609e95";
const glass = "#7b9ca4";
const charcoal = "#233039";

function dining(
  id: string, [es, en, de]: [string, string, string], size: PackItem["size"], group: string, parts: PackPart[],
  options: Pick<PackItem, "room" | "mount" | "wall_y" | "surface" | "light" | "slots"> = {},
): PackItem {
  return {
    id: `pablomz.open_dining_${id}`, name: { es, en, de }, size, group, parts,
    room: ["dining", "hall"], mount: "floor", tags: ["comedor abierto", "recibidor abierto", "open dining", "offenes esszimmer"],
    electric: !!(options.light || options.slots?.length), ...options,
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
const extension: PackSlot = {
  ...contact, id: "extension", name: { es: "Mesa extendida", en: "Table extended", de: "Tisch ausgezogen" },
};
const lock: PackSlot = {
  id: "lock", name: { es: "Estado de la cerradura", en: "Lock status", de: "Schlossstatus" },
  domains: ["lock", "binary_sensor", "input_boolean"],
};
const bell: PackSlot = {
  ...contact, id: "bell", name: { es: "Aviso del timbre", en: "Doorbell alert", de: "Klingelsignal" },
};

const top = { surface: true };
const wall = { mount: "wall" } as const;
const pendant = { mount: "ceiling", light: "pendant" } as const;

function status(x: number, z: number, y: number, w: number, h: number, slot = "activity"): PackPart {
  return { ...box(x, z, y, w, 0.012, h, teal), bind: { slot, kind: "blink" } };
}

function extendTable(color: string, wide: boolean): PackPart[] {
  return [
    ...[-0.394, 0.372].flatMap(x => [-0.379, 0.379].map(z => box(x, z, 0.014, 0.064, 0.111, 0.867, ink))),
    ...[-0.416, 0.414].map(z => box(-0.15, z, 0.798, 0.613, 0.062, 0.113, walnutDark)),
    loft(-0.179, 0, 0.892, 0.638, 0.989, 0.107, color, 0.627, 0.971),
    ...evenly(5, -0.332, 0.333, z => box(-0.177, z, 0.999, 0.598, 0.012, 0.001, walnutDark)),
    ...(wide ? [box(-0.078, 0, 0.356, 0.662, 0.068, 0.087, ink)] : []),
    ...bound([
      loft(0.103, 0, 0.865, 0.761, 0.954, 0.085, color, 0.748, 0.948),
      ...[-0.371, 0.371].flatMap(z => [
        box(0.11, z, 0.824, 0.719, 0.038, 0.042, brass),
        box(0.401, z * 0.79, 0.014, 0.061, 0.083, 0.837, steel),
      ]),
    ], { slot: "extension", kind: "slide", axis: "x", amount: 0.33 }),
  ];
}

function pedestal(color: string): PackPart[] {
  return [
    disk(0, 0, 0.018, 0.652, 0.652, 0.092, ink),
    disk(0, 0, 0.085, 0.523, 0.523, 0.097, color),
    disk(0, 0, 0.169, 0.348, 0.348, 0.682, color),
    ...evenly(14, 0, 13, i => {
      const a = i * Math.PI / 7;
      return disk(0.167 * Math.cos(a), 0.167 * Math.sin(a), 0.183, 0.047, 0.047, 0.652, oakLight);
    }),
    disk(0, 0, 0.802, 0.443, 0.443, 0.10, walnutDark),
    disk(0, 0, 0.891, 0.999, 0.999, 0.105, color),
    disk(0, 0, 0.984, 0.957, 0.957, 0.016, color),
  ];
}

function chair(kind: "windsor" | "ladder" | "wishbone" | "arm" | "bistro" | "high"): PackPart[] {
  const backY = kind === "high" ? 0.965 : kind === "wishbone" ? 0.894 : 0.96;
  const seatY = kind === "high" ? 0.462 : 0.527;
  const upholstered = kind === "arm" || kind === "high";
  const paint = kind === "bistro" ? walnut : kind === "ladder" ? oakLight : oak;
  const seat = upholstered ? (kind === "arm" ? moss : linen) : kind === "wishbone" ? ivory : paint;
  return [
    ...[-0.323, 0.323].flatMap(x => [
      side([0.334, 0.019], [0.281, seatY], x, 0.079, 0.037, paint),
      side([-0.347, 0.019], [-0.281, seatY], x, 0.069, 0.041, paint),
      side([-0.284, seatY - 0.016], [-0.397, backY], x, upholstered ? 0.117 : 0.074, 0.039, paint),
      ...(upholstered ? [] : [box(x, -0.006, 0.213, 0.07, 0.621, 0.043, paint)]),
    ]),
    box(0, 0.307, seatY - 0.081, 0.752, 0.127, 0.082, paint),
    loft(0, 0.012, seatY - 0.021, 0.921, 0.847, upholstered ? 0.125 : 0.073, seat, 0.867, 0.797),
    ...(kind === "windsor" ? [
      ...evenly(7, -0.337, 0.337, (x, i) => side([-0.302, 0.567], [-0.42, 0.91 + 0.043 * (1 - Math.abs(i - 3) / 3)], x, 0.024, 0.019, walnut)),
      stroke([-0.364, 0.91], [0, 0.975], -0.414, 0.09, 0.042, oakLight),
      stroke([0, 0.975], [0.364, 0.91], -0.414, 0.09, 0.042, oakLight),
    ] : kind === "ladder" ? [
      ...evenly(4, 0.626, 0.93, (y, i) => box(0, -0.319 - i * 0.029, y, 0.811, 0.084, 0.06, paint)),
    ] : kind === "wishbone" ? [
      stroke([-0.339, 0.832], [-0.187, 0.917], -0.367, 0.093, 0.05, paint),
      stroke([-0.187, 0.917], [0.188, 0.917], -0.416, 0.091, 0.05, paint),
      stroke([0.188, 0.917], [0.339, 0.834], -0.367, 0.093, 0.05, paint),
      ...[-0.389, 0.389].map(x => side([-0.361, 0.865], [0.248, 0.706], x, 0.084, 0.043, paint)),
      ...[-0.102, 0.104].map(x => stroke([0, 0.57], [x, 0.885], -0.391, 0.055, 0.052, walnut)),
      ...evenly(8, -0.316, 0.316, x => box(x, 0.006, 0.578, 0.01, 0.75, 0.008, linen)),
    ] : upholstered ? [
      side([-0.282, seatY + 0.021], [-0.423, backY], 0, 0.786, 0.096, seat),
      side([-0.269, seatY + 0.062], [-0.408, backY - 0.027], 0, 0.671, 0.064, kind === "arm" ? "#a4ad97" : "#cfc3b3"),
      ...(kind === "arm" ? [-0.444, 0.444].flatMap(x => [
        box(x, 0.248, 0.45, 0.073, 0.129, 0.267, paint),
        side([-0.288, 0.759], [0.309, 0.696], x, 0.106, 0.072, seat),
      ]) : []),
    ] : [
      stroke([-0.336, 0.745], [-0.264, 0.913], -0.389, 0.093, 0.058, paint),
      stroke([-0.264, 0.913], [0.265, 0.913], -0.417, 0.09, 0.06, paint),
      stroke([0.265, 0.913], [0.337, 0.746], -0.389, 0.093, 0.058, paint),
      box(0, -0.348, 0.766, 0.636, 0.069, 0.072, oakLight),
      ...evenly(7, -0.294, 0.294, x => box(x, 0.002, 0.578, 0.05, 0.661, 0.029, oakLight)),
    ]),
  ];
}

function diningBench(long: boolean): PackPart[] {
  return [
    ...[-0.344, 0.344].flatMap(x => [
      box(x, 0, 0.015, 0.124, 0.961, 0.08, ink),
      box(x, 0, 0.087, 0.086, 0.779, 0.748, long ? walnut : oak),
      box(x, 0, 0.808, 0.147, 0.899, 0.059, ink),
    ]),
    box(0, 0, 0.251, 0.807, 0.137, 0.146, walnutDark),
    loft(0, 0, 0.858, 0.994, 0.993, 0.14, long ? walnut : oak, 0.984, 0.974),
    ...evenly(4, -0.346, 0.344, z => box(0, z, 0.998, 0.945, 0.013, 0.002, walnutDark)),
  ];
}

function cornerBench(right: boolean): PackPart[] {
  const x = right ? 0.322 : -0.322;
  return [
    box(0, -0.258, 0.076, 0.988, 0.478, 0.355, oak),
    box(x, 0.227, 0.076, 0.351, 0.462, 0.355, oak),
    box(0, -0.447, 0.468, 0.99, 0.094, 0.526, walnut),
    box(x * 1.418, 0.217, 0.468, 0.071, 0.514, 0.526, walnut),
    ...[-0.234, 0.234].flatMap(s => [
      loft(s, -0.207, 0.419, 0.452, 0.337, 0.108, linen, 0.43, 0.306),
      loft(s, -0.374, 0.52, 0.451, 0.116, 0.439, moss, 0.429, 0.093),
    ]),
    loft(x, 0.213, 0.419, 0.318, 0.429, 0.108, linen, 0.298, 0.403),
    box(x * 1.31, 0.215, 0.52, 0.091, 0.408, 0.439, moss),
    ...[-0.413, 0.411].map(s => box(s, -0.26, 0.009, 0.087, 0.353, 0.078, ink)),
    box(x, 0.377, 0.009, 0.289, 0.116, 0.078, ink),
  ];
}

function vessel(x: number, z: number, y: number, w: number, h: number, color: string): PackPart[] {
  return [
    disk(x, z, y, w * 0.79, w * 0.78, h * 0.13, color),
    disk(x, z, y + h * 0.1, w, w * 0.91, h * 0.556, color),
    disk(x, z, y + h * 0.65, w * 0.62, w * 0.62, h * 0.349, color),
  ];
}

function sideboard(kind: "buffet" | "hutch" | "fluted"): PackPart[] {
  const high = kind === "hutch";
  const grooved = kind === "fluted";
  const top = high ? 0.449 : 0.939;
  const shelfY = high ? 0.04 : 0.06;
  return [
    ...[-0.402, 0.402].flatMap(x => [-0.379, 0.379].map(z => box(x, z, 0.004, 0.095, 0.13, top * 0.198, ink))),
    box(0, -0.02, top * 0.137, 0.962, 0.902, top * 0.121, walnut),
    box(0, -0.414, top * 0.235, 0.953, 0.107, top * 0.751, oak),
    ...[-0.464, -0.002, 0.464].map(x => box(x, -0.01, top*0.23, 0.051, 0.893, top*0.751, oak)),
    ...[0.269, 0.58].map(t => box(0.239,-0.052,top*t,0.42,0.782,top*0.043,oakLight)),
    box(0.277, 0.054, top*0.62, 0.147, 0.349, top*0.144, linen),
    box(-0.233, -0.078, top * 0.254, 0.396, 0.728, top * 0.722, walnut),
    loft(0, 0, top, 0.995, 0.996, high ? 0.039 : 0.06, grooved ? walnut : oakLight, 0.982, 0.973),
    ...[-0.232, 0.232].flatMap((x,i) => {
      const door = [
        box(x, 0.459, top * 0.246, 0.451, 0.075, top * 0.67, grooved ? walnut : oak),
        ...(grooved ? evenly(13, x - 0.199, x + 0.198, s => box(s, 0.491, 0.269, 0.015, 0.018, 0.58, oakLight)) : [
          box(x, 0.493, top * 0.31, 0.344, 0.011, top * 0.528, high ? ivory : oakLight),
        ]),
        box(x * 0.39, 0.497, top * 0.563, 0.039, 0.006, top * 0.143, ink),
      ];
      return kind === "buffet" && i === 1 ? bound(door, { slot: "contact", kind: "open", hinge: "right", amount: 87 }) : door;
    }),
    ...(high ? [
      box(0, -0.389, top + shelfY, 0.965, 0.165, 0.501, walnut),
      ...[-0.445, 0.445].map(x => box(x, -0.091, 0.487, 0.079, 0.762, 0.49, oak)),
      ...[0.515, 0.661, 0.806, 0.946].map(y => box(0, -0.088, y, 0.931, 0.755, 0.031, mapleTone)),
      ...[-0.261, 0.018, 0.276].flatMap((x,i) => vessel(x, 0.01, 0.693, 0.192, 0.092, [moss, ivory, blue][i]!)),
      ...[-0.15, 0.132].flatMap(x => vessel(x, -0.03, 0.838, 0.198, 0.075, linen)),
      box(0, -0.069, 0.974, 0.995, 0.807, 0.024, oakLight),
    ] : []),
  ];
}
const mapleTone = "#d7b992";

function vitrines(wide: boolean): PackPart[] {
  const columns = wide ? [-0.248, 0.248] : [0];
  return [
    box(0, -0.405, 0.077, 0.962, 0.164, 0.903, walnut),
    ...[-0.463, 0.463].map(x => box(x, 0.005, 0.051, 0.072, 0.954, 0.925, oak)),
    box(0, 0, 0.008, 0.968, 0.977, 0.146, ink),
    box(0, 0, 0.929, 0.988, 0.982, 0.07, oakLight),
    ...[0.188, 0.368, 0.549, 0.726, 0.878].map(y => box(0, -0.024, y, 0.904, 0.872, 0.018, "#a7bdba")),
    emitter(box(0, -0.039, 0.903, 0.843, 0.136, 0.014, "#ffe8bb")),
    ...(wide ? [box(0, 0.454, 0.15, 0.028, 0.049, 0.755, walnut)] : []),
    ...columns.flatMap(x => [
      ...[0.386, 0.568, 0.745].flatMap((y,i) => vessel(x + (i % 2 - 0.5) * (wide ? 0.172 : 0.241), 0.024, y, wide ? 0.208 : 0.268, 0.111, [ivory, blue, linen][i]!)),
      ...[-1, 1].map(s => box(x + (wide ? 0.211 : 0.424) * s, 0.449, 0.149, 0.039, 0.081, 0.76, walnut)),
      stroke([x - (wide ? 0.157 : 0.334), 0.265], [x + (wide ? 0.169 : 0.338), 0.804], 0.461, 0.015, 0.009, "#a6bfbc"),
      box(x + (wide ? 0.165 : 0.361), 0.489, 0.484, 0.037, 0.02, 0.134, brass),
    ]),
  ];
}

function barCart(): PackPart[] {
  return [
    ...[-0.428, 0.428].flatMap(x => [-0.382, 0.382].flatMap(z => [
      disk(x, z, 0.008, 0.093, 0.143, 0.095, charcoal, "x"),
      box(x, z, 0.084, 0.051, 0.079, 0.766, brass),
    ])),
    ...[0.19, 0.745].flatMap(y => [
      loft(0, 0, y, 0.968, 0.939, 0.075, walnut, 0.984, 0.96),
      ...[-0.455, 0.455].map(x => box(x, 0, y + 0.074, 0.062, 0.95, 0.07, brass)),
    ]),
    ...[-0.344, 0.343].map(z => box(0.448, z, 0.79, 0.045, 0.064, 0.18, brass)),
    box(0.448, 0, 0.946, 0.061, 0.752, 0.049, brass),
    ...[-0.264, -0.109].flatMap((x,i) => vessel(x, 0.129, 0.266, 0.144, 0.384, i ? blue : moss)),
    ...[0.066, 0.237].flatMap(x => vessel(x, 0.139, 0.264, 0.189, 0.242, ivory)),
    box(0.044, -0.111, 0.822, 0.396, 0.458, 0.028, oakLight),
  ];
}

function wineCooler(tall: boolean): PackPart[] {
  const shelves = tall ? [0.163, 0.292, 0.421, 0.55, 0.679, 0.808] : [0.172, 0.358, 0.547, 0.736];
  return [
    box(0, -0.424, 0.077, 0.973, 0.13, 0.871, charcoal),
    ...[-0.452, 0.452].map(x => box(x, 0, 0.062, 0.092, 0.962, 0.892, ink)),
    box(0, 0, 0.01, 0.989, 0.979, 0.105, charcoal),
    box(0, 0, 0.938, 1, 0.991, 0.061, steel),
    ...shelves.flatMap((y,row) => [
      box(0, -0.016, y, 0.863, 0.854, 0.019, walnut),
      ...evenly(4, -0.288, 0.295, (x,i) => [
        disk(x, -0.046, y + 0.017, 0.143, 0.577, tall ? 0.045 : 0.067, (i+row)%3 ? "#556b59" : "#805f51", "z"),
        disk(x, 0.269, y + 0.025, 0.074, 0.097, tall ? 0.028 : 0.049, brass, "z"),
      ]).flat(),
    ]),
    ...[-0.415, 0.415].map(x => box(x, 0.462, 0.123, 0.045, 0.055, 0.766, charcoal)),
    ...[0.121, 0.883].map(y => box(0, 0.465, y, 0.867, 0.059, 0.044, charcoal)),
    stroke([-0.396,0.181],[0.393,0.82],0.457,0.011,0.01,glass),
    box(0.37, 0.494, 0.512, 0.045, 0.011, 0.216, steel),
    status(-0.276,0.491,0.895,0.218,0.022),
  ];
}

function lighting(style: "linear" | "trio" | "dome"): PackPart[] {
  if (style === "linear") return [
    box(0, 0, 0.95, 0.985, 0.7, 0.049, ink),
    ...[-0.379, 0.379].map(x => box(x, 0, 0.136, 0.015, 0.12, 0.819, steel)),
    loft(0, 0, 0.112, 0.995, 0.942, 0.099, walnut, 0.974, 0.881),
    emitter(box(0, 0.01, 0.069, 0.93, 0.667, 0.052, "#ffe2ac")),
  ];
  if (style === "trio") return [
    box(0, 0, 0.952, 0.972, 0.426, 0.046, ink),
    ...[-0.335,0,0.335].flatMap((x,i) => {
      const y = [0.097,0.179,0.106][i]!;
      const colors = [oak, ink, moss];
      return [
        box(x, 0, y + 0.23, 0.011, 0.048, 0.952 - y - 0.23, steel),
        disk(x, 0, y + 0.033, 0.219, 0.954, 0.09, colors[i]!),
        disk(x, 0, y + 0.111, 0.187, 0.812, 0.093, colors[i]!),
        disk(x, 0, y + 0.19, 0.126, 0.546, 0.049, brass),
        emitter(disk(x, 0, y, 0.161, 0.697, 0.043, "#ffebc1")),
      ];
    }),
  ];
  return [
    disk(0,0,0.949,0.241,0.241,0.05,ink),
    disk(0,0,0.48,0.026,0.026,0.475,steel),
    ...evenly(8,0.108,0.452,(y,i) => {
      const diameter = Math.sqrt(1 - (i/8.1)**2) * 0.997;
      return disk(0,0,y,diameter,diameter,0.056,i%3 ? "#a8a598" : oakLight);
    }),
    emitter(disk(0,0,0.072,0.842,0.842,0.047,"#ffe7b0")),
    disk(0,0,0.479,0.289,0.289,0.037,brass),
  ];
}

function hook(x: number, y: number, z: number, wx: number, hy: number): PackPart[] {
  return [
    box(x, z, y, wx, 0.074, hy, brass),
    box(x, z + 0.073, y, wx * 0.73, 0.113, hy * 0.26, ink),
    box(x, z + 0.126, y, wx * 0.59, 0.033, hy * 0.53, brass),
  ];
}

function hallSeat(storage: boolean): PackPart[] {
  return [
    box(0, -0.39, 0.153, 0.949, 0.116, 0.594, oak),
    ...[-0.441, 0.441].map(x => box(x, 0, 0.071, 0.117, 0.939, 0.759, oak)),
    box(0, 0.008, 0.133, 0.891, 0.873, 0.091, walnut),
    ...(storage ? [
      box(0, 0.429, 0.228, 0.855, 0.119, 0.501, moss),
      box(0, 0.492, 0.544, 0.233, 0.013, 0.086, brass),
    ] : [
      box(0, 0.015, 0.344, 0.898, 0.859, 0.062, oakLight),
      ...[-0.244, 0.22].flatMap(x => [-0.071, 0.071].map(dx => loft(x+dx,0.222,0.405,0.126,0.364,0.102,ink,0.117,0.296))),
    ]),
    box(0, 0.013, 0.739, 0.992, 0.97, 0.099, walnut),
    loft(0, 0.014, 0.835, 0.965, 0.928, 0.163, storage ? moss : linen, 0.916, 0.881),
  ];
}

function wallCoats(): PackPart[] {
  return [
    box(0, -0.396, 0.081, 0.995, 0.168, 0.912, walnutDark),
    ...evenly(14, -0.459, 0.46, (x,i) => box(x, -0.31, 0.086, 0.052, 0.066, 0.873, i%3 ? oak : oakLight)),
    box(0, 0.006, 0.901, 0.991, 0.945, 0.043, oakLight),
    ...evenly(4, -0.309, 0.31, x => hook(x,0.714,-0.241,0.043,0.102)).flat(),
    box(0, 0.006, 0.139, 0.99, 0.943, 0.052, oak),
    ...[-0.371, 0.371].map(x => side([-0.265,0.101],[0.346,0.139],x,0.063,0.076,ink)),
  ];
}

function coatShape(x: number, y: number, color: string): PackPart {
  return outline([
    [x-0.104,y-0.175],[x-0.064,y-0.131],[x-0.071,y-0.442],[x+0.07,y-0.442],
    [x+0.069,y-0.15],[x+0.108,y-0.191],[x+0.131,y-0.15],[x+0.077,y-0.047],
    [x+0.036,y],[x-0.035,y],[x-0.079,y-0.041],[x-0.134,y-0.141],
  ], 0.026, 0.141, color);
}

function clothesRail(): PackPart[] {
  return [
    ...[-0.413,0.413].flatMap(x => [
      box(x,0,0.019,0.102,0.95,0.047,ink),
      disk(x,0,0.06,0.048,0.109,0.936,ink),
    ]),
    disk(0,0,0.943,0.927,0.089,0.047,brass,"x"),
    box(0,0,0.136,0.9,0.833,0.035,oakLight),
    ...[-0.238,0.028,0.262].flatMap((x,i) => [
      ...[-1,1].map(s => stroke([x,0.91],[x+s*0.095,0.832],0.008,0.055,0.016,oakLight)),
      coatShape(x,0.853-i*0.049,[linen,blue,moss][i]!),
    ]),
  ];
}

function hallWardrobe(combo: boolean): PackPart[] {
  const x = combo ? -0.245 : 0;
  const w = combo ? 0.499 : 0.973;
  const color = combo ? oakLight : moss;
  const door = [
    box(x,0.454,0.12,w*0.909,0.076,0.816,color),
    box(x+w*0.296,0.492,0.488,w*0.047,0.013,0.176,brass),
    ...[0.201,0.863].map(y => box(x,0.495,y,w*0.789,0.011,0.026,walnut)),
  ];
  return [
    box(x,-0.407,0.03,w,0.164,0.938,oak),
    ...[-0.463,0.463].map(s => box(x+s*w,0,0.032,w*0.074,0.945,0.932,oak)),
    ...[0.027,0.937].map(y => box(x,0,y,w,0.971,0.059,walnut)),
    ...[0.162,0.39,0.687,0.846].map(y => box(x,-0.054,y,w*0.895,0.794,0.029,oakLight)),
    box(x, -0.082, 0.202,w*0.514,0.468,0.118,linen),
    ...(combo ? [
      ...door,
      box(0.254,-0.394,0.427,0.484,0.174,0.526,walnut),
      ...evenly(9,0.045,0.459,s => box(s,-0.309,0.447,0.036,0.046,0.48,oakLight)),
      ...evenly(4,0.068,0.442,s => hook(s,0.757,-0.265,0.026,0.046)).flat(),
      box(0.254,-0.01,0.036,0.486,0.939,0.293,moss),
      box(0.253,0.007,0.324,0.488,0.939,0.089,linen),
      box(0.253,0.479,0.144,0.369,0.026,0.046,oakLight),
      box(0.254,-0.022,0.907,0.488,0.972,0.047,walnut),
    ] : bound(door,{slot:"contact",kind:"open",hinge:"left",amount:84})),
  ];
}

function shoeCabinet(rows: number, cols: number, dresser = false): PackPart[] {
  return [
    box(0,0,0.039,0.981,0.936,0.932,dresser ? moss : oak),
    box(0,0,0.946,0.997,0.993,0.053,oakLight),
    box(0,0,0.006,0.912,0.889,0.086,walnut),
    ...Array.from({ length: cols }, (_,i) => {
      const w = 0.923 / cols;
      const x = (i - (cols - 1) / 2) * w;
      const height = 0.786 / rows;
      return Array.from({ length: rows }, (_,j) => {
        const y = 0.116 + j * height;
        return [
          loft(x,0.435,y,w-0.02,0.118,height-0.021,dresser ? "#a5b1a1" : ivory,w-0.026,0.11),
          box(x,0.494,y+height*0.749,w*0.335,0.011,height*0.11,dresser ? brass : ink),
        ];
      }).flat();
    }).flat(),
  ];
}

function consoleTable(): PackPart[] {
  return [
    ...[-0.422,0.422].flatMap(x => [-0.364,0.364].map(z => box(x,z,0.008,0.09,0.123,0.905,ink))),
    box(0,0.008,0.242,0.914,0.892,0.058,oak),
    box(0,-0.006,0.751,0.935,0.906,0.139,walnut),
    loft(0,0,0.867,0.998,0.99,0.132,oakLight,0.979,0.966),
    ...[-0.231,0.231].flatMap(x => [
      box(x,0.465,0.766,0.434,0.067,0.094,oak),
      box(x,0.496,0.802,0.145,0.008,0.036,brass),
    ]),
  ];
}

function mirror(round: boolean): PackPart[] {
  if (round) return [
    disk(0,-0.079,0.002,0.996,0.835,0.996,ink,"z"),
    emitter(disk(0,0.361,0.031,0.938,0.058,0.938,"#ffe7ba","z")),
    disk(0,0.337,0.081,0.838,0.288,0.838,glass,"z"),
    stroke([-0.249,0.294],[0.245,0.776],0.488,0.012,0.043,"#adc3c3"),
    stroke([-0.275,0.22],[0.076,0.577],0.488,0.012,0.02,"#91b0b4"),
  ];
  const contour: Point[] = [[-0.489,0.009],[0.489,0.009],[0.489,0.821],[0.378,0.936],
    [0.215,0.985],[0,0.998],[-0.215,0.985],[-0.378,0.936],[-0.489,0.821]];
  return [
    outline(contour,-0.009,0.979,walnut),
    outline(contour.map(([x,y])=>[x*0.911,(y-0.5)*0.961+0.5]),0.486,0.02,glass),
    stroke([-0.383,0.366],[0.293,0.897],0.497,0.004,0.039,"#a9c1c2"),
    stroke([-0.297,0.245],[0.326,0.736],0.497,0.004,0.014,"#9ab7bc"),
  ];
}

function umbrellaStand(): PackPart[] {
  return [
    disk(0,0,0.013,0.984,0.984,0.069,ink),
    ...evenly(14,0,13,i => {
      const a=i*Math.PI/7;
      return disk(0.427*Math.cos(a),0.427*Math.sin(a),0.075,0.048,0.048,0.608,brass);
    }),
    disk(0,0,0.082,0.841,0.841,0.039,walnut),
    ...[-0.176,0.192].flatMap((x,i) => [
      side([0.091,0.113],[0.103,0.789+i*0.09],x,0.092,0.061,i?teal:blue),
      disk(x,0.092,0.766+i*0.09,0.056,0.056,0.117,steel),
      box(x,0.122,0.883+i*0.075,0.092,0.143,0.041,ink),
      box(x,0.174,0.814+i*0.075,0.073,0.065,0.11,ink),
    ]),
  ];
}

function stairStorage(): PackPart[] {
  const steps = [0.286, 0.51, 0.738, 0.971];
  return [
    outline([[-0.491,0.011],[0.49,0.011],[0.49,0.984],[-0.491,0.321]],-0.041,0.905,walnut),
    stroke([-0.487,0.324],[0.483,0.98],0.015,0.963,0.037,oakLight),
    box(0,0,0.009,0.994,0.968,0.049,walnutDark),
    ...steps.flatMap((h,i) => {
      const x = -0.363 + i*0.244;
      return [
        outline([[x-0.114,0.065],[x+0.113,0.065],[x+0.113,h],[x-0.114,h-0.151]],0.456,0.068,i%2 ? ivory : oakLight),
        box(x+0.062,0.494,h*0.56,0.035,0.011,0.099,brass),
      ];
    }),
  ];
}

function rug(runner: boolean, long: boolean): PackPart[] {
  const edge = runner ? walnutDark : ink;
  const pattern = runner ? (long ? "#9ba9a4" : "#bfa58e") : "#987951";
  return [
    box(0,0,0.015,0.991,0.984,0.657,pattern),
    ...[-0.455,0.455].flatMap(x => [
      box(x,0,0.664,0.042,0.955,0.317,edge),
      box(0,x,0.668,0.937,0.036,0.313,edge),
    ]),
    ...evenly(runner ? (long ? 38 : 28) : 14,-0.41,0.41,(z,i) =>
      box(0,z,0.68,0.826,i%4===0 ? 0.014 : 0.007,0.151,i%4===0 ? linen : pattern)),
    ...(runner ? evenly(16,-0.436,0.436,x => [-0.477,0.477].map(z => box(x,z,0.057,0.015,0.045,0.59,ivory))).flat() : [
      ...[-0.196,0.196].map(x => box(x,0,0.696,0.026,0.587,0.12,walnutDark)),
    ]),
  ];
}

export const openDining: readonly PackItem[] = [
  ...([
    [140, "Mesa extensible de 140 × 90", "140 × 90 extendable dining table", "Ausziehtisch 140 × 90", oakLight],
    [180, "Mesa extensible de 180 × 90", "180 × 90 extendable dining table", "Ausziehtisch 180 × 90", oak],
    [220, "Mesa extensible de 220 × 90", "220 × 90 extendable dining table", "Ausziehtisch 220 × 90", walnut],
    [260, "Mesa extensible de 260 × 90", "260 × 90 extendable dining table", "Ausziehtisch 260 × 90", walnutDark],
  ] satisfies [number, string, string, string, string][]).map(([w, es, en, de, color]) =>
    dining(`table_ext_${w}`, [es,en,de], [w/100,0.9,0.76], "table", extendTable(color,w>=220), { ...top, slots:[extension] })),
  ...([
    [90, "Mesa redonda con pedestal de 90 cm", "90 cm round pedestal table", "Runder Säulentisch 90 cm", oakLight],
    [110, "Mesa redonda con pedestal de 110 cm", "110 cm round pedestal table", "Runder Säulentisch 110 cm", oak],
    [130, "Mesa redonda con pedestal de 130 cm", "130 cm round pedestal table", "Runder Säulentisch 130 cm", walnut],
  ] satisfies [number, string,string,string,string][]).map(([w,es,en,de,color]) =>
    dining(`pedestal_${w}`,[es,en,de],[w/100,w/100,0.75],"table",pedestal(color),top)),
  dining("chair_windsor",["Silla de comedor Windsor","Windsor dining chair","Windsor-Esszimmerstuhl"],[0.48,0.5,0.92],"seating",chair("windsor")),
  dining("chair_ladder",["Silla de comedor con respaldo de listones","Ladder-back dining chair","Esszimmerstuhl mit Sprossenlehne"],[0.46,0.48,0.98],"seating",chair("ladder")),
  dining("chair_wishbone",["Silla de comedor con respaldo en Y","Wishbone dining chair","Esszimmerstuhl mit Y-Lehne"],[0.55,0.52,0.76],"seating",chair("wishbone")),
  dining("chair_arm",["Sillón de comedor tapizado","Upholstered dining armchair","Gepolsterter Esszimmersessel"],[0.58,0.56,0.86],"seating",chair("arm")),
  dining("chair_bistro",["Silla bistró de madera","Timber bistro chair","Bistrostuhl aus Holz"],[0.44,0.48,0.86],"seating",chair("bistro")),
  dining("chair_high",["Silla tapizada con respaldo alto","High-back upholstered chair","Gepolsterter Stuhl mit hoher Lehne"],[0.5,0.58,1.08],"seating",chair("high")),
  dining("bench_140",["Banco de comedor de 140 cm","140 cm dining bench","140-cm-Essbank"],[1.4,0.38,0.46],"seating",diningBench(false)),
  dining("bench_180",["Banco de comedor de 180 cm","180 cm dining bench","180-cm-Essbank"],[1.8,0.38,0.46],"seating",diningBench(true)),
  dining("corner_left",["Banco esquinero de comedor izquierdo","Left corner dining bench","Esszimmer-Eckbank links"],[1.9,1.4,0.92],"seating",cornerBench(false)),
  dining("corner_right",["Banco esquinero de comedor derecho","Right corner dining bench","Esszimmer-Eckbank rechts"],[1.9,1.4,0.92],"seating",cornerBench(true)),
  dining("buffet",["Aparador de comedor de 160 cm","160 cm dining buffet","160-cm-Esszimmerbuffet"],[1.6,0.45,0.88],"storage",sideboard("buffet"),{...top,slots:[contact]}),
  dining("hutch",["Aparador alto con alzada","Hutch buffet","Buffetschrank mit Aufsatz"],[1.4,0.48,2],"storage",sideboard("hutch")),
  dining("fluted",["Aparador acanalado de 180 cm","180 cm fluted sideboard","180-cm-Sideboard mit Rillenfront"],[1.8,0.45,0.78],"storage",sideboard("fluted"),top),
  dining("display_60",["Vitrina iluminada de 60 cm","60 cm illuminated display cabinet","Beleuchtete 60-cm-Vitrine"],[0.6,0.4,1.8],"storage",vitrines(false),{light:"table"}),
  dining("display_100",["Vitrina iluminada de 100 cm","100 cm illuminated display cabinet","Beleuchtete 100-cm-Vitrine"],[1,0.4,1.8],"storage",vitrines(true),{light:"table"}),
  dining("bar_cart",["Carrito bar con botellas y vasos","Bar cart with bottles and glasses","Barwagen mit Flaschen und Gläsern"],[0.8,0.45,0.85],"storage",barCart(),top),
  dining("wine_under",["Vinoteca bajo mesada","Built-under wine cooler","Weinkühlschrank für den Unterbau"],[0.6,0.58,0.82],"appliance",wineCooler(false),{slots:[activity]}),
  dining("wine_tall",["Vinoteca alta de pie","Freestanding tall wine cooler","Freistehender hoher Weinkühlschrank"],[0.6,0.68,1.8],"appliance",wineCooler(true),{slots:[activity]}),
  dining("lamp_linear",["Colgante lineal de 120 cm","120 cm linear pendant","120-cm-Linienpendelleuchte"],[1.2,0.12,0.9],"lamp",lighting("linear"),pendant),
  dining("lamp_trio",["Colgante de tres pantallas","Three-shade pendant lamp","Pendelleuchte mit drei Schirmen"],[1.3,0.3,1],"lamp",lighting("trio"),pendant),
  dining("lamp_dome",["Colgante de cúpula de 60 cm","60 cm dome pendant","60-cm-Kuppelpendelleuchte"],[0.6,0.6,0.9],"lamp",lighting("dome"),pendant),
  dining("coat_panel",["Panel de recibidor con perchas","Entry coat panel with hooks","Garderobenpaneel mit Haken"],[0.8,0.32,1.9],"storage",wallCoats(),{...wall,wall_y:0}),
  dining("clothes_rail",["Perchero de pie con barra","Freestanding clothes rail","Freistehender Kleiderständer"],[1,0.45,1.6],"storage",clothesRail()),
  dining("hall_wardrobe",["Armario de recibidor de 80 cm","80 cm hall wardrobe","80-cm-Dielenschrank"],[0.8,0.4,1.95],"storage",hallWardrobe(false),{slots:[contact]}),
  dining("hall_combo",["Mueble de entrada combinado de 160 cm","160 cm hall storage combination","160-cm-Garderoben-Kombination"],[1.6,0.4,1.95],"storage",hallWardrobe(true)),
  dining("shoe_2",["Zapatero de dos compartimentos abatibles","Two-flap shoe cabinet","Schuhkipper mit zwei Klappen"],[0.8,0.24,0.9],"storage",shoeCabinet(2,1),top),
  dining("shoe_3",["Zapatero de tres compartimentos abatibles","Three-flap shoe cabinet","Schuhkipper mit drei Klappen"],[0.8,0.24,1.28],"storage",shoeCabinet(3,1),top),
  dining("shoe_4",["Zapatero de cuatro compartimentos abatibles","Four-flap shoe cabinet","Schuhkipper mit vier Klappen"],[1.2,0.24,0.9],"storage",shoeCabinet(2,2),top),
  dining("shoe_bench",["Banco zapatero con almohadón","Shoe bench with seat cushion","Schuhbank mit Sitzkissen"],[1,0.36,0.5],"seating",hallSeat(false)),
  dining("storage_bench",["Banco de entrada con guardado","Hall storage bench","Dielenbank mit Stauraum"],[1,0.42,0.48],"seating",hallSeat(true)),
  dining("console",["Mesa consola de entrada de 110 cm","110 cm entry console","110-cm-Dielenkonsole"],[1.1,0.32,0.8],"table",consoleTable(),top),
  dining("mirror_tall",["Espejo alto de recibidor","Tall hall mirror","Hoher Dielenspiegel"],[0.6,0.03,1.6],"deco",mirror(false),{...wall,wall_y:0.31}),
  dining("mirror_lit",["Espejo redondo iluminado","Round mirror with light","Runder Spiegel mit Beleuchtung"],[0.7,0.05,0.7],"deco",mirror(true),{...wall,wall_y:1.04,light:"wall"}),
  dining("umbrella",["Paragüero de metal","Metal umbrella stand","Schirmständer aus Metall"],[0.28,0.28,0.9],"household",umbrellaStand()),
  dining("keys",["Tablero mural para llaves","Wall key holder board","Schlüsselbrett für die Wand"],[0.4,0.07,0.25],"household",[
    loft(0,-0.096,0.034,0.992,0.776,0.946,oak,0.968,0.737),
    box(0,-0.021,0.157,0.831,0.633,0.083,walnut),
    ...evenly(4,-0.326,0.326,(x,i)=>[
      ...hook(x,0.463,0.208,0.059,0.17),
      ...(i%3===0 ? [disk(x,0.391,0.343,0.138,0.088,0.136,steel,"z"),box(x+0.026,0.451,0.135,0.03,0.06,0.259,brass)] : []),
    ]).flat(),
  ],{...wall,wall_y:1.13}),
  dining("hook_rail",["Barra de perchas de 80 cm","80 cm coat hook rail","80-cm-Garderobenleiste"],[0.8,0.1,0.12],"storage",[
    loft(0,-0.077,0.071,0.988,0.818,0.899,walnut,0.965,0.78),
    ...evenly(6,-0.403,0.4,x=>hook(x,0.233,0.281,0.043,0.517)).flat(),
  ],{...wall,wall_y:1.54}),
  dining("stair_storage",["Mueble bajo escalera de cuatro módulos","Four-unit under-stair storage","Vierteiliger Untertreppenschrank"],[2.4,0.6,2.2],"storage",stairStorage()),
  dining("mat_60",["Felpudo de 60 × 40","60 × 40 doormat","Fußmatte 60 × 40"],[0.6,0.4,0.02],"deco",rug(false,false)),
  dining("mat_100",["Felpudo de 100 × 60","100 × 60 doormat","Fußmatte 100 × 60"],[1,0.6,0.02],"deco",rug(false,true)),
  dining("runner_200",["Alfombra de pasillo de 80 × 200","80 × 200 runner rug","Läufer 80 × 200"],[0.8,2,0.02],"deco",rug(true,false)),
  dining("runner_300",["Alfombra de pasillo de 80 × 300","80 × 300 runner rug","Läufer 80 × 300"],[0.8,3,0.02],"deco",rug(true,true)),
  dining("slim_dresser",["Cómoda angosta de recibidor","Slim hall dresser","Schmale Dielenkommode"],[0.8,0.26,0.9],"storage",shoeCabinet(3,1,true),top),
  dining("parcel",["Buzón interior de paquetes con cerradura", "Indoor parcel box with smart lock", "Innen-Paketbox mit Smart Lock"],[0.5,0.42,0.65],"household",[
    box(0,-0.412,0.05,0.991,0.156,0.896,ink),
    ...[-0.448,0.448].map(x=>box(x,-0.024,0.043,0.102,0.924,0.912,ink)),
    box(0,0,0.005,0.988,0.988,0.116,charcoal),
    loft(0,-0.016,0.901,0.996,0.953,0.097,oakLight,0.976,0.914),
    box(0,0.439,0.126,0.901,0.101,0.591,blue),
    box(0,0.435,0.752,0.867,0.106,0.081,charcoal),
    box(0.263,0.484,0.444,0.211,0.03,0.173,ink),
    status(0.263,0.497,0.555,0.111,0.027,"lock"),
    box(0.264,0.497,0.469,0.127,0.013,0.052,steel),
  ],{slots:[lock]}),
  dining("doorbell",["Pantalla interior de timbre","Indoor doorbell display","Innenmonitor für Türklingel"],[0.2,0.04,0.26],"tech",[
    loft(0,-0.083,0.017,0.968,0.797,0.963,ivory,0.932,0.75),
    box(0,0.341,0.296,0.859,0.272,0.596,ink),
    box(0,0.479,0.35,0.76,0.026,0.479,"#50717d"),
    box(0,0.496,0.406,0.212,0.002,0.019,blue),
    ...[-0.221,0,0.221].map(x=>disk(x,0.449,0.154,0.125,0.075,0.071,steel,"z")),
    status(0.327,0.485,0.187,0.068,0.036,"bell"),
  ],{...wall,wall_y:1.32,slots:[bell]}),
];
