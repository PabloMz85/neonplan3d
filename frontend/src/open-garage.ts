import { printerModel } from "../../custom-extensions/printer.mjs";
import type { PackSlot, PartBind } from "./live-parts.ts";
import { box, disk, outline, stroke, type Point } from "./open-shapes.ts";
import type { PackItem, PackPart } from "./packs.ts";

const ink = "#232f39";
const slate = "#425765";
const steel = "#748a94";
const zinc = "#bdcbd0";
const rubber = "#22292f";
const wood = "#b68d64";
const ply = "#dbc39a";
const red = "#b24c48";
const blue = "#4d829e";
const green = "#618859";
const amber = "#e9ab52";
const teal = "#61b8a8";
const white = "#dce5de";
const glass = "#65919e";
const metalCase = "#506970";

function garage(
  id: string, [es, en, de]: [string, string, string], size: PackItem["size"], parts: PackPart[],
  options: Pick<PackItem, "mount" | "wall_y" | "light" | "vehicle" | "surface" | "slots" | "electric"> & Pick<PackItem, "group">,
): PackItem {
  return {
    id: `pablomz.open_garage_${id}`, name: { es, en, de }, size,
    room: ["garage"], mount: "floor", tags: ["garaje abierto", "open garage", "offene werkstatt"],
    parts, ...options,
  };
}

function evenly<T>(count: number, from: number, to: number, part: (position: number, index: number) => T): T[] {
  return Array.from({ length: count }, (_, i) => part(from + (to - from) * i / (count - 1), i));
}

function loft(x: number, z: number, y: number, w: number, d: number, h: number, color: string, tw: number, td: number): PackPart {
  return { ...box(x, z, y, w, d, h, color), shape: "loft", tw, td };
}

function side(points: Point[], x: number, width: number, color: string): PackPart {
  const part = outline(points, 0, width, color);
  return { ...part, axis: "x", x, z: part.x, w: part.d, d: part.w };
}

function strut(from: Point, to: Point, x: number, width: number, thickness: number, color: string): PackPart {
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
const charging: PackSlot = {
  ...activity, id: "charging", name: { es: "Estado de carga", en: "Charging state", de: "Ladestatus" },
};
const contact: PackSlot = {
  id: "contact", name: { es: "Contacto de apertura", en: "Opening contact", de: "Öffnungskontakt" },
  domains: ["binary_sensor", "input_boolean"],
};
const garageDoor: PackSlot = {
  id: "position", name: { es: "Posición del portón", en: "Garage door position", de: "Garagentorposition" },
  domains: ["cover", "binary_sensor", "input_boolean"],
};

const indicator = (x: number, z: number, y: number, w: number, h: number, slot = "activity"): PackPart =>
  ({ ...box(x, z, y, w, 0.017, h, teal), bind: { slot, kind: "blink" } });

function wheel(x: number, z: number, y: number, width: number, depth: number, height: number, open = false): PackPart[] {
  const hub = y + height / 2;
  const point = (angle: number, scale: number): Point =>
    [z + depth / 2 * scale * Math.cos(angle), hub + height / 2 * scale * Math.sin(angle)];
  return [
    ...(open ? [
      ...evenly(14, 0, 13, i => {
        const a = i * Math.PI / 7;
        const b = (i + 1) * Math.PI / 7;
        return side([point(a, 1), point(b, 1), point(b, 0.75), point(a, 0.75)], x, width, rubber);
      }),
      ...evenly(8, 0, 7, i => strut([z, hub], point(i * Math.PI / 4, 0.846), x, width * 0.43, 0.012, zinc)),
    ] : [
      disk(x, z, y, width, depth, height, rubber, "x"),
      ...[-1, 1].map(s => disk(x + s * width * 0.505, z, y + height * 0.17, 0.016, depth * 0.66, height * 0.66, steel, "x")),
    ]),
    disk(x, z, hub - height * 0.12, width + 0.021, depth * 0.24, height * 0.24, zinc, "x"),
  ];
}

function moped(scooter: boolean): PackPart[] {
  const rear: Point = [-0.303, 0.23];
  const front: Point = [0.312, 0.23];
  const color = scooter ? "#76a6a2" : red;
  return [
    ...wheel(0, rear[0], 0, 0.176, 0.356, 0.46, !scooter),
    ...wheel(0, front[0], 0, 0.145, 0.356, 0.46, !scooter),
    strut(rear, [-0.034, 0.39], 0, 0.31, 0.078, steel),
    ...[-0.101, 0.101].map(x => strut(front, [0.214, 0.785], x, 0.06, 0.045, zinc)),
    side(scooter ? [[-0.44, 0.36], [-0.27, 0.26], [0.194, 0.27], [0.23, 0.463], [0.267, 0.779],
      [0.133, 0.811], [0.042, 0.503], [-0.159, 0.47], [-0.19, 0.61], [-0.422, 0.572]]
      : [[-0.429, 0.495], [-0.251, 0.48], [-0.137, 0.336], [0.106, 0.31], [0.171, 0.489],
        [0.245, 0.693], [0.154, 0.742], [-0.03, 0.706], [-0.149, 0.606], [-0.386, 0.584]],
    0, scooter ? 0.60 : 0.48, color),
    box(0, scooter ? -0.035 : 0.045, 0.316, scooter ? 0.64 : 0.517, scooter ? 0.331 : 0.236, 0.11, ink),
    box(0, -0.248, 0.598, 0.489, 0.35, 0.065, rubber),
    box(0, 0.225, 0.81, 0.1, 0.074, 0.116, steel),
    box(0, 0.213, 0.911, 0.89, 0.041, 0.039, ink),
    ...[-0.432, 0.432].flatMap(x => [
      box(x, 0.205, 0.906, 0.109, 0.055, 0.049, rubber),
      strut([0.213, 0.922], [0.174, 0.975], x * 0.81, 0.028, 0.022, steel),
      box(x, 0.166, 0.969, 0.107, 0.043, 0.026, ink),
    ]),
    disk(0, 0.297, 0.706, 0.261, 0.086, 0.137, "#f5dfa4", "z"),
    box(0, -0.435, 0.502, 0.227, 0.04, 0.067, "#e65a49"),
    side([[0.159, 0.441], [0.244, 0.512], [0.366, 0.508], [0.444, 0.429], [0.425, 0.405], [0.19, 0.413]], 0, 0.267, color),
    ...(!scooter ? [strut([-0.416, 0.213], [0.066, 0.255], 0.301, 0.093, 0.069, steel)] : []),
  ];
}

function bicycle(x: number, offset: number, scale: number, color: string, electric: boolean, lift = 0): PackPart[] {
  const z = (position: number) => offset + position * scale;
  const y = (height: number) => lift + height * scale;
  const rear: Point = [z(-0.299), y(0.302)];
  const front: Point = [z(0.299), y(0.302)];
  const crank: Point = [z(-0.035), y(0.30)];
  const seat: Point = [z(-0.136), y(0.704)];
  const head: Point = [z(0.186), y(0.755)];
  const frame: [Point, Point][] = [[rear, seat], [rear, crank], [seat, crank], [crank, head], [seat, head], [head, front]];
  return [
    ...wheel(x, rear[0], y(0), 0.047, 0.342 * scale, 0.607 * scale, true),
    ...wheel(x, front[0], y(0), 0.047, 0.342 * scale, 0.607 * scale, true),
    ...frame.map(([from, to], i) => strut(from, to, x, 0.073, 0.039, i === 5 ? zinc : color)),
    strut(seat, [z(-0.163), y(0.846)], x, 0.077, 0.024, zinc),
    loft(x, z(-0.176), y(0.839), 0.192, 0.137 * scale, 0.05 * scale, rubber, 0.213, 0.152 * scale),
    strut(head, [z(0.175), y(0.937)], x, 0.071, 0.032, steel),
    box(x, z(0.188), y(0.922), 0.2 * (electric ? 1.8 : 1), 0.039 * scale, 0.035 * scale, rubber),
    disk(x, crank[0], y(0.231), 0.172, 0.105 * scale, 0.144 * scale, steel, "x"),
    ...[-1, 1].map(s => box(x + s * 0.107, z(-0.035 + s * 0.051), y(0.268 + s * 0.062), 0.09, 0.07 * scale, 0.03 * scale, rubber)),
    ...(electric ? [
      strut([z(0.014), y(0.379)], [z(0.114), y(0.604)], x, 0.187, 0.094, ink),
      disk(x, z(0.237), y(0.748), 0.12, 0.049 * scale, 0.084 * scale, "#fff0ba", "z"),
      indicator(x, z(0.05), y(0.397), 0.067, 0.027 * scale, "charging"),
    ] : []),
  ];
}

function wallBike(z: number, height: number, color: string): PackPart[] {
  return bicycle(0, 0, 0.88, color, false, height).map(part => ({
    ...part, x: -part.z, z: z + part.x, w: part.d, d: part.w,
    axis: part.axis === "x" ? "z" : part.axis,
    ...(part.shape === "loft" ? { tw: part.td, td: part.tw } : {}),
    ...(part.pts ? { pts: part.pts.map(([distance, y]): Point => [-distance, y]).reverse() } : {}),
  }));
}

function workbench(style: "wide" | "compact" | "drawers"): PackPart[] {
  const wide = style === "wide";
  const length = wide ? 0.48 : 0.379;
  return [
    ...[-0.429, 0.429].flatMap(x => [-0.39, 0.382].flatMap(z => [
      box(x, z, 0.039, 0.075, 0.097, 0.858, slate),
      box(x, z, 0, 0.103, 0.128, 0.049, rubber),
    ])),
    box(0, -0.011, 0.889, 0.996, 0.972, 0.111, ply),
    box(0, 0.459, 0.865, 0.964, 0.048, 0.041, wood),
    box(0, 0, 0.173, 0.89, 0.811, 0.072, steel),
    box(0, -0.381, 0.776, 0.914, 0.099, 0.082, slate),
    ...(style === "compact" ? [
      box(0, -0.019, 0.802, 0.899, 0.75, 0.071, blue),
      box(0, 0.365, 0.825, 0.221, 0.057, 0.022, zinc),
    ] : [
      box(-0.426 + length / 2, -0.028, 0.262, length, 0.72, 0.609, wide ? slate : blue),
      ...evenly(wide ? 5 : 4, 0.281, 0.734, y => [
        box(-0.426 + length / 2, 0.367, y, length - 0.027, 0.073, 0.099, wide ? blue : slate),
        box(-0.426 + length / 2, 0.416, y + 0.052, length * 0.55, 0.032, 0.021, zinc),
      ]).flat(),
    ]),
  ];
}

function pegboard(wide: boolean): PackPart[] {
  return [
    box(0, -0.134, 0, 0.998, 0.69, 0.991, wide ? wood : slate),
    ...evenly(13, -0.44, 0.44, x => evenly(8, 0.087, 0.897, y => box(x, 0.217, y, 0.014, 0.02, 0.013, ink))).flat(),
    ...[-0.47, 0.47].map(x => box(x, 0.014, 0.021, 0.057, 0.91, 0.951, steel)),
    ...[0.021, 0.952].map(y => box(0, 0.014, y, 0.984, 0.909, 0.044, steel)),
    ...[-0.348, -0.266, -0.184].flatMap((x, i) => [
      box(x, 0.32, 0.35 - i * 0.051, 0.018, 0.142, 0.355 + i * 0.058, zinc),
      disk(x, 0.321, 0.684, 0.053, 0.156, 0.107, steel, "z"),
      disk(x, 0.407, 0.714, 0.023, 0.023, 0.047, ink, "z"),
    ]),
    box(0.002, 0.333, 0.347, 0.029, 0.231, 0.401, wood),
    box(0.002, 0.329, 0.714, 0.179, 0.251, 0.092, zinc),
    ...[0.168, 0.235, 0.303].flatMap((x, i) => [
      box(x, 0.293, 0.34 + i * 0.029, 0.013, 0.117, 0.23, zinc),
      box(x, 0.357, 0.54 + i * 0.029, 0.045, 0.224, 0.173, i % 2 ? amber : red),
    ]),
    loft(0.244, 0.313, 0.082, 0.379, 0.309, 0.159, blue, 0.429, 0.36),
  ];
}

function bin(x: number, z: number, y: number, w: number, d: number, h: number, color: string): PackPart[] {
  return [
    loft(x, z, y, w * 0.84, d * 0.85, h * 0.39, color, w, d),
    ...[-1, 1].map(s => box(x + s * w * 0.448, z, y + h * 0.35, w * 0.105, d, h * 0.65, color)),
    box(x, z - d * 0.45, y + h * 0.35, w * 0.899, d * 0.10, h * 0.65, color),
    box(x, z + d * 0.433, y + h * 0.36, w * 0.899, d * 0.133, h * 0.37, color),
    box(x, z + d * 0.484, y + h * 0.455, w * 0.39, d * 0.035, h * 0.195, ply),
  ];
}

function rack(style: "industrial" | "narrow" | "medium"): PackPart[] {
  const heavy = style === "industrial";
  const paint = heavy ? red : style === "medium" ? blue : slate;
  const levels = heavy ? [0.133, 0.387, 0.642, 0.912] : [0.093, 0.301, 0.505, 0.714, 0.922];
  return [
    ...[-0.469, 0.469].flatMap(x => [-0.437, 0.437].flatMap(z => [
      box(x, z, 0.011, 0.051, 0.09, 0.989, paint),
      box(x, z, 0, 0.061, 0.109, 0.03, rubber),
      ...evenly(11, 0.126, 0.927, y => box(x, z + 0.048, y, 0.017, 0.01, 0.012, ink)),
    ])),
    ...levels.flatMap(y => [
      box(0, 0, y, 0.952, 0.938, 0.035, paint),
      box(0, -0.006, y + 0.034, 0.89, 0.858, 0.025, heavy ? steel : ply),
    ]),
    ...(heavy ? [
      ...bin(-0.29, 0.027, 0.192, 0.24, 0.75, 0.179, blue),
      ...bin(-0.01, 0.027, 0.192, 0.244, 0.75, 0.179, blue),
      ...bin(0.28, 0.027, 0.701, 0.247, 0.75, 0.191, slate),
    ] : style === "medium" ? [
      box(-0.24, -0.04, 0.36, 0.337, 0.65, 0.126, wood),
      box(0.23, -0.04, 0.36, 0.328, 0.65, 0.126, wood),
      ...[-0.24, 0.23].map(x => box(x, 0.295, 0.395, 0.109, 0.027, 0.041, ply)),
    ] : []),
  ];
}

function lockers(count: number, cabinet = false): PackPart[] {
  const doorWidth = 0.928 / count;
  const blueTone = cabinet ? slate : "#667b7a";
  const alt = cabinet ? blue : "#809591";
  return [
    box(0, 0, 0.031, 0.991, 0.952, 0.962, blueTone),
    box(0, 0, 0, 0.984, 0.938, 0.058, ink),
    ...Array.from({ length: count }, (_, i) => {
      const x = doorWidth * (i - (count - 1) / 2);
      return [
        box(x, 0.476, 0.078, doorWidth - 0.015, 0.037, 0.86, alt),
        ...(cabinet ? [] : evenly(5, 0.79, 0.885, y => box(x, 0.497, y, doorWidth * 0.6, 0.005, 0.008, ink))),
        box(x + doorWidth * 0.33, 0.495, 0.418, doorWidth * 0.109, 0.01, 0.132, zinc),
        box(x + doorWidth * 0.33, 0.495, 0.578, doorWidth * 0.067, 0.01, 0.027, rubber),
        ...(!cabinet ? [box(x - doorWidth * 0.16, 0.496, 0.7, doorWidth * 0.22, 0.006, 0.054, ply)] : []),
      ];
    }).flat(),
  ];
}

function freezer(wide: boolean): PackPart[] {
  return [
    box(0, 0, 0.038, 0.984, 0.971, 0.061, slate),
    ...[-0.449, 0.449].map(x => box(x, 0, 0.092, 0.082, 0.939, 0.767, wide ? "#c0cac5" : white)),
    ...[-0.428, 0.428].map(z => box(0, z, 0.09, 0.892, 0.094, 0.77, white)),
    box(0, 0, 0.097, 0.874, 0.815, 0.091, "#a9c2c7"),
    ...[-0.393, 0.393].map(x => box(x, 0, 0.79, 0.033, 0.848, 0.06, zinc)),
    ...[-0.35, 0.35].map(z => box(0, z, 0.771, 0.822, 0.044, 0.047, zinc)),
    ...evenly(6, -0.301, 0.3, x => box(x, 0.026, 0.743, 0.013, 0.719, 0.018, zinc)),
    ...bound([
      loft(0, 0, 0.86, 1, 0.983, 0.139, white, 0.972, 0.956),
      box(0, -0.439, 0.907, wide ? 0.356 : 0.404, 0.105, 0.04, slate),
    ], { slot: "contact", kind: "open", hinge: "bottom", amount: 72 }),
    ...evenly(6, 0.17, 0.329, y => box(0.331, 0.478, y, 0.229, 0.011, 0.012, steel)),
    indicator(-0.366, 0.481, 0.197, 0.059, 0.038),
  ];
}

function drinksFridge(): PackPart[] {
  return [
    box(0, -0.425, 0.06, 0.97, 0.133, 0.903, slate),
    ...[-0.447, 0.447].map(x => box(x, 0.007, 0.044, 0.094, 0.955, 0.947, slate)),
    box(0, 0, 0.923, 1, 0.97, 0.077, ink),
    box(0, 0, 0, 1, 0.968, 0.073, ink),
    ...[0.123, 0.323, 0.523, 0.724].flatMap((y, row) => [
      box(0, 0.013, y, 0.86, 0.804, 0.036, zinc),
      ...evenly(7, -0.338, 0.338, (x, i) => [
        disk(x, 0.351, y + 0.036, 0.077, 0.105, 0.12, [red, blue, green, amber][(i + row) % 4]!),
        disk(x, 0.351, y + 0.153, 0.064, 0.088, 0.017, zinc),
      ]).flat(),
    ]),
    ...bound([
      ...[-0.411, 0.411].map(x => box(x, 0.458, 0.072, 0.058, 0.061, 0.847, ink)),
      ...[0.068, 0.887].map(y => box(0, 0.458, y, 0.88, 0.064, 0.043, ink)),
      box(-0.364, 0.489, 0.31, 0.039, 0.021, 0.315, zinc),
      stroke([-0.365, 0.326], [0.356, 0.782], 0.476, 0.009, 0.012, glass),
    ], { slot: "contact", kind: "open", hinge: "right", amount: 92 }),
    indicator(0.336, 0.485, 0.954, 0.108, 0.023),
  ];
}

function machineWheel(x: number, z: number, diameter: number): PackPart[] {
  return wheel(x, z, 0, 0.097, diameter * 0.52, diameter);
}

function mower(kind: "push" | "ride" | "snow"): PackPart[] {
  const ride = kind === "ride";
  const snow = kind === "snow";
  const color = snow ? red : green;
  return [
    ...[-0.414, 0.414].flatMap(x => [
      ...machineWheel(x, -0.281, ride ? 0.448 : 0.335),
      ...(!snow ? machineWheel(x, 0.317, ride ? 0.29 : 0.254) : []),
    ]),
    loft(0, 0.018, 0.168, 0.835, 0.786, 0.152, color, 0.759, 0.749),
    ...(ride ? [
      loft(0, 0.248, 0.306, 0.618, 0.462, 0.288, color, 0.524, 0.369),
      box(0, 0.46, 0.375, 0.372, 0.039, 0.103, ink),
      ...[-0.192, 0.192].map(x => box(x, 0.449, 0.497, 0.182, 0.04, 0.055, "#f7e9ae")),
      box(0, -0.295, 0.314, 0.808, 0.34, 0.141, color),
      box(0, -0.237, 0.449, 0.451, 0.289, 0.084, rubber),
      strut([-0.351, 0.478], [-0.381, 0.708], 0, 0.458, 0.079, rubber),
      strut([0.13, 0.455], [0.033, 0.827], 0, 0.11, 0.047, slate),
      disk(0, 0.023, 0.82, 0.468, 0.25, 0.068, ink),
      disk(0, 0.023, 0.879, 0.191, 0.119, 0.014, steel),
      box(0.367, -0.052, 0.318, 0.178, 0.3, 0.058, ink),
    ] : [
      loft(0, -0.045, 0.275, 0.577, 0.343, snow ? 0.285 : 0.196, ink, 0.487, 0.28),
      ...evenly(5, -0.192, 0.192, x => box(x, -0.056, snow ? 0.561 : 0.471, 0.023, 0.203, 0.017, steel)),
      ...[-0.338, 0.338].flatMap(x => [
        strut([-0.175, 0.253], [-0.447, 0.927], x, 0.05, 0.04, zinc),
        strut([-0.376, 0.753], [-0.458, 0.956], x, 0.071, 0.042, rubber),
      ]),
      box(0, -0.467, 0.927, 0.75, 0.052, 0.047, rubber),
      ...(snow ? [
        box(0, 0.309, 0.087, 0.997, 0.355, 0.368, red),
        box(0, 0.489, 0.139, 0.833, 0.016, 0.262, ink),
        disk(0, 0.487, 0.185, 0.773, 0.025, 0.144, zinc, "x"),
        ...[-0.316, -0.126, 0.063, 0.252].map((x, i) => stroke([x - 0.092, 0.193], [x + 0.104, 0.331], 0.49, 0.016, 0.021, i % 2 ? zinc : steel)),
        disk(0.252, 0.189, 0.414, 0.258, 0.183, 0.303, red),
        strut([0.182, 0.68], [0.314, 0.813], 0.253, 0.239, 0.079, red),
      ] : [
        loft(0, -0.285, 0.222, 0.67, 0.312, 0.321, slate, 0.578, 0.249),
        ...evenly(5, 0.266, 0.5, y => box(0, -0.443, y, 0.481, 0.019, 0.018, ink)),
        box(0, 0.337, 0.269, 0.592, 0.119, 0.043, rubber),
      ]),
    ]),
  ];
}

function coil(x: number, y: number, rx: number, ry: number, z: number, color = rubber): PackPart[] {
  return evenly(18, 0, 17, i => {
    const point = (angle: number): Point => [x + rx * Math.cos(angle), y + ry * Math.sin(angle)];
    return stroke(point(i * Math.PI / 9), point((i + 1) * Math.PI / 9), z + i * 0.002, 0.037, 0.041, color);
  });
}

function charger(car: boolean): PackPart[] {
  const color = car ? white : slate;
  return [
    box(0, -0.302, 0.09, 0.91, 0.391, 0.836, slate),
    loft(-0.027, -0.079, 0.474, car ? 0.725 : 0.61, 0.743, 0.514, color, car ? 0.658 : 0.55, 0.681),
    box(-0.027, 0.305, 0.738, car ? 0.558 : 0.471, 0.043, 0.15, ink),
    indicator(-0.028, 0.332, 0.782, 0.318, 0.034, "charging"),
    box(0.043, 0.293, 0.458, 0.371, 0.405, 0.058, steel),
    ...coil(car ? 0.051 : -0.067, 0.273, car ? 0.329 : 0.271, 0.201, 0.306),
    box(0.324, 0.383, 0.238, 0.201, 0.219, 0.072, rubber),
    box(0.408, 0.419, 0.244, 0.163, 0.123, 0.055, zinc),
    ...(!car ? [box(-0.237, 0.401, 0.087, 0.374, 0.162, 0.13, ink)] : []),
  ];
}

function vacuum(washer: boolean): PackPart[] {
  const stem = washer ? amber : blue;
  return [
    ...[-0.374, 0.374].flatMap(x => machineWheel(x, -0.279, washer ? 0.238 : 0.199)),
    ...(washer ? [
      loft(0, 0.001, 0.078, 0.818, 0.77, 0.563, stem, 0.693, 0.63),
      box(0, 0.367, 0.204, 0.544, 0.056, 0.289, ink),
      ...evenly(6, 0.242, 0.465, y => box(0, 0.404, y, 0.412, 0.018, 0.011, steel)),
      ...[-0.31, 0.31].map(x => strut([-0.16, 0.515], [-0.296, 0.973], x, 0.087, 0.043, ink)),
      box(0, -0.301, 0.951, 0.732, 0.111, 0.048, rubber),
      ...coil(0.043, 0.38, 0.253, 0.189, 0.316),
      stroke([0.293, 0.338], [0.432, 0.899], 0.404, 0.027, 0.038, steel),
    ] : [
      disk(0, 0, 0.08, 0.884, 0.884, 0.575, zinc),
      disk(0, 0, 0.592, 0.937, 0.937, 0.207, stem),
      disk(0, 0, 0.766, 0.829, 0.829, 0.08, ink),
      ...[-0.174, 0.174].map(x => box(x, 0, 0.813, 0.063, 0.094, 0.15, rubber)),
      box(0, 0, 0.948, 0.406, 0.091, 0.051, rubber),
      ...coil(0, 0.354, 0.318, 0.226, 0.359),
      disk(0, 0.414, 0.38, 0.201, 0.167, 0.139, ink, "z"),
    ]),
    indicator(0, washer ? 0.365 : 0.377, washer ? 0.552 : 0.716, 0.12, 0.036),
  ];
}

function compressor(): PackPart[] {
  return [
    disk(0, 0.032, 0.104, 0.825, 0.613, 0.445, blue, "x"),
    ...[-0.416, 0.416].map(x => disk(x, 0.032, 0.141, 0.093, 0.53, 0.365, blue, "x")),
    ...wheel(-0.346, -0.29, 0, 0.139, 0.219, 0.232),
    box(0.321, 0.088, 0, 0.15, 0.26, 0.129, rubber),
    box(0.078, 0.07, 0.493, 0.56, 0.413, 0.098, ink),
    disk(0.096, 0.043, 0.573, 0.483, 0.352, 0.305, slate, "x"),
    ...evenly(6, -0.071, 0.269, x => box(x, 0.065, 0.782, 0.02, 0.27, 0.031, steel)),
    disk(-0.262, 0.077, 0.565, 0.158, 0.163, 0.163, zinc, "z"),
    disk(-0.262, 0.159, 0.582, 0.127, 0.014, 0.13, white, "z"),
    stroke([-0.261, 0.635], [-0.225, 0.675], 0.17, 0.01, 0.012, red),
    ...[-0.336, -0.185].map(x => strut([-0.302, 0.37], [-0.442, 0.75], x, 0.057, 0.034, steel)),
    box(-0.26, -0.441, 0.726, 0.203, 0.113, 0.065, rubber),
    box(0.179, 0.096, 0.867, 0.104, 0.103, 0.047, red),
    indicator(0.27, 0.253, 0.533, 0.087, 0.028),
  ];
}

function enclosedPrinter(): PackPart[] {
  const mechanism = printerModel().parts.slice(4, 8);
  return [
    box(0, 0, 0, 0.979, 0.969, 0.123, ink),
    box(0, -0.438, 0.119, 0.928, 0.088, 0.792, slate),
    ...[-0.453, 0.453].flatMap(x => [
      box(x, 0.002, 0.12, 0.063, 0.931, 0.81, metalCase),
      box(x, 0.407, 0.12, 0.069, 0.123, 0.841, ink),
    ]),
    box(0, -0.025, 0.91, 0.939, 0.928, 0.089, ink),
    ...evenly(9, -0.329, 0.329, x => box(x, -0.214, 0.999, 0.038, 0.251, 0.001, steel)),
    ...mechanism,
    box(0, -0.034, 0.173, 0.78, 0.692, 0.031, slate),
    ...bound([box(-0.19, 0.07, 0.204, 0.216, 0.188, 0.271, "#f7a640")], { slot: "progress", kind: "level" }),
    ...[0.128, 0.846].map(y => box(0, 0.436, y, 0.869, 0.071, 0.041, ink)),
    box(-0.377, 0.468, 0.419, 0.036, 0.035, 0.25, steel),
    box(0.223, 0.461, 0.028, 0.265, 0.06, 0.064, blue),
    indicator(0.22, 0.495, 0.052, 0.159, 0.019, "printing"),
    disk(0.272, -0.224, 0.684, 0.104, 0.235, 0.183, steel, "x"),
  ];
}

function trolley(welder: boolean): PackPart[] {
  return [
    ...[-0.365, 0.365].flatMap(x => [-0.344, 0.337].map(z => disk(x, z, 0, 0.091, 0.082, 0.09, rubber, "x"))),
    ...[-0.417, 0.417].flatMap(x => [-0.387, 0.391].map(z => box(x, z, 0.077, 0.075, 0.08, welder ? 0.61 : 0.848, slate))),
    ...[0.114, welder ? 0.61 : 0.872].map(y => box(0, 0, y, 0.935, 0.876, 0.063, welder ? slate : red)),
    ...(welder ? [
      loft(-0.126, 0.087, 0.659, 0.541, 0.631, 0.256, blue, 0.459, 0.556),
      box(-0.129, 0.404, 0.687, 0.413, 0.048, 0.19, ink),
      disk(-0.195, 0.437, 0.73, 0.128, 0.023, 0.093, zinc, "z"),
      indicator(0.008, 0.433, 0.783, 0.074, 0.026),
      disk(0.302, -0.2, 0.14, 0.281, 0.281, 0.651, "#65786d"),
      disk(0.302, -0.2, 0.761, 0.202, 0.202, 0.078, "#65786d"),
      disk(0.302, -0.2, 0.839, 0.093, 0.093, 0.074, zinc),
      ...coil(-0.04, 0.357, 0.31, 0.169, 0.406),
    ] : [
      box(0, -0.053, 0.162, 0.836, 0.746, 0.711, red),
      ...evenly(6, 0.229, 0.751, y => [
        box(0, 0.36, y, 0.82, 0.098, 0.081, slate),
        box(0, 0.421, y + 0.047, 0.536, 0.041, 0.016, zinc),
      ]).flat(),
      box(0, 0, 0.934, 0.86, 0.799, 0.032, rubber),
      box(0.468, 0, 0.851, 0.057, 0.627, 0.049, zinc),
    ]),
  ];
}

function drill(): PackPart[] {
  return [
    loft(0, -0.03, 0, 0.951, 0.888, 0.095, slate, 0.853, 0.789),
    disk(0, -0.273, 0.081, 0.175, 0.149, 0.763, zinc),
    loft(0, 0.046, 0.412, 0.711, 0.452, 0.043, steel, 0.681, 0.433),
    ...evenly(4, -0.224, 0.224, x => box(x, 0.051, 0.455, 0.028, 0.343, 0.008, ink)),
    box(0, -0.051, 0.749, 0.674, 0.742, 0.213, blue),
    box(0, 0.138, 0.72, 0.516, 0.145, 0.048, ink),
    disk(0, 0.146, 0.595, 0.222, 0.166, 0.149, zinc),
    disk(0, 0.146, 0.509, 0.049, 0.047, 0.112, slate),
    disk(0.354, 0.021, 0.796, 0.111, 0.124, 0.101, steel, "x"),
    ...[-0.052, 0.094, 0.188].map((z, i) => strut([0.019, 0.851], [z, 0.918 - i * 0.051], 0.417, 0.024, 0.021, zinc)),
    box(0, 0, 0.958, 0.596, 0.671, 0.041, slate),
    indicator(-0.234, 0.326, 0.79, 0.122, 0.036),
  ];
}

function saw(mitre: boolean): PackPart[] {
  return [
    ...[-0.38, 0.38].flatMap(x => [-0.328, 0.333].flatMap(z => [
      box(x, z, 0.025, 0.069, 0.102, mitre ? 0.65 : 0.735, slate),
      box(x, z, 0, 0.094, 0.134, 0.034, rubber),
    ])),
    box(0, 0, 0.21, 0.867, 0.732, 0.045, steel),
    box(0, 0, mitre ? 0.633 : 0.739, 0.996, 0.98, 0.069, steel),
    ...(mitre ? [
      disk(0, 0.05, 0.694, 0.481, 0.598, 0.07, slate),
      box(0, -0.207, 0.697, 0.698, 0.07, 0.109, zinc),
      strut([-0.232, 0.733], [-0.083, 0.922], 0, 0.231, 0.077, red),
      disk(0.032, 0.025, 0.746, 0.069, 0.353, 0.211, zinc, "x"),
      side([[-0.168, 0.867], [-0.1, 0.966], [0.09, 0.953], [0.215, 0.882], [0.16, 0.864]], 0.043, 0.155, red),
      box(0.039, 0.063, 0.957, 0.227, 0.303, 0.041, rubber),
    ] : [
      box(0, -0.108, 0.462, 0.598, 0.59, 0.282, blue),
      box(0, 0.087, 0.806, 0.074, 0.449, 0.015, ink),
      disk(0, 0.096, 0.702, 0.019, 0.341, 0.285, zinc, "x"),
      side([[-0.066, 0.866], [-0.012, 0.972], [0.2, 0.972], [0.259, 0.87]], 0, 0.103, amber),
      box(0.31, 0, 0.809, 0.077, 0.932, 0.077, zinc),
      box(0.308, 0.443, 0.801, 0.183, 0.097, 0.07, slate),
    ]),
    box(-0.293, 0.436, 0.589, 0.158, 0.079, 0.117, ink),
    indicator(-0.293, 0.481, 0.641, 0.081, 0.032),
  ];
}

function ladder(): PackPart[] {
  return [
    ...[-0.412, 0.412].flatMap(x => [
      strut([0.388, 0.041], [0.047, 0.936], x, 0.076, 0.049, zinc),
      strut([-0.405, 0.036], [0.047, 0.936], x, 0.076, 0.048, steel),
      strut([-0.229, 0.38], [0.238, 0.423], x, 0.042, 0.035, slate),
      ...[-0.407, 0.388].map(z => box(x, z, 0, 0.132, 0.147, 0.051, rubber)),
    ]),
    ...evenly(7, 0.14, 0.891, (y, i) => [
      box(0, 0.35 - i * 0.048, y, 0.808, 0.174, 0.023, zinc),
      box(0, 0.384 - i * 0.048, y + 0.022, 0.702, 0.069, 0.01, rubber),
    ]).flat(),
    box(0, 0.036, 0.941, 0.994, 0.283, 0.057, red),
  ];
}

function hexLights(): PackPart[] {
  const edges = new Map<string, [Point, Point]>();
  const radius = 0.29;
  for (let cell = -2; cell <= 2; cell++) {
    const x = cell * radius * 1.5;
    const z = (Math.abs(cell) % 2 - 0.5) * radius * Math.sqrt(3) / 2;
    const point = (i: number): Point => {
      const angle = i * Math.PI / 3;
      return [x + radius * Math.cos(angle), z + radius * Math.sin(angle)];
    };
    for (let i = 0; i < 6; i++) {
      const a = point(i);
      const b = point(i + 1);
      const key = [a, b].map(p => p.map(n => Math.round(n * 1000)).join(",")).sort().join("|");
      edges.set(key, [a, b]);
    }
  }
  return [...edges.values()].flatMap(([[x0, z0], [x1, z1]]) => {
    const x = (x0 + x1) / 5.4;
    const z = (z0 + z1) / 2.2;
    const angle = Math.atan2(z1 - z0, x1 - x0) * 180 / Math.PI;
    const length = radius / 2.7;
    return [
      { ...box(x, z, 0.257, length + 0.009, 0.044, 0.743, slate), rot: angle },
      emitter({ ...box(x, z, 0.025, length + 0.008, 0.032, 0.254, "#daeff5"), rot: angle }),
    ];
  });
}

const storage = { group: "storage" };
const tech = { group: "tech" };
const powered = { ...tech, electric: true, slots: [activity] };
const outdoor = { group: "outdoor" };
const vehicle = { group: "vehicle" };
const chargerOptions = { group: "energy", mount: "wall", wall_y: 1.13, electric: true, slots: [charging] } satisfies Pick<PackItem, "group" | "mount" | "wall_y" | "electric" | "slots">;
const appliances = { group: "appliance", electric: true, slots: [contact, activity] };
const signals = [
  { id: "stop", name: { es: "Luz roja", en: "Red light", de: "Rotes Licht" }, domains: ["binary_sensor", "switch", "input_boolean", "light"] },
  { id: "wait", name: { es: "Luz amarilla", en: "Amber light", de: "Gelbes Licht" }, domains: ["binary_sensor", "switch", "input_boolean", "light"] },
  { id: "go", name: { es: "Luz verde", en: "Green light", de: "Grünes Licht" }, domains: ["binary_sensor", "switch", "input_boolean", "light"] },
];

export const openGarage: readonly PackItem[] = [
  garage("motorcycle", ["Moto de calle", "Street motorcycle", "Straßenmotorrad"], [0.8, 2.1, 1.15], moped(false), { ...vehicle, vehicle: true }),
  garage("e_bike", ["Bicicleta eléctrica", "Electric bicycle", "E-Bike"], [0.62, 1.85, 1.1],
    bicycle(0, 0, 1, blue, true), { ...vehicle, vehicle: true, electric: true, slots: [charging] }),
  garage("bench", ["Banco de trabajo de 2 m", "Two-metre workbench", "Zwei-Meter-Werkbank"], [2, 0.75, 0.95], workbench("wide"), { group: "table", surface: true }),
  garage("pegboard", ["Panel de herramientas de 180 cm", "180 cm tool pegboard", "180-cm-Werkzeugwand"], [1.8, 0.1, 1], pegboard(true),
    { ...storage, mount: "wall", wall_y: 1.09 }),
  garage("heavy_rack", ["Estantería de carga pesada", "Heavy-duty storage rack", "Schwerlastregal"], [1.8, 0.6, 2], rack("industrial"), storage),
  garage("freezer", ["Congelador horizontal de 120 cm", "120 cm chest freezer", "120-cm-Gefriertruhe"], [1.2, 0.7, 0.88], freezer(false), appliances),
  garage("tyres", ["Estante para cuatro neumáticos", "Four-tyre rack", "Reifenregal für vier Reifen"], [1.1, 0.5, 1.35], [
    ...[-0.465, 0.465].flatMap(x => [-0.392, 0.391].map(z => box(x, z, 0, 0.061, 0.106, 0.977, slate))),
    ...[0.119, 0.499, 0.9].flatMap(y => [
      ...[-0.375, 0.376].map(z => box(0, z, y, 0.973, 0.113, 0.048, steel)),
      box(0, 0.003, y + 0.048, 0.906, 0.787, 0.039, slate),
    ]),
    ...evenly(4, -0.337, 0.337, x => wheel(x, 0, 0.534, 0.174, 0.801, 0.355, true)).flat(),
    ...bin(0.184, 0.036, 0.214, 0.447, 0.723, 0.237, blue),
  ], storage),
  garage("mower", ["Cortadora de césped de empuje", "Push lawn mower", "Handgeführter Rasenmäher"], [0.55, 1.45, 1], mower("push"), outdoor),
  garage("compressor", ["Compresor portátil", "Portable air compressor", "Tragbarer Kompressor"], [0.6, 0.35, 0.65], compressor(), powered),
  garage("bike_stand", ["Soporte de piso con dos bicicletas", "Floor stand with two bicycles", "Bodenständer mit zwei Fahrrädern"], [1, 1.8, 1.05], [
    ...[-0.337, 0.342].map(z => box(0, z, 0, 0.979, 0.074, 0.052, steel)),
    ...[-0.282, 0.279].flatMap(x => [
      ...bicycle(x, x < 0 ? 0.014 : -0.014, 0.95, x < 0 ? red : green, false, 0.037),
      ...[-0.076, 0.076].map(dx => strut([-0.393, 0.042], [-0.298, 0.284], x + dx, 0.039, 0.035, slate)),
    ]),
  ], vehicle),
  garage("light_strip", ["Luminaria lineal de taller", "Linear workshop fixture", "Lineare Werkstattleuchte"], [1.5, 0.2, 0.12], [
    box(0, 0, 0.365, 0.998, 0.976, 0.634, slate),
    ...[-0.472, 0.472].map(x => box(x, 0, 0.211, 0.048, 0.986, 0.491, steel)),
    ...[-0.226, 0.226].map(z => emitter(box(0, z, 0.052, 0.891, 0.261, 0.344, white))),
    box(0, 0, 0.248, 0.952, 0.11, 0.122, ink),
  ], { group: "lamp", mount: "ceiling", light: "strip" }),
  garage("door_motor", ["Motor de portón con riel", "Rail-mounted garage door opener", "Garagentorantrieb mit Schiene"], [0.4, 3, 0.2], [
    loft(0, -0.354, 0.019, 0.979, 0.282, 0.75, white, 0.907, 0.251),
    box(0, -0.354, 0.759, 0.673, 0.142, 0.239, slate),
    box(0, 0.118, 0.631, 0.332, 0.739, 0.197, zinc),
    box(0, 0.118, 0.566, 0.155, 0.739, 0.111, slate),
    ...[-0.148, 0.371].map(z => box(0, z, 0.792, 0.57, 0.053, 0.199, steel)),
    ...bound([
      box(0, -0.219, 0.468, 0.513, 0.072, 0.201, rubber),
      strut([-0.231, 0.48], [-0.159, 0.086], 0, 0.092, 0.044, steel),
      box(0, -0.181, 0.072, 0.113, 0.021, 0.066, red),
    ], { slot: "position", kind: "slide", amount: 0.599 }),
  ], { ...tech, mount: "ceiling", electric: true, slots: [garageDoor] }),
  garage("enclosed_printer", ["Impresora 3D cerrada", "Enclosed 3D printer", "Geschlossener 3D-Drucker"], [0.5, 0.5, 0.6], enclosedPrinter(),
    { ...tech, mount: "surface", electric: true, slots: printerModel().slots }),
  garage("wallbox", ["Cargador de auto eléctrico con cable", "EV wallbox with cable holder", "Wallbox mit Kabelhalter"], [0.45, 0.3, 0.7], charger(true),
    chargerOptions),
  garage("wall_bikes", ["Soporte mural con dos bicicletas", "Wall holder with two bicycles", "Wandhalter mit zwei Fahrrädern"], [1.2, 0.5, 1.1], [
    box(0, -0.43, 0.089, 0.992, 0.121, 0.217, slate),
    ...[-0.3, 0.3].flatMap(x => [
      box(x, -0.133, 0.13, 0.09, 0.63, 0.089, zinc),
      box(x, 0.2, 0.172, 0.149, 0.18, 0.099, rubber),
    ]),
    ...wallBike(-0.257, 0.147, red),
    ...wallBike(0.162, 0.04, blue),
  ], { ...vehicle, mount: "wall", wall_y: 0.9 }),
  garage("vacuum", ["Aspiradora de taller", "Wet and dry workshop vacuum", "Werkstattsauger"], [0.45, 0.45, 0.6], vacuum(false), powered),
  garage("cabinet", ["Armario alto de taller", "Tall workshop cabinet", "Hoher Werkstattschrank"], [1, 0.5, 2], lockers(2, true), storage),
  garage("bench_120", ["Banco de trabajo de 120 cm", "120 cm workbench", "120-cm-Werkbank"], [1.2, 0.7, 1], workbench("compact"), { group: "table", surface: true }),
  garage("bench_150", ["Banco de trabajo de 150 cm con cajones", "150 cm workbench with drawers", "150-cm-Werkbank mit Schubladen"], [1.5, 0.7, 1], workbench("drawers"),
    { group: "table", surface: true }),
  garage("pegboard_120", ["Panel de herramientas de 120 cm", "120 cm tool pegboard", "120-cm-Werkzeugwand"], [1.2, 0.1, 1], pegboard(false),
    { ...storage, mount: "wall", wall_y: 1.1 }),
  garage("trolley", ["Carro de herramientas con cajonera", "Tool trolley with drawers", "Werkstattwagen mit Schubladen"], [0.8, 0.46, 1], trolley(false),
    { ...storage, surface: true }),
  garage("rack_90", ["Estantería metálica de 90 cm", "90 cm boltless shelf", "90-cm-Steckregal"], [0.9, 0.45, 1.8], rack("narrow"), storage),
  garage("rack_120", ["Estantería metálica de 120 cm", "120 cm boltless shelf", "120-cm-Steckregal"], [1.2, 0.5, 1.8], rack("medium"), storage),
  garage("bins", ["Seis cajas apilables de taller", "Six stacking workshop bins", "Sechs stapelbare Werkstattboxen"], [1.3, 0.42, 1], [
    ...[-0.318, 0, 0.318].flatMap((x, i) => [
      ...bin(x, 0, 0.027, 0.309, 0.936, 0.434, i === 1 ? slate : blue),
      ...bin(x, 0.006, 0.49, 0.302, 0.917, 0.447, i === 1 ? blue : slate),
      ...[-0.43, 0.44].map(z => box(x, z, 0, 0.284, 0.079, 0.051, rubber)),
    ]),
  ], storage),
  garage("locker_2", ["Taquilla metálica de dos puertas", "Two-door locker", "Zweitüriger Spind"], [0.6, 0.5, 1.8], lockers(2), storage),
  garage("locker_4", ["Taquilla metálica de cuatro puertas", "Four-door locker", "Viertüriger Spind"], [1.2, 0.5, 1.8], lockers(4), storage),
  garage("repair_stand", ["Soporte de reparación de bicicletas", "Bicycle repair stand", "Fahrrad-Montageständer"], [0.7, 0.7, 1.5], [
    ...[-0.4, 0.4].flatMap(x => [
      strut([0.349, 0.034], [-0.316, 0.121], x * 0.83, 0.118, 0.056, slate),
      box(x, 0.383, 0, 0.159, 0.129, 0.051, rubber),
    ]),
    box(0, -0.312, 0.01, 0.767, 0.123, 0.062, slate),
    disk(0, -0.179, 0.07, 0.113, 0.113, 0.665, blue),
    disk(0, -0.179, 0.624, 0.087, 0.087, 0.274, zinc),
    box(0, 0.051, 0.864, 0.117, 0.534, 0.063, blue),
    ...[-0.071, 0.071].map(x => box(x, 0.295, 0.824, 0.067, 0.174, 0.154, rubber)),
    box(0.203, -0.164, 0.477, 0.362, 0.373, 0.035, slate),
    box(0.229, -0.058, 0.508, 0.313, 0.071, 0.08, slate),
  ], vehicle),
  garage("bike_charger", ["Cargador mural para bicicleta eléctrica", "Wall charger for an e-bike", "Wandladestation für E-Bikes"], [0.45, 0.28, 0.6], charger(false),
    chargerOptions),
  garage("drill", ["Taladro de columna", "Floor drill press", "Säulenbohrmaschine"], [0.45, 0.6, 1.7], drill(), powered),
  garage("table_saw", ["Sierra circular de mesa", "Table saw", "Tischkreissäge"], [1.4, 0.85, 1.05], saw(false), powered),
  garage("mitre_saw", ["Ingletadora con caballete", "Mitre saw with stand", "Kappsäge auf Gestell"], [1.6, 0.6, 1.25], saw(true), powered),
  garage("welder", ["Soldadora con carro", "Welder on trolley", "Schweißgerät auf Wagen"], [0.55, 0.9, 1.15], trolley(true), powered),
  garage("pressure_washer", ["Hidrolavadora con manguera", "Pressure washer with hose", "Hochdruckreiniger mit Schlauch"], [0.4, 0.45, 0.95], vacuum(true), powered),
  garage("ladder", ["Escalera de tijera", "Step ladder", "Stehleiter"], [0.55, 0.8, 1.75], ladder(), { group: "household" }),
  garage("freezer_160", ["Congelador horizontal de 160 cm", "160 cm chest freezer", "160-cm-Gefriertruhe"], [1.6, 0.75, 0.88], freezer(true), appliances),
  garage("drinks_fridge", ["Heladera exhibidora de bebidas", "Drinks display fridge", "Getränkekühlschrank"], [0.6, 0.62, 1.45], drinksFridge(), appliances),
  garage("ride_mower", ["Tractor cortacésped", "Ride-on mower", "Aufsitzmäher"], [1, 1.8, 1.1], mower("ride"), outdoor),
  garage("snow_blower", ["Quitanieves de empuje", "Walk-behind snow blower", "Handgeführte Schneefräse"], [0.7, 1.4, 1.05], mower("snow"), outdoor),
  garage("lift", ["Elevador de autos de dos columnas", "Two-post car lift", "Zweisäulen-Hebebühne"], [3.6, 1.4, 3], [
    ...[-0.421, 0.421].flatMap(x => [
      box(x, 0.006, 0, 0.153, 0.532, 0.019, slate),
      box(x, 0, 0.016, 0.081, 0.289, 0.961, blue),
      box(x, 0.147, 0.098, 0.05, 0.044, 0.782, ink),
      box(x, 0.148, 0.21, 0.071, 0.062, 0.173, steel),
      ...[-0.361, 0.364].flatMap(z => [
        { ...box(x * 0.714, z * 0.522, 0.251, 0.289, 0.084, 0.032, amber), rot: Math.sign(x * z) * 28 },
        disk(x * 0.449, z, 0.278, 0.063, 0.161, 0.031, rubber),
      ]),
    ]),
    box(0, 0, 0.941, 0.923, 0.21, 0.059, blue),
    box(0.427, 0.179, 0.446, 0.106, 0.17, 0.167, slate),
    indicator(0.43, 0.274, 0.55, 0.053, 0.019),
  ], { ...vehicle, electric: true, slots: [activity] }),
  garage("stops", ["Par de topes de estacionamiento", "Pair of parking wheel stops", "Parkstopper-Paar"], [1.6, 0.2, 0.1], [
    ...[-0.261, 0.261].flatMap(x => [
      loft(x, 0, 0, 0.471, 0.935, 0.995, rubber, 0.381, 0.602),
      ...[-0.123, -0.047, 0.066, 0.139].map(dx => box(x + dx, 0, 0.996, 0.035, 0.577, 0.004, amber)),
    ]),
  ], vehicle),
  garage("parking_signal", ["Semáforo de estacionamiento", "Parking signal with three lamps", "Dreifarbige Parkampel"], [0.14, 0.08, 0.36], [
    loft(0, -0.057, 0, 0.992, 0.86, 0.994, ink, 0.88, 0.78),
    ...signals.flatMap((slot, i) => {
      const y = 0.702 - i * 0.268;
      return [
        disk(0, 0.345, y - 0.02, 0.613, 0.263, 0.226, steel, "z"),
        { ...disk(0, 0.474, y, 0.463, 0.039, 0.185, ["#ee665a", amber, teal][i]!, "z"), bind: { slot: slot.id, kind: "glow" as const } },
      ];
    }),
  ], { ...vehicle, mount: "wall", wall_y: 1.27, electric: true, slots: signals }),
  garage("scooter", ["Motocicleta tipo scooter", "Motor scooter", "Motorroller"], [0.7, 1.85, 1.2], moped(true), { ...vehicle, vehicle: true }),
  garage("light_hex", ["Panel LED de hexágonos para garaje", "Hexagon garage LED array", "Sechseck-LED-Garagenleuchte"], [2.7, 1.1, 0.04], hexLights(),
    { group: "lamp", mount: "ceiling", light: "panel" }),
  garage("light_tripod", ["Reflector de taller con trípode", "Tripod workshop floodlight", "Baustrahler auf Stativ"], [0.8, 0.8, 1.8], [
    ...[[0, -0.429], [-0.385, 0.31], [0.385, 0.31]].flatMap(([x, z]) => [
      strut([z!, 0.043], [0.004, 0.294], x! * 0.55, 0.061, 0.033, amber),
      box(x!, z!, 0, 0.127, 0.106, 0.047, rubber),
    ]),
    ...[-0.385, 0.385].map(x => stroke([x, 0.041], [0, 0.295], 0.149, 0.058, 0.033, amber)),
    disk(0, 0, 0.035, 0.111, 0.111, 0.575, amber),
    disk(0, 0, 0.553, 0.073, 0.073, 0.29, zinc),
    box(0, 0.009, 0.823, 0.724, 0.123, 0.029, amber),
    ...[-0.242, 0.242].flatMap(x => [
      box(x, 0.059, 0.835, 0.442, 0.232, 0.157, ink),
      box(x, 0.172, 0.852, 0.402, 0.035, 0.124, steel),
      emitter(box(x, 0.193, 0.867, 0.326, 0.014, 0.095, "#fff0bc")),
    ]),
  ], { group: "lamp", light: "floor" }),
];
