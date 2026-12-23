import type { PackSlot } from "./live-parts.ts";
import { box, disk, outline, stroke, type Point } from "./open-shapes.ts";
import type { PackItem, PackPart } from "./packs.ts";

const frame = "#405464";
const black = "#242d35";
const rubber = "#343a41";
const steel = "#8b9ca4";
const chrome = "#c5d0d5";
const blue = "#539fbb";
const orange = "#db8757";
const mint = "#79cfbb";
const cedar = "#c29261";
const linden = "#dec09c";
const slateCable = "#62696c";

function fitness(
  id: string, [es, en, de]: [string, string, string], size: PackItem["size"], parts: PackPart[],
  options: Pick<PackItem, "mount" | "wall_y" | "electric" | "slots" | "group"> = {},
): PackItem {
  return {
    id: `pablomz.open_fitness_${id}`, name: { es, en, de }, size,
    group: "sport", room: ["living", "garage"], mount: "floor",
    tags: ["fitness abierto", "open fitness", "offenes fitness"],
    parts, ...options,
  };
}

function evenly<T>(count: number, from: number, to: number, part: (position: number, index: number) => T): T[] {
  return Array.from({ length: count }, (_, i) => part(from + (to - from) * i / (count - 1), i));
}

/** A strut in the side elevation, with the extrusion along X. */
function side(from: Point, to: Point, x: number, width: number, thickness: number, color: string): PackPart {
  return sidePart(stroke(from, to, 0, width, thickness, color), x);
}

function sidePart(part: PackPart, x: number): PackPart {
  return { ...part, axis: "x", x, z: part.x, w: part.d, d: part.w };
}

function podium(x: number, z: number, y: number, w: number, d: number, h: number, color: string, tw: number, td: number): PackPart {
  return { ...box(x, z, y, w, d, h, color), shape: "loft", tw, td };
}

const activity: PackSlot = {
  id: "activity", name: { es: "Estado del equipo", en: "Equipment status", de: "Gerätestatus" },
  domains: ["binary_sensor", "sensor", "switch", "input_boolean"],
};

const saunaLight: PackSlot = {
  id: "cabin_light", name: { es: "Luz interior", en: "Cabin light", de: "Kabinenlicht" },
  domains: ["light", "switch", "input_boolean"],
};

const saunaHeat: PackSlot = {
  id: "heater", name: { es: "Estado de calefacción", en: "Heater status", de: "Heizstatus" },
  domains: ["binary_sensor", "switch", "input_boolean"],
};

function indicator(x: number, z: number, y: number, w: number, h: number, slot = "activity"): PackPart {
  return { ...box(x, z, y, w, 0.012, h, mint), bind: { slot, kind: "blink" } };
}

/** Console faces the person on the equipment, towards +Z. */
function console(z: number, y: number, isScreen: boolean): PackPart[] {
  if (isScreen) return [
    box(0, z - 0.018, y - 0.099, 0.065, 0.044, 0.128, frame),
    box(0, z, y, 0.57, 0.058, 0.218, black),
    { ...box(0, z + 0.029, y + 0.026, 0.502, 0.012, 0.169, "#395665"), screen: true },
    box(0, z + 0.032, y + 0.01, 0.073, 0.01, 0.009, mint),
  ];
  return [
    podium(0, z, y, 0.51, 0.15, 0.096, black, 0.41, 0.12),
    box(-0.02, z - 0.011, y + 0.096, 0.30, 0.078, 0.008, "#365261"),
    indicator(0.13, z + 0.071, y + 0.031, 0.058, 0.022),
    ...[-0.14, 0, 0.14].map(x => box(x, z + 0.042, y + 0.097, 0.067, 0.022, 0.008, x === 0 ? orange : steel)),
  ];
}

function runningDeck(height: number, compact: boolean): PackPart[] {
  return [
    podium(0, 0.008, height * 0.12, 0.99, 0.94, height * 0.70, frame, 0.94, 0.91),
    box(0, 0.087, height * 0.81, 0.72, 0.746, height * 0.082, rubber),
    ...[-0.423, 0.423].flatMap(x => [
      box(x, 0.087, height * 0.79, 0.105, 0.759, height * 0.105, black),
      box(x, 0.059, height * 0.895, 0.027, 0.59, height * 0.026, compact ? blue : orange),
      ...[-0.316, 0.34].map(z => disk(x, z, 0, 0.085, 0.055, height * 0.13, black)),
    ]),
    podium(0, -0.371, height * 0.52, 0.94, 0.242, height * 0.46, black, 0.86, 0.20),
    box(0, 0.473, height * 0.32, 0.78, 0.044, height * 0.34, steel),
  ];
}

function treadmill(screen: boolean): PackPart[] {
  return [
    ...runningDeck(0.15, false),
    ...[-0.432, 0.432].flatMap(x => [
      side([-0.285, 0.096], [-0.216, 0.83], x, 0.09, 0.053, frame),
      side([-0.228, 0.751], [0.093, 0.722], x, 0.10, 0.04, black),
      box(x, 0.047, 0.724, 0.104, 0.13, 0.038, rubber),
    ]),
    box(0, -0.216, 0.788, 0.88, 0.056, 0.031, frame),
    ...console(-0.225, screen ? 0.776 : 0.89, screen),
    ...(!screen ? [-0.316, 0.316].map(x => disk(x, -0.2, 0.825, 0.109, 0.064, 0.034, black)) : []),
  ];
}

function rower(water: boolean): PackPart[] {
  return [
    ...[-0.339, 0.373].flatMap(z => [
      box(0, z, 0.02, 0.94, 0.099, 0.09, water ? cedar : black),
      ...[-0.43, 0.43].map(x => box(x, z, 0, 0.11, 0.118, 0.065, rubber)),
    ]),
    ...[-0.19, 0.19].map(x => box(x, 0.135, 0.19, 0.099, 0.666, 0.095, water ? cedar : frame)),
    box(0, 0.178, 0.277, 0.36, 0.532, 0.023, steel),
    podium(0, 0.24, 0.343, 0.63, 0.18, 0.12, rubber, 0.53, 0.147),
    box(0, 0.237, 0.29, 0.51, 0.092, 0.069, black),
    ...[-0.27, 0.27].flatMap(x => [
      side([-0.026, 0.27], [-0.097, 0.507], x, 0.217, 0.045, black),
      box(x, -0.054, 0.389, 0.25, 0.017, 0.057, steel),
    ]),
    ...(water ? [
      box(0, -0.281, 0.074, 0.83, 0.37, 0.145, cedar),
      disk(0, -0.309, 0.19, 0.86, 0.278, 0.375, "#578892"),
      disk(0, -0.309, 0.219, 0.72, 0.235, 0.367, blue),
      disk(0, -0.309, 0.566, 0.84, 0.269, 0.062, steel),
      disk(0, -0.309, 0.622, 0.25, 0.081, 0.05, black),
    ] : [
      disk(0, -0.349, 0.11, 0.72, 0.257, 0.64, frame, "x"),
      ...[-0.369, 0.369].flatMap(x => [
        disk(x, -0.349, 0.178, 0.039, 0.198, 0.50, black, "x"),
        ...evenly(4, 0.27, 0.56, y => box(x * 1.06, -0.347, y, 0.023, 0.154, 0.024, steel)),
      ]),
    ]),
    side([-0.365, 0.56], [-0.251, 0.887], 0, 0.084, 0.049, frame),
    podium(0, -0.24, 0.876, 0.38, 0.081, 0.12, black, 0.34, 0.066),
    box(0, -0.192, 0.925, 0.24, 0.016, 0.049, mint),
    side([-0.294, 0.54], [0.041, 0.548], 0, 0.025, 0.023, slateCable),
    box(0, 0.043, 0.522, 0.56, 0.04, 0.057, black),
  ];
}

function stabilizers(): PackPart[] {
  return [-0.395, 0.362].flatMap(z => [
    box(0, z, 0.009, 0.83, 0.116, 0.048, frame),
    ...[-0.432, 0.432].map(x => box(x, z, 0, 0.114, 0.134, 0.058, black)),
  ]);
}

/** Mirror the depth of a frame assembled from side profiles, leaving the console facing front. */
function faceRider(parts: PackPart[]): PackPart[] {
  return parts.map(part => ({
    ...part, z: -part.z,
    ...(part.axis === "x" && part.pts ? { pts: part.pts.map(([z, y]): Point => [-z, y]).reverse() } : {}),
  }));
}

function spinBike(screen: boolean): PackPart[] {
  const height = screen ? 0.82 : 1;
  const parts: PackPart[] = [
    ...stabilizers(),
    side([-0.39, 0.051], [0.36, 0.051], 0, 0.20, 0.062, frame),
    side([-0.23, 0.294 * height], [0.19, 0.486 * height], 0, 0.168, 0.078, frame),
    side([0.245, 0.07], [0.19, 0.508 * height], 0, 0.17, 0.068, frame),
    side([0.22, 0.445 * height], [0.282, 0.752 * height], 0, 0.12, 0.055, steel),
    side([-0.37, 0.056], [-0.238, 0.59 * height], 0, 0.14, 0.066, frame),
    side([-0.25, 0.553 * height], [-0.225, 0.834 * height], 0, 0.084, 0.042, steel),
    podium(0, -0.207, 0.819 * height, 0.45, 0.216, 0.042, black, 0.56, 0.25),
    disk(0, 0.303, 0.066, 0.194, 0.313, 0.34 * height, black, "x"),
    ...[-0.104, 0.104].flatMap(x => [
      disk(x, 0.303, 0.093, 0.039, 0.257, 0.30 * height, steel, "x"),
      disk(x * 1.22, 0.303, 0.191 * height, 0.017, 0.093, 0.09, orange, "x"),
    ]),
    disk(0, -0.04, 0.152, 0.33, 0.207, 0.253 * height, frame, "x"),
    ...[-1, 1].flatMap(s => [
      side([-0.04, 0.274 * height], [-0.04 + s * 0.088, 0.274 * height + s * 0.088], s * 0.245, 0.043, 0.026, steel),
      box(s * 0.369, -0.04 + s * 0.088, 0.253 * height + s * 0.088, 0.24, 0.11, 0.032, black),
      side([0.286, 0.752 * height], [0.398, 0.879 * height], s * 0.331, 0.088, 0.05, black),
    ]),
    box(0, 0.323, 0.744 * height, 0.74, 0.053, 0.033, black),
  ];
  return [...faceRider(parts), ...console(-0.266, screen ? 0.775 : 0.887, screen)];
}

function elliptical(screen: boolean): PackPart[] {
  const parts: PackPart[] = [
    ...stabilizers(),
    box(0, 0.082, 0.045, 0.32, 0.74, 0.082, black),
    podium(0, 0.279, 0.094, 0.72, 0.42, 0.261, frame, 0.56, 0.28),
    ...[-0.301, 0.301].map(x => disk(x, 0.287, 0.13, 0.156, 0.24, 0.212, black, "x")),
    side([0.23, 0.28], [0.145, 0.79], 0, 0.157, 0.057, frame),
    ...[-1, 1].flatMap(s => {
      const pedalHeight = s === 1 ? 0.122 : 0.198;
      const x = s * 0.297;
      return [
        side([-0.445, 0.07], [0.182, 0.094], x, 0.097, 0.02, steel),
        side([-0.348, pedalHeight], [0.259, 0.223], x, 0.096, 0.046, frame),
        box(x, -0.248, pedalHeight + 0.022, 0.253, 0.346, 0.033, black),
        box(x, -0.224, pedalHeight + 0.055, 0.195, 0.25, 0.009, orange),
        side([0.258, 0.208], [0.169, 0.705], s * 0.359, 0.069, 0.037, frame),
        side([0.169, 0.705], [-0.016, 0.896], s * 0.359, 0.085, 0.042, black),
        box(s * 0.358, -0.035, 0.875, 0.095, 0.108, 0.043, black),
      ];
    }),
  ];
  return [...faceRider(parts), ...console(-0.129, screen ? 0.777 : 0.884, screen)];
}

function bicycleTrainer(): PackPart[] {
  const wheel = (z: number): PackPart[] => {
    const axle = 0.381;
    const point = (angle: number, scale: number): Point =>
      [z + Math.cos(angle) * 0.181 * scale, axle + Math.sin(angle) * 0.305 * scale];
    return [
      ...Array.from({ length: 18 }, (_, i) => {
        const from = i * Math.PI / 9;
        const to = (i + 1) * Math.PI / 9;
        return [
          sidePart(outline([point(from, 1), point(to, 1), point(to, 0.872), point(from, 0.872)], 0, 0.095, black), 0),
          sidePart(outline([point(from, 0.872), point(to, 0.872), point(to, 0.817), point(from, 0.817)], 0, 0.071, steel), 0),
        ];
      }).flat(),
      ...Array.from({ length: 8 }, (_, i) => side([z, axle], point(i * Math.PI / 4, 0.834), 0, 0.016, 0.012, chrome)),
      disk(0, z, axle - 0.055, 0.156, 0.063, 0.111, chrome, "x"),
    ];
  };
  return [
    ...wheel(-0.287), ...wheel(0.301),
    ...[-0.318, 0.318].flatMap(x => [
      box(x, -0.314, 0.014, 0.30, 0.091, 0.089, frame),
      side([-0.312, 0.075], [-0.287, 0.385], x / 2, 0.072, 0.041, frame),
    ]),
    box(0, -0.343, 0.069, 0.74, 0.089, 0.059, black),
    ...[
      [[-0.286, 0.38], [-0.046, 0.398]], [[-0.286, 0.38], [-0.177, 0.714]],
      [[-0.177, 0.714], [0.162, 0.736]], [[0.162, 0.736], [-0.046, 0.398]],
      [[-0.046, 0.398], [-0.177, 0.714]], [[0.162, 0.736], [0.301, 0.38]],
    ].map(([from, to]) => side(from as Point, to as Point, 0, 0.072, 0.054, blue)),
    side([-0.177, 0.704], [-0.214, 0.841], 0, 0.066, 0.034, steel),
    podium(0, -0.211, 0.84, 0.31, 0.158, 0.04, black, 0.39, 0.174),
    side([0.161, 0.732], [0.15, 0.876], 0, 0.068, 0.043, frame),
    box(0, 0.16, 0.865, 0.75, 0.052, 0.045, black),
    ...[-0.36, 0.36].map(x => side([0.16, 0.879], [0.245, 0.985], x, 0.076, 0.041, black)),
    disk(0, -0.045, 0.31, 0.188, 0.095, 0.175, slateCable, "x"),
    box(-0.19, -0.064, 0.38, 0.25, 0.079, 0.035, rubber),
    box(0.19, -0.021, 0.331, 0.25, 0.079, 0.035, rubber),
    indicator(0.263, -0.264, 0.058, 0.073, 0.027),
  ];
}

function barbell(z: number, y: number, color = orange): PackPart[] {
  return [
    disk(0, z, y - 0.008, 0.98, 0.025, 0.016, chrome, "x"),
    ...[-1, 1].flatMap(s => [
      disk(s * 0.338, z, y - 0.10, 0.046, 0.204, 0.20, black, "x"),
      disk(s * 0.374, z, y - 0.082, 0.029, 0.167, 0.164, color, "x"),
      disk(s * 0.403, z, y - 0.067, 0.034, 0.138, 0.134, rubber, "x"),
      disk(s * 0.433, z, y - 0.031, 0.022, 0.058, 0.062, steel, "x"),
    ]),
  ];
}

function rack(full: boolean): PackPart[] {
  const rear = -0.37;
  const front = full ? 0.36 : 0.075;
  return [
    ...[-0.397, 0.397].flatMap(x => [
      box(x, 0, 0, 0.151, 0.98, 0.039, frame),
      ...[rear, front].flatMap(z => [
        box(x, z, 0.034, 0.082, 0.075, 0.966, frame),
        ...evenly(9, 0.23, 0.706, y => box(x, z + 0.041, y, 0.026, 0.009, 0.016, black)),
      ]),
      box(x, (rear + front) / 2, 0.953, 0.075, front - rear, 0.037, frame),
      box(x * 0.86, front, 0.552, 0.079, 0.121, 0.065, orange),
      box(x * 0.86, full ? 0.013 : 0.23, 0.358, 0.079, full ? 0.74 : 0.35, 0.034, orange),
    ]),
    ...[rear, front].map(z => box(0, z, 0.952, 0.84, 0.054, 0.037, frame)),
    box(0, front + 0.037, 0.921, 0.837, 0.048, 0.023, black),
    ...barbell(front + 0.028, 0.625),
    ...(full ? [
      ...[-0.13, 0.381].map(z => box(0, z, 0.012, 0.34, 0.071, 0.036, steel)),
      ...[-0.111, 0.342].map(z => box(0, z, 0.047, 0.057, 0.05, 0.177, frame)),
      box(0, 0.132, 0.207, 0.245, 0.579, 0.041, black),
    ] : [box(0, rear, 0.063, 0.78, 0.057, 0.047, frame)]),
  ];
}

function dumbbell(x: number, z: number, y: number, span: number, radius: number, end: string): PackPart[] {
  return [
    disk(x, z, y + radius * 0.7, span, 0.048, radius * 0.56, chrome, "x"),
    ...[-1, 1].map(s => disk(x + s * span * 0.38, z, y, span * 0.265, 0.138, radius * 2, end, "x")),
  ];
}

function weightTree(): PackPart[] {
  return [
    ...[-0.25, 0.25].map(x => box(x, 0, 0, 0.14, 0.95, 0.042, frame)),
    box(0, 0, 0.029, 0.75, 0.115, 0.043, frame),
    box(0, 0, 0.043, 0.127, 0.115, 0.794, frame),
    ...[0.24, 0.466, 0.681].flatMap((height, i) => [
      disk(0, 0, height - 0.019, 0.92, 0.065, 0.039, steel, "x"),
      ...[-1, 1].flatMap(s => [
        disk(s * 0.235, 0, height - (0.157 - i * 0.026), 0.085, 0.69 - i * 0.17, 0.314 - i * 0.052, black, "x"),
        disk(s * 0.327, 0, height - (0.127 - i * 0.025), 0.089, 0.56 - i * 0.142, 0.254 - i * 0.05, i % 2 ? blue : orange, "x"),
        disk(s * 0.381, 0, height - 0.037, 0.022, 0.158, 0.074, chrome, "x"),
      ]),
    ]),
    disk(0.405, -0.35, 0.025, 0.075, 0.071, 0.975, chrome),
    disk(0.405, -0.35, 0.185, 0.095, 0.093, 0.21, black),
  ];
}

function bag(standing: boolean): PackPart[] {
  const bottom = standing ? 0.42 : 0.05;
  const cylinderHeight = standing ? 0.49 : 0.78;
  const diameter = standing ? 0.65 : 0.94;
  return [
    ...(standing ? [
      disk(0, 0, 0, 0.99, 0.99, 0.164, black),
      disk(0, 0, 0.161, 0.84, 0.84, 0.109, frame),
      disk(0, 0, 0.266, 0.146, 0.146, 0.182, steel),
      ...evenly(6, 0.281, 0.385, y => disk(0, 0, y, 0.215, 0.215, 0.012, black)),
    ] : [
      ...[-0.27, 0.27].flatMap(x => [-0.258, 0.258].map(z => side([z, 0.826], [0, 0.965], x * 0.51, 0.025, 0.013, steel))),
      disk(0, 0, 0.948, 0.062, 0.062, 0.05, steel),
    ]),
    disk(0, 0, bottom - 0.038, diameter * 0.87, diameter * 0.87, 0.053, rubber),
    disk(0, 0, bottom, diameter, diameter, cylinderHeight, standing ? frame : "#276e68"),
    disk(0, 0, bottom + cylinderHeight - 0.027, diameter * 1.015, diameter * 1.015, 0.044, black),
    disk(0, 0, bottom + cylinderHeight * 0.19, diameter * 1.016, diameter * 1.016, 0.025, orange),
    disk(0, 0, bottom + cylinderHeight * 0.357, diameter * 1.012, diameter * 1.012, 0.009, steel),
  ];
}

function sauna(style: "classic" | "small" | "panorama" | "infrared"): PackPart[] {
  const wide = style === "panorama";
  const glassDoors = style === "panorama" || style === "infrared";
  const bench = style === "small" ? 0.23 : 0.27;
  const lumbar = style === "infrared" ? "#b75e42" : cedar;
  const screen = wide ? 0.445 : 0.205;
  const lintel = style === "infrared" ? "#534137" : cedar;
  return [
    box(0, 0, 0, 0.99, 0.97, 0.051, cedar),
    ...evenly(10, -0.425, 0.425, x => box(x, 0, 0.05, 0.081, 0.9, 0.012, linden)),
    box(0, -0.453, 0.059, 0.92, 0.071, 0.878, cedar),
    ...[-0.468, 0.468].flatMap(x => [
      box(x, -0.055, 0.051, 0.056, 0.82, 0.888, cedar),
      ...evenly(8, 0.14, 0.835, y => box(x * 0.932, -0.062, y, 0.013, 0.785, 0.021, linden)),
      box(x, 0.448, 0.051, 0.065, 0.095, 0.902, lintel),
    ]),
    box(0, -0.02, 0.929, 0.99, 0.94, 0.063, lintel),
    ...evenly(8, -0.421, 0.421, x => box(x, 0.009, 0.992, 0.091, 0.971, 0.008, cedar)),
    box(0, 0.443, 0.839, 0.995, 0.081, 0.108, lintel),
    ...(!wide ? [
      box(-(screen + 0.464) / 2, 0.44, 0.053, 0.464 - screen, 0.065, 0.788, cedar),
      box((screen + 0.464) / 2, 0.44, 0.053, 0.464 - screen, 0.065, 0.788, cedar),
    ] : [box(-0.071, 0.448, 0.054, 0.025, 0.082, 0.785, lintel)]),
    ...[screen, wide ? -0.057 : -screen].map(x => box(x, 0.466, 0.079, 0.043, 0.037, 0.758, lintel)),
    box(wide ? 0.16 : 0, 0.466, 0.074, wide ? 0.56 : 0.45, 0.037, 0.037, lintel),
    box(wide ? 0.011 : -0.126, 0.487, 0.376, 0.043, 0.026, 0.156, glassDoors ? chrome : cedar),
    ...[-0.324, 0.324].map(x => box(x, -0.251, 0.059, 0.074, 0.106, bench - 0.056, cedar)),
    ...evenly(6, -0.417, -0.134, z => box(0, z, bench, 0.829, 0.042, 0.033, linden)),
    ...evenly(4, 0.348, 0.544, y => box(0, -0.413, y, 0.808, 0.034, 0.026, linden)),
    ...(style === "infrared" ? [
      ...[-0.275, 0, 0.275].flatMap(x => [
        box(x, -0.387, 0.577, 0.196, 0.052, 0.237, black),
        { ...box(x, -0.355, 0.602, 0.151, 0.015, 0.178, lumbar), bind: { slot: "heater", kind: "glow" as const } },
      ]),
    ] : [
      box(0.301, 0.277, 0.054, 0.245, 0.228, 0.262, frame),
      ...evenly(5, 0.102, 0.266, y => box(0.297, 0.393, y, 0.21, 0.013, 0.012, steel)),
      ...[0.238, 0.348].flatMap(x => [0.24, 0.318].map(z => disk(x, z, 0.312, 0.088, 0.077, 0.041, black))),
      indicator(0.322, 0.4, 0.286, 0.067, 0.024, "heater"),
    ]),
    { ...box(0, -0.396, 0.862, 0.71, 0.044, 0.024, "#ffd49b"), bind: { slot: "cabin_light", kind: "glow" } },
  ];
}

function mirror(stand: boolean, smart: boolean): PackPart[] {
  const panelZ = stand ? 0.337 : 0.17;
  const bottom = stand ? 0.13 : 0.025;
  return [
    ...(stand ? [
      podium(0, -0.035, 0, 0.97, 0.91, 0.045, black, 0.88, 0.82),
      ...[-0.294, 0.294].map(x => side([-0.363, 0.032], [0.241, 0.61], x, 0.105, 0.033, steel)),
    ] : [box(0, -0.347, 0.174, 0.83, 0.288, 0.636, frame)]),
    box(0, panelZ, bottom, 1, stand ? 0.23 : 0.557, 1 - bottom, smart ? black : chrome),
    box(0, 0.456, bottom + 0.035, 0.94, 0.063, 0.937 - bottom, "#8caab5"),
    ...[-0.22, 0.183].map((x, i) => outline(
      [[x - 0.145, bottom + 0.129], [x - 0.093, bottom + 0.129], [x + 0.239, 0.895 - i * 0.125], [x + 0.187, 0.895 - i * 0.125]],
      0.49, 0.008, "#a9c5cc",
    )),
    ...(smart ? [
      box(0, 0.492, bottom + 0.065, 0.86, 0.012, 0.395, "#34454f"),
      { ...box(0, 0.495, bottom + 0.091, 0.78, 0.01, 0.323, "#314b5d"), screen: true },
      box(0, 0.492, 0.956, 0.109, 0.012, 0.022, frame),
      box(0.39, 0.493, bottom + 0.04, 0.043, 0.01, 0.011, mint),
    ] : [
      box(-0.334, 0.492, 0.035, 0.012, 0.012, 0.943, "#64818d"),
      box(0.334, 0.492, 0.035, 0.012, 0.012, 0.943, "#64818d"),
    ]),
  ];
}

function kettlebell(x: number, z: number, base: number, size: number, color: string): PackPart[] {
  return [
    disk(x, z, base, size * 0.8, size * 1.65, size * 0.63, black),
    disk(x, z, base + size * 0.114, size, size * 2.15, size * 0.47, color),
    ...[-0.39, 0.39].map(s => box(x + s * size, z, base + size * 0.55, size * 0.156, size * 0.427, size * 0.61, black)),
    box(x, z, base + size * 1.113, size * 0.9, size * 0.427, size * 0.14, black),
  ];
}

function massageChair(): PackPart[] {
  return [
    podium(0, 0.006, 0, 0.79, 0.76, 0.115, black, 0.91, 0.82),
    podium(0, 0.066, 0.11, 0.96, 0.801, 0.24, frame, 0.81, 0.73),
    ...[-0.384, 0.384].flatMap(x => [
      side([-0.322, 0.282], [0.302, 0.389], x, 0.202, 0.207, "#857175"),
      side([-0.137, 0.465], [0.307, 0.47], x, 0.172, 0.073, "#665861"),
    ]),
    side([-0.147, 0.386], [-0.388, 0.944], 0, 0.676, 0.133, "#857175"),
    side([-0.103, 0.378], [-0.317, 0.93], 0, 0.557, 0.119, "#aa8c85"),
    box(0, -0.309, 0.838, 0.482, 0.121, 0.146, "#665861"),
    podium(0, 0.06, 0.323, 0.69, 0.498, 0.109, "#aa8c85", 0.62, 0.449),
    side([0.228, 0.338], [0.406, 0.147], 0, 0.721, 0.188, "#857175"),
    ...[-0.181, 0.181].map(x => box(x, 0.384, 0.127, 0.251, 0.19, 0.125, "#665861")),
    box(0.371, 0.14, 0.513, 0.129, 0.152, 0.029, black),
    indicator(0.372, 0.207, 0.525, 0.051, 0.017),
  ];
}

function cableTrainer(): PackPart[] {
  return [
    ...[-0.423, 0.423].flatMap(x => [
      box(x, 0.027, 0, 0.137, 0.941, 0.043, frame),
      box(x, -0.305, 0.03, 0.086, 0.099, 0.933, frame),
      side([-0.30, 0.061], [0.225, 0.217], x, 0.094, 0.052, frame),
    ]),
    ...[0.065, 0.918].map(y => box(0, -0.315, y, 0.92, 0.147, 0.071, frame)),
    box(0, -0.437, 0.121, 0.59, 0.098, 0.773, black),
    ...[-0.186, 0.186].map(x => box(x, -0.274, 0.139, 0.02, 0.048, 0.778, chrome)),
    ...evenly(11, 0.14, 0.482, y => box(0, -0.302, y, 0.51, 0.225, 0.025, rubber)),
    box(0.209, -0.174, 0.357, 0.096, 0.032, 0.026, orange),
    disk(0, -0.196, 0.831, 0.181, 0.033, 0.09, black, "z"),
    disk(0, 0.108, 0.903, 0.15, 0.044, 0.07, black, "z"),
    side([-0.187, 0.888], [0.104, 0.952], 0, 0.018, 0.014, slateCable),
    box(0, 0.12, 0.836, 0.018, 0.018, 0.117, slateCable),
    ...[-1, 1].map(s => stroke([0, 0.841], [s * 0.312, 0.752], 0.12, 0.034, 0.028, steel)),
    ...[-0.295, 0.295].map(x => box(x, 0.12, 0.739, 0.178, 0.047, 0.037, black)),
    box(0, 0.053, 0.964, 0.199, 0.46, 0.035, frame),
  ];
}

export const openFitness: readonly PackItem[] = [
  fitness("treadmill", ["Cinta de correr", "Treadmill", "Laufband"], [0.85, 1.9, 1.45], treadmill(false), { electric: true, slots: [activity] }),
  fitness("power_rack", ["Jaula de fuerza con banco", "Power rack with bench", "Power Rack mit Hantelbank"], [1.5, 2.2, 2.2], rack(true)),
  fitness("rower", ["Remo con resistencia de aire", "Air-resistance rowing machine", "Luft-Rudergerät"], [0.55, 2.2, 0.60], rower(false)),
  fitness("spin_bike", ["Bicicleta de spinning", "Spin bike", "Indoor Bike"], [0.55, 1.2, 1.15], spinBike(false), { electric: true, slots: [activity] }),
  fitness("dumbbell_rack", ["Estante doble para mancuernas", "Two-tier dumbbell rack", "Zweistufige Kurzhantelablage"], [1.2, 0.45, 0.85], [
    ...[-0.423, 0.423].flatMap(x => [
      box(x, 0, 0, 0.144, 0.94, 0.061, frame),
      side([0.231, 0.05], [-0.193, 0.812], x, 0.095, 0.073, frame),
    ]),
    ...[0, 1].flatMap(tier => {
      const z = 0.22 - tier * 0.43;
      const y = 0.26 + tier * 0.455;
      return [
        box(0, z, y, 0.94, 0.401, 0.063, steel),
        box(0, z + 0.19, y + 0.063, 0.94, 0.051, 0.069, frame),
        ...evenly(4, -0.339, 0.339, (x, i) => dumbbell(x, z, y + 0.065, 0.201, (tier ? 0.066 : 0.084) + i * 0.008, black)).flat(),
      ];
    }),
  ]),
  fitness("bag_hanging", ["Bolsa de boxeo colgante", "Hanging punching bag", "Hängender Boxsack"], [0.4, 0.4, 1.4], bag(false), { mount: "ceiling" }),
  fitness("yoga", ["Colchoneta de yoga con bloques", "Yoga mat with blocks", "Yogamatte mit Blöcken"], [0.7, 1.9, 0.12], [
    podium(0, 0, 0, 0.99, 0.98, 0.066, "#635689", 0.95, 0.965),
    box(0, 0, 0.066, 0.878, 0.92, 0.018, "#8b77a5"),
    ...[-0.35, 0.35].map(x => box(x, 0, 0.084, 0.027, 0.899, 0.006, "#bc9ac8")),
    ...evenly(8, -0.36, 0.36, z => box(0, z, 0.084, 0.62, 0.012, 0.008, "#a38bbb")),
    podium(-0.225, -0.348, 0.089, 0.31, 0.169, 0.87, cedar, 0.252, 0.146),
    podium(0.225, -0.348, 0.089, 0.31, 0.169, 0.87, cedar, 0.252, 0.146),
  ]),
  fitness("elliptical", ["Elíptico", "Elliptical trainer", "Crosstrainer"], [0.7, 1.8, 1.65], elliptical(false), { electric: true, slots: [activity] }),
  fitness("mirrors", ["Pared de espejos de gimnasio", "Gym mirror wall", "Fitness-Spiegelwand"], [2, 0.05, 1.8], mirror(false, false), { mount: "wall", wall_y: 0.25 }),
  fitness("ball", ["Pelota de gimnasia", "Exercise ball", "Gymnastikball"], [0.65, 0.65, 0.65], [
    ...evenly(22, 0.016, 0.972, (y, i) => {
      const diameter = Math.sqrt(1 - (2 * (y + 0.022) - 1) ** 2);
      return disk(0, 0, y, diameter, diameter, Math.min(0.046, 0.99 - y), i % 4 === 2 ? "#668faf" : "#71a6c4");
    }),
    disk(0, 0, 0.007, 0.235, 0.235, 0.028, "#668faf"),
    disk(0, 0, 0.99, 0.17, 0.17, 0.01, "#5b7d99"),
  ]),
  fitness("wall_bars", ["Espaldera sueca", "Swedish wall bars", "Sprossenwand"], [0.9, 0.15, 2.4], [
    ...[-0.437, 0.437].flatMap(x => [
      box(x, -0.016, 0, 0.126, 0.83, 0.99, cedar),
      ...[0.105, 0.49, 0.911].map(y => box(x, -0.442, y, 0.106, 0.109, 0.041, steel)),
    ]),
    ...evenly(12, 0.086, 0.913, y => disk(0, 0.101, y, 0.86, 0.206, 0.017, linden, "x")),
    disk(0, 0.403, 0.944, 0.883, 0.182, 0.02, chrome, "x"),
    ...[-0.418, 0.418].map(x => box(x, 0.202, 0.922, 0.091, 0.527, 0.062, cedar)),
  ], { mount: "wall", wall_y: 0 }),
  fitness("smart_mirror", ["Espejo inteligente de pared", "Wall-mounted smart fitness mirror", "Smarter Wand-Fitnessspiegel"], [0.6, 0.05, 1.6], mirror(false, true),
    { mount: "wall", wall_y: 0.32, electric: true }),
  fitness("bike_trainer", ["Bicicleta con rodillo inteligente", "Bicycle on a smart trainer", "Fahrrad auf Smart Rollentrainer"], [0.6, 1.8, 1.1], bicycleTrainer(), { electric: true, slots: [activity] }),
  fitness("sauna", ["Sauna de madera con banco", "Timber sauna with bench", "Holzsauna mit Sitzbank"], [1.8, 1.6, 2.05], sauna("classic"), { electric: true, slots: [saunaLight, saunaHeat] }),
  fitness("massage", ["Sillón de masaje", "Massage chair", "Massagesessel"], [0.8, 1.5, 1.15], massageChair(), { group: "seating", electric: true, slots: [activity] }),
  fitness("kettlebells", ["Estante con pesas rusas", "Kettlebell stand", "Kettlebell-Ständer"], [0.8, 0.3, 0.6], [
    ...[-0.375, 0.375].map(x => box(x, 0, 0, 0.08, 0.95, 0.715, frame)),
    ...[0.134, 0.64].map(y => box(0, 0, y, 0.89, 0.94, 0.075, steel)),
    ...[-0.276, 0, 0.276].flatMap((x, i) => [
      ...kettlebell(x, 0, 0.212, 0.202 + 0.017 * i, i === 1 ? blue : frame),
      ...kettlebell(x, 0, 0.715, 0.162 + 0.014 * i, i === 1 ? mint : orange),
    ]),
  ]),
  fitness("water_cooler", ["Dispensador de agua con bidón", "Water cooler with bottle", "Wasserspender mit Flasche"], [0.35, 0.35, 1.2], [
    podium(0, -0.02, 0, 0.97, 0.95, 0.637, "#d5dad6", 0.9, 0.88),
    box(0, 0.437, 0.305, 0.64, 0.085, 0.244, black),
    box(0, 0.445, 0.293, 0.684, 0.107, 0.027, steel),
    ...[-0.169, 0.169].map((x, i) => box(x, 0.453, 0.508, 0.108, 0.083, 0.046, i === 0 ? blue : orange)),
    disk(0, 0, 0.602, 0.33, 0.33, 0.092, chrome),
    disk(0, 0, 0.672, 0.75, 0.75, 0.266, "#75b6d2"),
    ...evenly(4, 0.719, 0.877, y => disk(0, 0, y, 0.777, 0.777, 0.018, "#a0c9d6")),
    disk(0, 0, 0.927, 0.63, 0.632, 0.046, "#96c1d0"),
    disk(0, 0, 0.968, 0.375, 0.375, 0.03, "#a6cbd7"),
  ], { group: "appliance" }),
  fitness("walking_pad", ["Cinta compacta para escritorio", "Under-desk walking pad", "Walking Pad für den Schreibtisch"], [0.56, 1.45, 0.15], [
    ...runningDeck(0.98, true),
    box(0, -0.373, 0.945, 0.32, 0.131, 0.029, "#4a5d68"),
    indicator(0.02, -0.257, 0.853, 0.072, 0.058),
    ...[-0.314, 0.314].map(x => disk(x, -0.448, 0.137, 0.087, 0.066, 0.26, steel, "x")),
  ], { electric: true, slots: [activity] }),
  fitness("treadmill_screen", ["Cinta de correr con pantalla", "Treadmill with screen", "Laufband mit Bildschirm"], [0.9, 2, 1.65], treadmill(true), { electric: true }),
  fitness("rower_water", ["Remo con resistencia de agua", "Water-resistance rowing machine", "Wasser-Rudergerät"], [0.56, 2.1, 0.58], rower(true)),
  fitness("spin_screen", ["Bicicleta de spinning con pantalla", "Spin bike with screen", "Indoor Bike mit Bildschirm"], [0.55, 1.2, 1.35], spinBike(true), { electric: true }),
  fitness("elliptical_screen", ["Elíptico con pantalla", "Elliptical with screen", "Crosstrainer mit Bildschirm"], [0.7, 1.8, 1.75], elliptical(true), { electric: true }),
  fitness("half_rack", ["Soporte abierto con barra", "Half rack with barbell", "Halbes Power Rack mit Hantelstange"], [1.5, 1.3, 2.2], rack(false)),
  fitness("weight_bench", ["Banco de pesas inclinado", "Incline weight bench", "Verstellbare Schrägbank"], [0.55, 1.4, 0.98], [
    ...[-0.31, 0.379].map(z => box(0, z, 0, 0.97, 0.108, 0.062, frame)),
    side([-0.317, 0.073], [0.384, 0.094], 0, 0.179, 0.055, frame),
    side([0.329, 0.084], [0.157, 0.416], 0, 0.131, 0.06, frame),
    side([-0.274, 0.074], [-0.187, 0.676], 0, 0.115, 0.056, frame),
    side([-0.405, 0.935], [0.096, 0.463], 0, 0.715, 0.105, black),
    side([0.098, 0.464], [0.399, 0.485], 0, 0.725, 0.093, black),
    side([-0.403, 0.947], [0.084, 0.488], 0.33, 0.027, 0.012, orange),
    ...evenly(5, -0.213, 0.095, z => box(0, z, 0.156, 0.218, 0.019, 0.064, steel)),
  ]),
  fitness("dumbbell_tower", ["Torre de mancuernas", "Dumbbell tower", "Kurzhantelturm"], [0.55, 0.55, 1.1], [
    ...[-0.333, 0.333].flatMap(x => [
      box(x, 0, 0, 0.233, 0.94, 0.058, black),
      side([-0.329, 0.043], [-0.157, 0.968], x, 0.126, 0.067, frame),
    ]),
    box(0, -0.161, 0.926, 0.785, 0.115, 0.068, frame),
    ...[0.177, 0.35, 0.52, 0.692, 0.86].flatMap((y, i) => {
      const z = 0.202 - i * 0.074;
      return [
        box(0, z - 0.014, y - 0.035, 0.807, 0.202, 0.065, frame),
        ...[-0.219, 0.219].flatMap(x => dumbbell(x, z, y + 0.03, 0.326, 0.056 - i * 0.006, i % 2 ? blue : rubber)),
      ];
    }),
  ]),
  fitness("plate_tree", ["Soporte para discos y barra", "Weight plate tree and bar", "Hantelscheibenständer mit Langhantel"], [0.6, 0.6, 1.3], weightTree()),
  fitness("bag_standing", ["Bolsa de boxeo con base", "Freestanding punching bag", "Stehender Boxsack"], [0.6, 0.6, 1.7], bag(true)),
  fitness("cable_tower", ["Torre de poleas con pesas", "Cable tower with weight stack", "Kabelzugturm mit Gewichtsblock"], [1, 1.3, 2.1], cableTrainer()),
  fitness("sauna_small", ["Sauna compacta 120 × 120", "Compact 120 × 120 sauna", "Kompaktsauna 120 × 120"], [1.2, 1.2, 2], sauna("small"), { electric: true, slots: [saunaLight, saunaHeat] }),
  fitness("sauna_panorama", ["Sauna panorámica 220 × 200", "Panoramic 220 × 200 sauna", "Panoramasauna 220 × 200"], [2.2, 2, 2.1], sauna("panorama"), { electric: true, slots: [saunaLight, saunaHeat] }),
  fitness("infrared", ["Cabina de infrarrojos", "Infrared cabin", "Infrarotkabine"], [1.2, 1.05, 1.95], sauna("infrared"), { electric: true, slots: [saunaLight, saunaHeat] }),
  fitness("mirror_stand", ["Espejo inteligente con soporte", "Smart fitness mirror on a stand", "Smarter Fitnessspiegel mit Standfuß"], [0.65, 0.4, 1.8],
    mirror(true, true), { electric: true }),
];
