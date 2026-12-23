import type { PackSlot, PartBind } from "./live-parts.ts";
import { box, disk, outline, stroke, type Point } from "./open-shapes.ts";
import type { PackItem, PackPart } from "./packs.ts";

const charcoal = "#293841";
const frame = "#405763";
const zinc = "#859ba3";
const pale = "#c5d2d3";
const enamel = "#e3e7df";
const iron = "#667981";
const aqua = "#5ba7b6";
const mint = "#69bcaa";
const copper = "#c58a63";
const orange = "#eaa35f";
const wood = "#b98c65";
const plywood = "#d9b786";
const blue = "#587eaa";
const red = "#db6457";
const glass = "#65a5b0";

function utility(
  id: string, [es, en, de]: [string, string, string], size: PackItem["size"], parts: PackPart[],
  group: string, options: Pick<PackItem, "mount" | "wall_y" | "light" | "slots" | "room" | "surface"> = {},
): PackItem {
  return {
    id: `pablomz.open_utility_${id}`, name: { es, en, de }, size, group,
    room: ["utility", "garage"], mount: "floor", tags: ["lavadero abierto", "instalaciones abiertas", "open utility", "offene haustechnik"],
    electric: !!(options.light || options.slots?.length),
    parts, ...options,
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

function emitter(part: PackPart): PackPart {
  return { ...part, glow: true };
}

function underside(part: PackPart): PackPart {
  return { ...part, shape: "poly", axis: "y", pts: [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]] };
}

function linked(part: PackPart, slot: string, kind: PartBind["kind"]): PackPart {
  return { ...part, bind: { slot, kind } };
}

const activity: PackSlot = {
  id: "activity", name: { es: "Estado del equipo", en: "Equipment status", de: "Gerätestatus" },
  domains: ["binary_sensor", "sensor", "switch", "input_boolean"],
};
const heating: PackSlot = {
  id: "heating", name: { es: "Estado de calefacción", en: "Heating state", de: "Heizstatus" },
  domains: ["binary_sensor", "sensor", "switch", "input_boolean"],
};
const level: PackSlot = {
  id: "level", name: { es: "Nivel (%)", en: "Level (%)", de: "Füllstand (%)" },
  domains: ["sensor", "number", "input_number"],
};
const charge: PackSlot = {
  ...level, id: "charge", name: { es: "Carga de la batería (%)", en: "Battery charge (%)", de: "Batterieladung (%)" },
};
const running: PackSlot = {
  id: "fan", name: { es: "Ventilador en marcha", en: "Fan running", de: "Lüfter in Betrieb" },
  domains: ["fan", "binary_sensor", "switch", "input_boolean"],
};
const door: PackSlot = {
  id: "door", name: { es: "Contacto de apertura", en: "Opening contact", de: "Öffnungskontakt" },
  domains: ["binary_sensor", "input_boolean"],
};
const leak: PackSlot = {
  id: "leak", name: { es: "Detección de fuga", en: "Leak detected", de: "Leck erkannt" },
  domains: ["binary_sensor", "input_boolean"],
};
const charging: PackSlot = {
  ...activity, id: "charging", name: { es: "Estado de carga", en: "Charging state", de: "Ladestatus" },
};

const active = { slots: [activity] };
const warm = { slots: [heating] };
const wall = { mount: "wall", wall_y: 1.15 } as const;
const ceiling = { mount: "ceiling" } as const;

function status(x: number, z: number, y: number, w: number, h: number, slot = "activity"): PackPart {
  return linked(box(x, z, y, w, 0.016, h, mint), slot, "blink");
}

function gauge(x: number, z: number, y: number, w: number, h: number, slot: string): PackPart[] {
  return [
    box(x, z, y - 0.012, w * 1.5, 0.021, h + 0.022, charcoal),
    linked(box(x, z + 0.014, y, w, 0.012, h, aqua), slot, "level"),
    ...evenly(4, y, y + h, mark => box(x + w * 1.18, z + 0.003, mark, w * 0.5, 0.021, 0.006, zinc)),
  ];
}

function cabinet(x: number, z: number, y: number, w: number, d: number, h: number, color = enamel): PackPart[] {
  return [
    loft(x, z, y, w, d, h * 0.91, color, w * 0.97, d * 0.963),
    loft(x, z - d * 0.013, y + h * 0.91, w * 0.973, d * 0.96, h * 0.09, pale, w * 0.936, d * 0.931),
  ];
}

function louvers(count: number, from: number, to: number, z: number, width: number, color = frame): PackPart[] {
  return evenly(count, from, to, y => box(0, z, y, width, 0.016, 0.011, color));
}

function pipe(x: number, z: number, y: number, height: number, diameter: number, color = copper): PackPart[] {
  return [
    disk(x, z, y, diameter, diameter, height, color),
    disk(x, z, y + height * 0.28, diameter * 1.28, diameter * 1.28, height * 0.18, zinc),
    disk(x, z, y + height * 0.72, diameter * 1.38, diameter * 1.38, height * 0.13, color),
  ];
}

function boiler(tower: boolean): PackPart[] {
  return [
    ...cabinet(0, -0.019, tower ? 0.031 : 0.166, 0.96, 0.891, tower ? 0.93 : 0.825),
    box(0, 0.431, tower ? 0.69 : 0.335, 0.65, 0.042, tower ? 0.21 : 0.194, frame),
    box(-0.109, 0.456, tower ? 0.777 : 0.395, 0.27, 0.021, tower ? 0.076 : 0.079, charcoal),
    ...evenly(3, -0.23, -0.017, x => box(x, 0.471, tower ? 0.74 : 0.369, 0.049, 0.009, 0.016, glass)),
    status(0.218, 0.465, tower ? 0.801 : 0.424, 0.061, 0.028, "heating"),
    ...(tower ? [
      box(0, 0.432, 0.092, 0.844, 0.053, 0.555, pale),
      box(0.345, 0.463, 0.301, 0.043, 0.026, 0.193, zinc),
      ...louvers(5, 0.13, 0.215, 0.466, 0.705, zinc),
      ...[-0.347, 0.347].map(x => box(x, 0, 0, 0.162, 0.796, 0.046, charcoal)),
    ] : [
      ...evenly(5, -0.342, 0.342, x => pipe(x, 0.091, 0, 0.182, 0.091)).flat(),
      disk(0.367, -0.171, 0.893, 0.185, 0.185, 0.107, zinc),
    ]),
  ];
}

function tank(kind: "buffer" | "small" | "large" | "wall"): PackPart[] {
  const width = kind === "buffer" ? 0.929 : kind === "wall" ? 0.934 : 0.88;
  const color = kind === "buffer" ? frame : kind === "large" ? "#b9ccc9" : enamel;
  return [
    disk(0, 0, 0.098, width, width, 0.776, color),
    disk(0, 0, 0.841, width * 0.95, width * 0.95, 0.083, color),
    disk(0, 0, 0.914, width * 0.76, width * 0.76, 0.042, pale),
    disk(0, 0, 0.061, width * 0.89, width * 0.89, 0.068, color),
    ...(kind === "wall" ? [
      ...[-0.217, 0.217].map(x => pipe(x, 0.03, 0, 0.101, 0.095)).flat(),
      box(0, -0.38, 0.56, 0.68, 0.193, 0.10, zinc),
    ] : [
      disk(0, 0, 0.003, width * 0.84, width * 0.84, 0.088, charcoal),
      ...[-0.174, 0.174].map(x => pipe(x, 0, 0.949, 0.051, 0.121)).flat(),
    ]),
    ...(kind === "buffer" ? gauge(0, 0.461, 0.359, 0.071, 0.387, "level") : [
      loft(0, 0.415, 0.231, 0.433, 0.112, 0.228, frame, 0.403, 0.104),
      disk(0, 0.478, 0.352, 0.092, 0.023, 0.037, pale, "z"),
      status(0.132, 0.478, 0.27, 0.061, 0.028, "heating"),
      box(0, 0.453, 0.63, 0.347, 0.027, 0.044, kind === "large" ? blue : zinc),
    ]),
  ];
}

function manifold(): PackPart[] {
  return [
    box(0, -0.308, 0.079, 0.984, 0.369, 0.88, pale),
    ...[-0.473, 0.473].map(x => box(x, 0.008, 0.081, 0.044, 0.93, 0.875, frame)),
    box(0, 0.003, 0.914, 0.984, 0.959, 0.053, frame),
    ...[0.356, 0.731].map(y => disk(0, 0.113, y, 0.887, 0.51, 0.056, copper, "x")),
    ...evenly(7, -0.335, 0.335, (x, i) => [
      ...pipe(x, 0.089, 0.018, 0.339, 0.043),
      ...pipe(x, 0.149, 0.397, 0.35, 0.046, zinc),
      disk(x, 0.125, 0.782, 0.072, 0.326, 0.067, i % 2 ? red : blue),
    ]).flat(),
    disk(-0.384, 0.412, 0.832, 0.115, 0.107, 0.079, enamel, "z"),
    status(0.354, 0.467, 0.842, 0.079, 0.028, "heating"),
  ];
}

function fan(x: number, y: number, rx: number, ry: number, front = 0.464): PackPart[] {
  const point = (angle: number, scale: number): Point => [x + rx * Math.cos(angle) * scale, y + ry * Math.sin(angle) * scale];
  const bind: PartBind = { slot: "fan", kind: "spin", axis: "z" };
  return [
    disk(x, front - 0.055, y - ry, rx * 2.08, 0.075, ry * 2, charcoal, "z"),
    ...Array.from({ length: 5 }, (_, i) => {
      const a = i * 2 * Math.PI / 5;
      return { ...outline([point(a, 0.12), point(a - 0.19, 0.45), point(a + 0.15, 0.91),
        point(a + 0.57, 0.89), point(a + 0.37, 0.43)], front - 0.008, 0.025, zinc), bind };
    }),
    disk(x, front + 0.013, y - ry * 0.231, rx * 0.49, 0.029, ry * 0.462, frame, "z"),
    ...evenly(7, y - ry * 0.817, y + ry * 0.817, mark => {
      const w = Math.sqrt(1 - ((mark - y) / ry) ** 2);
      return box(x, front + 0.027, mark, 2 * rx * w, 0.012, ry * 0.047, pale);
    }),
  ];
}

function heatPump(large: boolean): PackPart[] {
  // Put the two fans in independent groups so each spins around its own hub.
  const fans = large ? [[0.297, "fan"], [0.701, "upper_fan"]] as const : [[0.531, "fan"]] as const;
  return [
    box(0, -0.105, 0.064, 0.966, 0.738, 0.889, enamel),
    box(0, -0.017, 0.942, 0.996, 0.944, 0.055, frame),
    ...[-0.353, 0.353].map(x => box(x, 0.006, 0, 0.176, 0.869, 0.072, charcoal)),
    ...[-0.451, 0.451].map(x => box(x, 0.371, 0.085, 0.079, 0.16, 0.867, pale)),
    ...fans.flatMap(([y, slot]) => fan(large ? -0.057 : -0.107, y, large ? 0.325 : 0.286, large ? 0.171 : 0.369)
      .map(p => p.bind ? { ...p, bind: { ...p.bind, slot } } : p)),
    box(0.35, 0.391, 0.117, 0.181, 0.135, 0.792, pale),
    ...evenly(10, 0.207, 0.79, y => box(0.349, 0.466, y, 0.123, 0.011, 0.021, iron)),
    status(0.346, 0.466, 0.841, 0.087, 0.025, "heating"),
  ];
}

function ventilation(): PackPart[] {
  return [
    ...cabinet(0, -0.092, 0.061, 0.961, 0.801, 0.729, pale),
    ...[-0.307, 0.307].flatMap(x => [-0.217, 0.089].flatMap(z => pipe(x, z, 0.767, 0.232, 0.237, zinc))),
    box(0, 0.333, 0.084, 0.881, 0.075, 0.642, frame),
    ...fan(-0.12, 0.393, 0.277, 0.26, 0.398),
    box(0.293, 0.415, 0.353, 0.197, 0.049, 0.228, charcoal),
    status(0.295, 0.451, 0.475, 0.105, 0.032),
  ];
}

function radiator(): PackPart[] {
  return [
    box(0, -0.269, 0.06, 0.935, 0.33, 0.866, pale),
    ...evenly(9, -0.448, 0.448, (x, i) =>
      loft(x, 0.066, 0.08, 0.092, 0.776, 0.887, i % 3 === 1 ? enamel : pale, 0.082, 0.731)),
    box(0, 0.016, 0.062, 0.938, 0.69, 0.027, frame),
    ...[-0.361, 0.361].map(x => pipe(x, 0.086, 0.015, 0.065, 0.085, zinc)).flat(),
    status(0.302, 0.467, 0.126, 0.057, 0.017, "heating"),
  ];
}

function infrared(onCeiling: boolean): PackPart[] {
  return onCeiling ? [
    box(0, 0, 0.21, 0.994, 0.993, 0.789, frame),
    loft(0, 0, 0.115, 0.949, 0.902, 0.12, pale, 0.989, 0.969),
    linked(underside(box(0, 0, 0.055, 0.925, 0.881, 0.067, orange)), "heating", "glow"),
    ...[-0.475, 0.475].map(x => box(x, 0, 0.099, 0.02, 0.964, 0.131, pale)),
  ] : [
    box(0, -0.076, 0.005, 0.991, 0.823, 0.99, frame),
    box(0, 0.382, 0.025, 0.964, 0.16, 0.943, pale),
    linked(box(0, 0.472, 0.057, 0.892, 0.027, 0.875, orange), "heating", "glow"),
    ...[-0.467, 0.467].map(x => box(x, 0.42, 0.024, 0.034, 0.145, 0.943, enamel)),
    box(0.407, 0.484, 0.056, 0.048, 0.016, 0.041, zinc),
  ];
}

function waterMachine(pump: boolean): PackPart[] {
  return pump ? [
    box(0, 0, 0, 0.958, 0.94, 0.091, frame),
    disk(-0.253, 0.064, 0.094, 0.413, 0.635, 0.498, blue, "x"),
    disk(-0.46, 0.064, 0.144, 0.058, 0.466, 0.398, zinc, "x"),
    disk(0.177, 0.064, 0.151, 0.493, 0.507, 0.414, iron, "x"),
    ...evenly(8, -0.021, 0.344, x => disk(x, 0.064, 0.144, 0.02, 0.559, 0.437, pale, "x")),
    ...pipe(-0.26, 0.063, 0.548, 0.402, 0.191, copper),
    disk(-0.257, 0.215, 0.702, 0.185, 0.126, 0.164, enamel, "z"),
    box(0.215, 0.07, 0.559, 0.259, 0.246, 0.118, frame),
    status(0.243, 0.203, 0.591, 0.093, 0.033),
  ] : [
    ...cabinet(0, 0.019, 0.032, 0.957, 0.895, 0.937, "#c7d7d4"),
    box(0, 0.436, 0.744, 0.651, 0.074, 0.149, frame),
    box(-0.12, 0.477, 0.786, 0.245, 0.019, 0.067, aqua),
    status(0.212, 0.479, 0.792, 0.067, 0.036),
    ...gauge(0, 0.471, 0.153, 0.112, 0.511, "level"),
    ...[-0.291, 0.291].map(x => pipe(x, -0.4, 0.816, 0.171, 0.11, blue)).flat(),
  ];
}

function electricalBox(rows: number, meters: boolean): PackPart[] {
  return [
    ...cabinet(0, -0.07, 0.006, 0.992, 0.844, 0.986, pale),
    box(0, 0.379, 0.092, 0.857, 0.135, 0.787, frame),
    ...evenly(rows, 0.221, 0.765, (y, row) => [
      box(0, 0.444, y, 0.757, 0.063, meters && row === 0 ? 0.143 : 0.096, pale),
      ...evenly(meters ? 6 : 8, -0.286, 0.286, (x, i) => [
        box(x, 0.478, y + 0.027, meters ? 0.087 : 0.068, 0.025, 0.043, i % 4 === 1 ? blue : charcoal),
        box(x, 0.489, y + 0.031, 0.024, 0.013, 0.018, i % 4 === 1 ? red : zinc),
      ]).flat(),
    ]).flat(),
    status(0.325, 0.452, 0.876, 0.099, 0.031),
    box(-0.299, 0.432, 0.854, 0.28, 0.074, 0.032, enamel),
  ];
}

function battery(stack: boolean): PackPart[] {
  const cases = stack ? [0.07, 0.366, 0.662] : [0.09];
  const height = stack ? 0.276 : 0.85;
  return [
    box(0, -0.02, 0.003, 0.974, 0.969, 0.081, charcoal),
    ...cases.flatMap(y => [
      ...cabinet(0, -0.023, y, 0.95, 0.895, height, stack ? pale : enamel),
      box(0, 0.411, y + height * 0.15, 0.882, 0.043, height * 0.63, stack ? "#a3b8b8" : "#b8cacc"),
      ...[-0.431, 0.431].map(x => box(x, 0.404, y + height * 0.055, 0.027, 0.072, height * 0.887, frame)),
    ]),
    box(0, 0.416, 0.787, 0.665, 0.109, 0.102, frame),
    status(0.216, 0.477, 0.825, 0.074, 0.024),
    ...gauge(-0.003, 0.461, stack ? 0.39 : 0.28, 0.103, stack ? 0.327 : 0.41, "charge"),
    ...[-0.339, 0.336].map(x => disk(x, -0.322, 0.938, 0.106, 0.106, 0.057, charcoal)),
  ];
}

function inverter(hybrid: boolean): PackPart[] {
  return [
    ...cabinet(0, -0.091, 0.105, 0.977, 0.817, 0.891, hybrid ? "#c0cec8" : enamel),
    box(0, 0.352, 0.463, 0.85, 0.197, 0.287, hybrid ? charcoal : frame),
    box(-0.072, 0.455, 0.54, 0.417, 0.026, 0.119, "#4a7281"),
    ...evenly(4, -0.211, 0.054, (x, i) => box(x, 0.475, 0.568, 0.036, 0.016, 0.024 + i * 0.011, aqua)),
    status(0.276, 0.46, 0.599, 0.083, 0.03),
    ...louvers(5, 0.211, 0.412, 0.327, hybrid ? 0.765 : 0.52, iron),
    ...evenly(hybrid ? 5 : 3, -0.327, 0.327, (x, i) => disk(x, -0.102, 0.016, 0.097, 0.19, 0.113, i % 2 ? copper : charcoal)),
  ];
}

function cable(x: number, y: number, rx: number, ry: number, z: number): PackPart[] {
  return Array.from({ length: 16 }, (_, i) => {
    const point = (angle: number): Point => [x + rx * Math.cos(angle), y + ry * Math.sin(angle)];
    return stroke(point(i * Math.PI / 8), point((i + 1) * Math.PI / 8), z, 0.031, 0.026, charcoal);
  });
}

function charger(style: "compact" | "cable" | "socket" | "pillar"): PackPart[] {
  const pole = style === "pillar";
  const tether = style === "cable" || pole;
  const bottom = pole ? 0.15 : tether ? 0.398 : 0.062;
  const color = style === "socket" ? "#8eadb3" : pole ? frame : enamel;
  return [
    ...(pole ? [box(0, 0, 0, 0.998, 0.925, 0.066, charcoal), box(0, -0.031, 0.051, 0.896, 0.855, 0.133, iron)]
      : [box(0, -0.361, bottom - 0.037, 0.906, 0.261, 1.01 - bottom, frame)]),
    ...cabinet(0, -0.043, bottom, pole ? 0.863 : 0.932, 0.861, 0.997 - bottom, color),
    box(0, 0.411, 0.686, 0.702, 0.109, 0.207, charcoal),
    status(0, 0.47, 0.81, 0.336, 0.028, "charging"),
    ...(tether ? [
      ...cable(-0.045, pole ? 0.414 : 0.244, 0.329, pole ? 0.181 : 0.186, 0.363),
      box(0.31, 0.414, pole ? 0.49 : 0.416, 0.208, 0.129, 0.075, charcoal),
      box(0.392, 0.432, pole ? 0.502 : 0.424, 0.122, 0.103, 0.046, zinc),
    ] : [
      disk(0, 0.436, 0.288, 0.545, 0.108, 0.33, frame, "z"),
      disk(0, 0.482, 0.334, 0.418, 0.024, 0.234, charcoal, "z"),
      ...[-0.116, 0, 0.116].map((x, i) => disk(x, 0.496, 0.414 + (i % 2) * 0.073, 0.046, 0.008, 0.029, zinc, "z")),
    ]),
  ];
}

function meter(kind: "electric" | "gas" | "water"): PackPart[] {
  const water = kind === "water";
  if (kind === "electric") return [
    ...cabinet(0, -0.048, 0.02, 0.956, 0.901, 0.976),
    box(0, 0.415, 0.551, 0.859, 0.133, 0.272, frame),
    box(0, 0.488, 0.618, 0.661, 0.023, 0.136, aqua),
    ...evenly(5, -0.25, 0.25, x => box(x, 0.498, 0.647, 0.063, 0.004, 0.073, charcoal)),
    disk(-0.171, 0.481, 0.303, 0.214, 0.032, 0.147, charcoal, "z"),
    status(0.211, 0.487, 0.363, 0.113, 0.039),
    ...evenly(4, -0.315, 0.315, x => box(x, 0.448, 0.123, 0.117, 0.052, 0.038, zinc)),
  ];
  return [
    ...(water ? [
      disk(0, 0, 0.173, 0.978, 0.426, 0.229, copper, "x"),
      disk(0, 0, 0.205, 0.524, 0.571, 0.331, copper),
      disk(0, 0, 0.482, 0.522, 0.612, 0.221, blue),
      disk(0, 0, 0.707, 0.372, 0.43, 0.128, enamel),
      ...[-0.101, 0.101].map(x => box(x, 0.008, 0.834, 0.117, 0.099, 0.009, frame)),
      box(0.214, 0.293, 0.563, 0.279, 0.302, 0.179, frame),
      status(0.216, 0.45, 0.618, 0.116, 0.053),
    ] : [
      loft(0, -0.04, 0.03, 0.998, 0.82, 0.563, pale, 0.913, 0.758),
      ...[-0.282, 0.282].map(x => pipe(x, -0.099, 0.587, 0.413, 0.132)).flat(),
      box(0, 0.329, 0.269, 0.716, 0.176, 0.254, frame),
      box(0, 0.43, 0.323, 0.635, 0.126, 0.122, enamel),
      ...evenly(6, -0.24, 0.24, x => box(x, 0.495, 0.354, 0.05, 0.008, 0.056, frame)),
      status(0.299, 0.46, 0.288, 0.084, 0.025),
    ]),
  ];
}

function networkRack(wallMounted: boolean): PackPart[] {
  const equipment = wallMounted ? [0.275, 0.51, 0.741] : [0.16, 0.255, 0.35, 0.52, 0.696, 0.846];
  const doorSize = 0.863;
  return [
    box(0, -0.412, 0.042, 0.948, 0.155, 0.906, charcoal),
    ...[0.011, 0.943].map(y => box(0, -0.004, y, 0.989, 0.982, 0.056, frame)),
    ...[-0.442, 0.442].flatMap(x => [
      box(x, -0.017, 0.06, 0.08, 0.893, 0.89, frame),
      box(x * 0.897, 0.24, 0.072, 0.027, 0.066, 0.842, zinc),
      ...evenly(10, 0.119, 0.872, y => box(x * 0.894, 0.279, y, 0.012, 0.014, 0.013, charcoal)),
    ]),
    ...equipment.flatMap((y, row) => [
      box(0, -0.013, y, 0.807, row % 2 ? 0.63 : 0.69, wallMounted ? 0.121 : 0.064, row % 2 ? frame : charcoal),
      ...evenly(wallMounted ? 8 : 10, -0.30, 0.23, x =>
        box(x, row % 2 ? 0.313 : 0.343, y + 0.021, 0.029, 0.018, wallMounted ? 0.046 : 0.022, row % 2 ? charcoal : zinc)),
      status(0.325, row % 2 ? 0.318 : 0.351, y + 0.023, 0.053, 0.017),
    ]),
    ...[
      ...[-0.418, 0.418].map(x => box(x, 0.458, 0.073, 0.048, 0.042, doorSize, charcoal)),
      ...[0.069, 0.913].map(y => box(0, 0.458, y, 0.881, 0.051, 0.033, charcoal)),
      box(0.359, 0.487, 0.454, 0.035, 0.023, 0.172, zinc),
      stroke([-0.359, 0.118], [0.365, 0.857], 0.442, 0.011, 0.009, glass),
    ].map(part => ({ ...part, bind: { slot: "door", kind: "open" as const, hinge: "left" as const, amount: 91 } })),
  ];
}

function router(): PackPart[] {
  return [
    loft(0, 0.084, 0.015, 0.968, 0.777, 0.272, frame, 0.892, 0.745),
    box(0, 0.453, 0.101, 0.807, 0.039, 0.10, charcoal),
    ...evenly(7, -0.293, 0.293, x => status(x, 0.481, 0.125, 0.039, 0.033)),
    ...evenly(9, -0.30, 0.30, x => box(x, 0.034, 0.281, 0.026, 0.309, 0.012, charcoal)),
    ...[-0.36, 0, 0.36].flatMap((x, i) => [
      disk(x, -0.335, 0.153, 0.129, 0.161, 0.163, charcoal),
      stroke([x, 0.273], [x + (i - 1) * 0.086, i === 1 ? 0.983 : 0.922], -0.357, 0.071, 0.055, frame),
    ]),
  ];
}

function freezer(): PackPart[] {
  return [
    box(0, 0, 0, 0.96, 0.94, 0.07, frame),
    ...[-0.444, 0.444].map(x => box(x, 0, 0.061, 0.092, 0.938, 0.798, enamel)),
    ...[-0.431, 0.431].map(z => box(0, z, 0.061, 0.895, 0.101, 0.798, enamel)),
    box(0, 0, 0.069, 0.879, 0.839, 0.209, pale),
    ...[-0.35, 0.35].map(x => box(x, 0.017, 0.771, 0.087, 0.842, 0.056, zinc)),
    ...evenly(6, -0.293, 0.293, x => box(x, 0.03, 0.728, 0.017, 0.754, 0.026, pale)),
    ...[
      loft(0, 0, 0.854, 0.998, 0.997, 0.146, enamel, 0.973, 0.962),
      box(0, -0.472, 0.913, 0.328, 0.053, 0.038, frame),
    ].map(part => ({ ...part, bind: { slot: "door", kind: "open" as const, hinge: "bottom" as const, amount: 72 } })),
    status(-0.334, 0.489, 0.198, 0.072, 0.028),
  ];
}

function ironingBoard(): PackPart[] {
  return [
    ...[-0.261, 0.261].map(z => box(0, z, 0.059, 0.873, 0.063, 0.046, frame)),
    ...[-0.371, 0.371].flatMap(x => [
      box(x, 0.244, 0.009, 0.14, 0.12, 0.056, charcoal),
      box(x, -0.244, 0.009, 0.14, 0.12, 0.056, charcoal),
    ]),
    stroke([-0.366, 0.067], [0.255, 0.79], 0.209, 0.067, 0.039, zinc),
    stroke([0.366, 0.067], [-0.267, 0.79], -0.209, 0.067, 0.039, zinc),
    { ...box(-0.089, 0, 0.774, 0.786, 0.923, 0.077, "#89a3ae"), shape: "poly", axis: "y",
      pts: [[-0.5,-0.17],[-0.37,-0.41],[-0.23,-0.5],[0.5,-0.5],[0.5,0.5],[-0.23,0.5],[-0.37,0.41],[-0.5,0.17]] },
    box(0.403, 0, 0.765, 0.189, 0.798, 0.078, frame),
    loft(0.364, -0.055, 0.846, 0.226, 0.443, 0.107, aqua, 0.152, 0.345),
    box(0.36, -0.112, 0.925, 0.129, 0.074, 0.073, charcoal),
    status(0.399, 0.176, 0.862, 0.056, 0.033),
  ];
}

function dryingRack(): PackPart[] {
  return [
    ...[-0.29, 0.29].flatMap(x => [
      side([-0.409, 0.015], [0.342, 0.859], x, 0.031, 0.028, zinc),
      side([0.419, 0.015], [-0.342, 0.859], x, 0.031, 0.028, pale),
    ]),
    ...[-0.445, 0.445].map(z => box(0, z, 0.852, 0.99, 0.058, 0.041, frame)),
    ...[-0.47, 0.47].map(x => box(x, 0, 0.85, 0.042, 0.917, 0.041, zinc)),
    ...evenly(9, -0.381, 0.381, z => box(0, z, 0.867, 0.914, 0.026, 0.014, pale)),
    ...[-0.356, 0.148].flatMap((x, i) => [
      box(x, 0.216, 0.889, 0.212, 0.314, 0.024, i ? blue : mint),
      box(x, 0.377, 0.619, 0.213, 0.016, 0.278, i ? blue : mint),
      box(x, 0.379, 0.643, 0.205, 0.017, 0.023, pale),
    ]),
  ];
}

function rotaryLine(): PackPart[] {
  const rod = ([x0, z0]: Point, [x1, z1]: Point, y: number, width: number, color: string): PackPart =>
    ({ ...box((x0 + x1) / 2, (z0 + z1) / 2, y, Math.hypot(x1-x0,z1-z0), width, width, color),
      rot: Math.atan2(z1-z0,x1-x0) * 180 / Math.PI });
  return [
    disk(0, 0, 0, 0.106, 0.106, 0.049, frame),
    disk(0, 0, 0.042, 0.03, 0.03, 0.956, zinc),
    disk(0, 0, 0.623, 0.063, 0.063, 0.081, charcoal),
    ...[-0.44, 0.44].flatMap(x => [-0.44, 0.44].map(z => rod([0, 0], [x, z], 0.855, 0.028, zinc))),
    ...evenly(6, 0.107, 0.438, r => [
      box(0, r, 0.88, 2 * r, 0.009, 0.01, pale),
      box(0, -r, 0.88, 2 * r, 0.009, 0.01, pale),
      box(r, 0, 0.88, 0.009, 2 * r, 0.01, pale),
      box(-r, 0, 0.88, 0.009, 2 * r, 0.01, pale),
    ]).flat(),
    box(0.09, 0.422, 0.686, 0.212, 0.027, 0.196, "#b1bf92"),
  ];
}

function sink(): PackPart[] {
  return [
    ...[-0.419, 0.419].flatMap(x => [-0.392, 0.391].map(z => box(x, z, 0, 0.078, 0.101, 0.826, frame))),
    box(0, 0.008, 0.143, 0.93, 0.85, 0.05, zinc),
    loft(0, 0.026, 0.582, 0.686, 0.66, 0.221, zinc, 0.858, 0.842),
    ...[-0.403, 0.403].map(x => box(x, 0.02, 0.789, 0.192, 0.933, 0.049, pale)),
    ...[-0.379, 0.414].map(z => box(0, z, 0.789, 0.816, 0.133, 0.049, pale)),
    disk(0, 0.02, 0.8, 0.124, 0.128, 0.019, frame),
    disk(-0.041, -0.329, 0.8, 0.123, 0.153, 0.166, zinc),
    box(-0.041, -0.208, 0.946, 0.064, 0.245, 0.037, pale),
    disk(-0.041, -0.1, 0.916, 0.071, 0.09, 0.044, zinc),
    box(0.148, -0.329, 0.839, 0.085, 0.107, 0.062, blue),
  ];
}

function cordless(): PackPart[] {
  return [
    box(0, -0.021, 0, 0.885, 0.932, 0.049, charcoal),
    box(0, -0.293, 0.042, 0.12, 0.109, 0.85, frame),
    box(0, -0.135, 0.805, 0.555, 0.27, 0.084, zinc),
    side([0.126, 0.126], [-0.056, 0.786], 0, 0.122, 0.052, blue),
    box(0, 0.157, 0.071, 0.718, 0.502, 0.047, frame),
    ...[-0.29, 0.29].map(x => box(x, 0.328, 0.089, 0.082, 0.146, 0.049, charcoal)),
    disk(0, -0.05, 0.761, 0.43, 0.291, 0.138, glass, "z"),
    disk(0, -0.15, 0.733, 0.508, 0.228, 0.159, frame, "z"),
    side([-0.19, 0.834], [-0.248, 0.969], 0, 0.139, 0.038, charcoal),
    box(0, -0.354, 0.936, 0.562, 0.192, 0.061, frame),
    status(0, 0.117, 0.841, 0.192, 0.021, "charging"),
  ];
}

function laundryTower(): PackPart[] {
  return [
    box(0.26, -0.016, 0.027, 0.466, 0.932, 0.962, wood),
    box(0.26, 0.461, 0.082, 0.422, 0.048, 0.889, plywood),
    box(0.104, 0.492, 0.482, 0.036, 0.015, 0.144, zinc),
    ...[0.027, 0.506].flatMap((y, i) => [
      ...cabinet(-0.259, -0.034, y, 0.468, 0.884, 0.462),
      box(-0.26, 0.425, y + 0.344, 0.427, 0.069, 0.087, frame),
      disk(-0.255, 0.426, y + 0.097, 0.305, 0.119, 0.230, charcoal, "z"),
      disk(-0.255, 0.489, y + 0.13, 0.24, 0.019, 0.167, i ? glass : "#466873", "z"),
      stroke([-0.324, y + 0.164], [-0.218, y + 0.251], 0.498, 0.006, 0.012, "#779da7"),
      box(-0.372, 0.466, y + 0.373, 0.103, 0.012, 0.029, zinc),
      status(-0.137, 0.468, y + 0.382, 0.061, 0.022, i ? "dryer" : "washer"),
    ]),
    box(0, 0, 0, 0.966, 0.943, 0.031, frame),
  ];
}

function dehumidifier(): PackPart[] {
  return [
    ...cabinet(0, -0.044, 0.069, 0.974, 0.887, 0.925),
    ...[-0.338, 0.338].map(x => box(x, 0.007, 0, 0.177, 0.776, 0.078, charcoal)),
    box(0, 0.407, 0.124, 0.809, 0.122, 0.269, pale),
    ...gauge(0, 0.482, 0.161, 0.121, 0.192, "level"),
    box(0, 0.41, 0.484, 0.815, 0.116, 0.292, frame),
    ...louvers(9, 0.512, 0.744, 0.477, 0.711, zinc),
    box(0, 0.311, 0.899, 0.609, 0.182, 0.048, charcoal),
    status(0.215, 0.412, 0.92, 0.088, 0.024),
  ];
}

function dampLight(long: boolean): PackPart[] {
  return long ? [
    box(0, 0, 0.413, 0.989, 0.958, 0.587, frame),
    ...[-0.457, 0.457].map(x => box(x, 0, 0.227, 0.078, 0.973, 0.479, zinc)),
    emitter(loft(0, 0, 0.057, 0.887, 0.796, 0.398, "#def2f1", 0.952, 0.891)),
    emitter(underside(box(0, 0, 0.044, 0.886, 0.795, 0.019, "#def2f1"))),
    ...[-0.293, 0.293].map(x => box(x, 0, 0.014, 0.017, 0.913, 0.54, pale)),
  ] : [
    disk(0, -0.09, 0.006, 0.989, 0.798, 0.982, frame, "z"),
    emitter(disk(0, 0.308, 0.083, 0.896, 0.332, 0.831, "#e5f1ea", "z")),
    ...[-0.255, 0, 0.255].map((x, i) => box(x, 0.478, i === 1 ? 0.072 : 0.15, 0.026, 0.034, i === 1 ? 0.834 : 0.679, zinc)),
  ];
}

export const openUtility: readonly PackItem[] = [
  utility("boiler_gas", ["Caldera mural a gas", "Wall-mounted condensing boiler", "Gas-Brennwerttherme"], [0.45, 0.4, 1],
    boiler(false), "heating", { ...wall, ...warm }),
  utility("hydro_tower", ["Unidad interior de bomba de calor", "Indoor heat pump hydro tower", "Hydrotower für Wärmepumpe"], [0.6, 0.65, 1.85],
    boiler(true), "heating", warm),
  utility("buffer", ["Tanque de inercia con visor de nivel", "Buffer tank with level gauge", "Pufferspeicher mit Füllstand"], [0.8, 0.8, 1.9],
    tank("buffer"), "heating", { slots: [level] }),
  utility("manifold", ["Colector de calefacción por piso radiante", "Underfloor heating manifold", "Heizkreisverteiler für Fußbodenheizung"], [0.8, 0.12, 0.7],
    manifold(), "heating", { ...warm, ...wall, wall_y: 0.24 }),
  utility("ventilation", ["Unidad de ventilación con recuperador", "Heat recovery ventilation unit", "Lüftungsgerät mit Wärmerückgewinnung"], [0.7, 0.55, 0.75],
    ventilation(), "heating", { ...wall, wall_y: 1.36, slots: [running, activity] }),
  utility("radiator", ["Radiador vertical de paneles", "Tall panel radiator", "Vertikaler Plattenheizkörper"], [0.5, 0.1, 1.8],
    radiator(), "heating", { ...wall, wall_y: 0.13, ...warm }),
  utility("meter_cabinet", ["Gabinete eléctrico con medidor", "Meter cabinet", "Zählerschrank"], [0.8, 0.22, 1.1],
    electricalBox(3, true), "energy", { ...wall, ...active }),
  utility("softener", ["Ablandador de agua con visor", "Water softener with level gauge", "Wasserenthärter mit Füllstand"], [0.35, 0.5, 0.75],
    waterMachine(false), "tech", { slots: [activity, level] }),
  utility("pump", ["Bomba de agua doméstica", "Domestic booster pump", "Hauswasserpumpe"], [0.6, 0.4, 0.6],
    waterMachine(true), "tech", active),
  utility("drip_tray", ["Bandeja antiderrame con sensor", "Drip tray and leak sensor", "Auffangwanne mit Leckagesensor"], [0.7, 0.7, 0.06], [
    box(0, 0, 0, 0.992, 0.99, 0.328, frame),
    ...[-0.466, 0.466].flatMap(t => [
      box(t, 0, 0.306, 0.065, 0.996, 0.693, zinc),
      box(0, t, 0.306, 0.862, 0.065, 0.693, zinc),
    ]),
    ...evenly(8, -0.349, 0.349, x => box(x, -0.049, 0.328, 0.026, 0.705, 0.12, iron)),
    disk(0.221, 0.237, 0.393, 0.185, 0.185, 0.561, enamel),
    linked(disk(0.221, 0.237, 0.957, 0.067, 0.067, 0.04, red), "leak", "glow"),
  ], "tech", { slots: [leak] }),
  utility("freezer", ["Congelador horizontal de lavadero", "Laundry chest freezer", "Gefriertruhe für den Hauswirtschaftsraum"], [1.1, 0.65, 0.85],
    freezer(), "appliance", { slots: [door, activity] }),
  utility("ironing", ["Tabla con centro de planchado a vapor", "Steam ironing station and board", "Bügelbrett mit Dampfstation"], [1.3, 0.4, 0.95],
    ironingBoard(), "household", active),
  utility("drying_rack", ["Tendedero plegable con ropa", "Folding clothes rack with laundry", "Klappwäscheständer mit Wäsche"], [1.6, 0.6, 1],
    dryingRack(), "household"),
  utility("rotary_line", ["Tendedero giratorio de exterior", "Outdoor rotary washing line", "Wäschespinne für draußen"], [2.8, 2.8, 1.9],
    rotaryLine(), "outdoor", { room: ["garden", "utility"] }),
  utility("pantry", ["Estantería de despensa con frascos", "Pantry shelf with jars", "Vorratsregal mit Gläsern"], [1, 0.4, 1.9], [
    ...[-0.459, 0.459].flatMap(x => [-0.419, 0.418].map(z => box(x, z, 0, 0.075, 0.14, 0.997, wood))),
    ...[0.101, 0.304, 0.506, 0.71, 0.9].flatMap(y => [
      box(0, 0, y, 0.912, 0.939, 0.035, plywood),
      box(0, -0.429, y + 0.027, 0.893, 0.081, 0.069, wood),
    ]),
    ...evenly(5, -0.342, 0.323, (x, i) => [
      disk(x, 0.233, 0.542, 0.092, 0.182, 0.095 + (i % 3) * 0.018, ["#af9780", copper, "#a9aa75"][i % 3]!),
      disk(x, 0.233, 0.637 + (i % 3) * 0.018, 0.105, 0.213, 0.014, frame),
    ]).flat(),
    ...[-0.223, 0.221].flatMap(x => [
      box(x, 0.008, 0.339, 0.37, 0.705, 0.129, "#9aa9a2"),
      box(x, 0.37, 0.367, 0.147, 0.029, 0.037, plywood),
    ]),
  ], "storage", { room: ["kitchen", "utility"] }),
  utility("sink", ["Pileta de lavadero con grifería", "Utility sink with faucet", "Ausgussbecken mit Armatur"], [0.6, 0.5, 0.9],
    sink(), "household"),
  utility("basket", ["Canasto de ropa ventilado", "Vented laundry hamper", "Belüfteter Wäschekorb"], [0.45, 0.35, 0.6], [
    loft(0, 0, 0.021, 0.824, 0.86, 0.91, "#b0c1ba", 0.968, 0.967),
    box(0, 0, 0.916, 0.983, 0.993, 0.051, frame),
    loft(0, 0, 0.966, 0.977, 0.967, 0.033, pale, 0.858, 0.874),
    ...evenly(6, -0.349, 0.349, x => evenly(6, 0.205, 0.769, y => box(x, 0.482, y, 0.034, 0.018, 0.04, iron))).flat(),
    box(0, 0.482, 0.823, 0.381, 0.036, 0.049, frame),
  ], "household"),
  utility("vacuum_dock", ["Aspiradora inalámbrica con base", "Cordless vacuum station", "Akkusauger mit Ladestation"], [0.3, 0.3, 1.3],
    cordless(), "household", { slots: [charging] }),
  utility("heat_pump_small", ["Unidad exterior de bomba de calor compacta", "Compact outdoor heat pump", "Kompakte Wärmepumpen-Außeneinheit"], [0.95, 0.4, 0.72],
    heatPump(false), "heating", { room: ["garden", "utility"], slots: [running, heating] }),
  utility("heat_pump_large", ["Unidad exterior de bomba de calor de dos ventiladores", "Twin-fan outdoor heat pump", "Wärmepumpen-Außeneinheit mit zwei Lüftern"], [1.2, 0.48, 1.38],
    heatPump(true), "heating", { room: ["garden", "utility"], slots: [
      { ...running, name: { es: "Ventilador inferior", en: "Lower fan", de: "Unterer Lüfter" } },
      { ...running, id: "upper_fan", name: { es: "Ventilador superior", en: "Upper fan", de: "Oberer Lüfter" } }, heating,
    ] }),
  utility("tank_200", ["Tanque de agua caliente de 200 l", "200 L hot water tank", "200-l-Warmwasserspeicher"], [0.6, 0.6, 1.35], tank("small"), "heating", warm),
  utility("tank_300", ["Tanque de agua caliente de 300 l", "300 L hot water tank", "300-l-Warmwasserspeicher"], [0.7, 0.7, 1.65], tank("large"), "heating", warm),
  utility("heater_80", ["Termotanque eléctrico mural de 80 l", "80 L wall water heater", "Elektrischer 80-l-Wandboiler"], [0.47, 0.47, 0.95],
    tank("wall"), "heating", { ...wall, wall_y: 0.83, ...warm }),
  ...([
    ["infrared_60", "Panel infrarrojo mural de 60 × 60", "60 × 60 wall infrared panel", "60 × 60 Infrarot-Wandpanel", [0.6, 0.035, 0.6]],
    ["infrared_100", "Panel infrarrojo mural de 100 × 60", "100 × 60 wall infrared panel", "100 × 60 Infrarot-Wandpanel", [1, 0.035, 0.6]],
    ["infrared_120", "Panel infrarrojo mural de 120 × 60", "120 × 60 wall infrared panel", "120 × 60 Infrarot-Wandpanel", [1.2, 0.035, 0.6]],
  ] satisfies [string, string, string, string, PackItem["size"]][]).map(([id, es, en, de, size]) =>
    utility(id, [es, en, de], size, infrared(false), "heating", { ...wall, ...warm })),
  utility("infrared_ceiling", ["Panel infrarrojo de techo de 120 × 60", "120 × 60 ceiling infrared panel", "120 × 60 Infrarot-Deckenpanel"], [1.2, 0.6, 0.035],
    infrared(true), "heating", { ...ceiling, ...warm }),
  utility("lamp_oval", ["Luminaria estanca ovalada", "Oval bulkhead light", "Ovale Feuchtraumleuchte"], [0.3, 0.1, 0.16],
    dampLight(false), "lamp", { ...wall, wall_y: 1.88, light: "wall" }),
  utility("lamp_batten", ["Luminaria estanca lineal de 120 cm", "120 cm damp-proof batten", "120-cm-Feuchtraumleiste"], [1.27, 0.1, 0.09],
    dampLight(true), "lamp", { ...ceiling, light: "strip" }),
  utility("battery_wall", ["Batería doméstica mural", "Wall-mounted home battery", "Wandmontierter Heimspeicher"], [0.6, 0.2, 0.95],
    battery(false), "energy", { ...wall, wall_y: 0.62, slots: [activity, charge] }),
  utility("battery_stack", ["Batería doméstica de tres módulos", "Three-module home battery", "Heimspeicher mit drei Modulen"], [0.65, 0.32, 1.25],
    battery(true), "energy", { slots: [activity, charge] }),
  utility("inverter_string", ["Inversor solar con pantalla", "Solar inverter with display", "Solar-Wechselrichter mit Display"], [0.45, 0.2, 0.55],
    inverter(false), "energy", { ...wall, ...active }),
  utility("inverter_hybrid", ["Inversor solar híbrido", "Hybrid solar inverter", "Hybrid-Wechselrichter"], [0.55, 0.24, 0.75],
    inverter(true), "energy", { ...wall, ...active }),
  utility("charger_compact", ["Cargador de auto eléctrico compacto", "Compact EV wall charger", "Kompakte E-Auto-Wallbox"], [0.25, 0.14, 0.32],
    charger("compact"), "energy", { ...wall, slots: [charging] }),
  utility("charger_cable", ["Cargador mural con cable fijo", "Tethered EV wall charger", "Wallbox mit festem Kabel"], [0.36, 0.2, 0.5],
    charger("cable"), "energy", { ...wall, slots: [charging] }),
  utility("charger_socket", ["Cargador mural con toma tipo 2", "Type 2 socket wall charger", "Wallbox mit Typ-2-Buchse"], [0.26, 0.14, 0.34],
    charger("socket"), "energy", { ...wall, slots: [charging] }),
  utility("charge_pillar", ["Poste de carga para auto eléctrico", "EV charging pillar", "E-Auto-Ladesäule"], [0.3, 0.25, 1.4],
    charger("pillar"), "energy", { room: ["garden", "garage"], slots: [charging] }),
  utility("electric_meter", ["Medidor eléctrico con lector", "Electricity meter with reader", "Stromzähler mit Lesekopf"], [0.14, 0.1, 0.24],
    meter("electric"), "energy", { ...wall, ...active }),
  utility("gas_meter", ["Medidor de gas con lector de pulsos", "Gas meter with pulse reader", "Gaszähler mit Impulsleser"], [0.34, 0.2, 0.34],
    meter("gas"), "energy", { ...wall, ...active }),
  utility("water_meter", ["Medidor de agua con lector", "Water meter with reader", "Wasserzähler mit Lesegerät"], [0.3, 0.12, 0.16],
    meter("water"), "energy", { ...wall, wall_y: 0.41, ...active }),
  utility("distribution", ["Tablero eléctrico de cuatro filas", "Four-row distribution board", "Vier-reihiger Verteilerkasten"], [0.55, 0.12, 0.72],
    electricalBox(4, false), "energy", { ...wall, ...active }),
  utility("server_rack", ["Rack de servidores de 42 U", "42U server rack", "42-HE-Serverschrank"], [0.6, 1, 2.05],
    networkRack(false), "tech", { slots: [activity, door] }),
  utility("network_rack", ["Gabinete mural de red de 12 U", "12U wall network cabinet", "12-HE-Netzwerkwandschrank"], [0.6, 0.45, 0.64],
    networkRack(true), "tech", { ...wall, slots: [activity, door] }),
  utility("router", ["Router Wi-Fi con tres antenas", "Three-antenna Wi-Fi router", "WLAN-Router mit drei Antennen"], [0.26, 0.18, 0.2],
    router(), "tech", { mount: "surface", ...active }),
  utility("laundry_tower", ["Torre de lavarropas y secarropas con armario", "Washer-dryer tower with tall cabinet", "Wasch-Trocken-Turm mit Hochschrank"], [1.24, 0.66, 1.9],
    laundryTower(), "appliance", { slots: [
      { ...activity, id: "washer", name: { es: "Estado del lavarropas", en: "Washer status", de: "Waschmaschinenstatus" } },
      { ...activity, id: "dryer", name: { es: "Estado del secarropas", en: "Dryer status", de: "Trocknerstatus" } },
    ] }),
  utility("dehumidifier", ["Deshumidificador con visor de depósito", "Dehumidifier with water level gauge", "Luftentfeuchter mit Füllstand"], [0.42, 0.32, 0.7],
    dehumidifier(), "household", { slots: [activity, level] }),
];
