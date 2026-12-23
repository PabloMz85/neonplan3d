import { box, disk, outline, type Point } from "./open-shapes.ts";
import type { PackItem, PackPart } from "./packs.ts";

const rubber = "#1c2028";
const trim = "#303946";
const glass = "#345568";
const alloy = "#aebac5";
const chrome = "#d7dce0";

interface Vehicle {
  id: string;
  es: string;
  en: string;
  de: string;
  size: [number, number, number];
  paint: string;
  belt: number;
  /** Side silhouette above the belt, read from the rear towards the nose. */
  rear: number;
  rearRoof: number;
  frontRoof: number;
  front: number;
  roof: number;
  pillars: number[];
  axles?: number[];
  style?: "sport" | "electric" | "open" | "cargo" | "pickup" | "pop-top" | "rv" | "caravan" | "trailer" | "suv" | "wagon";
}

function side(points: Point[], x: number, width: number, color: string): PackPart {
  const part = outline(points, 0, width, color);
  return { ...part, axis: "x", x, z: part.x, w: part.d, d: part.w };
}

function slope(x: number, from: Point, to: Point, width: number, color: string): PackPart {
  const dz = to[0] - from[0];
  const dy = to[1] - from[1];
  const length = Math.hypot(dz, dy);
  const z = -dy / length * 0.008;
  const y = dz / length * 0.008;
  return side([[from[0] + z, from[1] + y], [to[0] + z, to[1] + y],
    [to[0] - z, to[1] - y], [from[0] - z, from[1] - y]], x, width, color);
}

function wheels(v: Vehicle): PackPart[] {
  const [width, depth, height] = v.size;
  const diameter = Math.min(0.82, height * 0.48);
  const dh = diameter / height;
  const dd = diameter / depth;
  const tireWidth = Math.min(0.25, diameter * 0.38) / width;
  return (v.axles ?? [-0.29, 0.29]).flatMap(z => [-1, 1].flatMap(sign => {
    const x = sign * (0.483 - tireWidth / 2);
    return [
      disk(x, z, 0, tireWidth, dd, dh, rubber, "x"),
      disk(sign * 0.483, z, dh * 0.19, 0.016, dd * 0.62, dh * 0.62, alloy, "x"),
      disk(sign * 0.493, z, dh * 0.35, 0.009, dd * 0.30, dh * 0.30, trim, "x"),
      disk(sign * 0.497, z, dh * 0.43, 0.005, dd * 0.14, dh * 0.14, chrome, "x"),
    ];
  }));
}

function cabin(v: Vehicle): PackPart[] {
  const { rear, rearRoof, frontRoof, front, belt, roof, pillars, paint, style } = v;
  const low = belt + 0.008;
  const top = roof - 0.042;
  const width = style === "rv" || style === "caravan" ? 0.9 : 0.78;
  const sideX = width / 2;
  const points: Point[] = [[rear, belt], [front, belt], [frontRoof, roof], [rearRoof, roof]];
  const parts = [side(points, 0, width, paint),
    box(0, (rearRoof + frontRoof) / 2, roof - 0.024, width + 0.018, frontRoof - rearRoof, 0.024, paint)];

  const rail = (z: number) => Math.min(top, low + (top - low) * (z - rear) / (rearRoof - rear),
    low + (top - low) * (front - z) / (front - frontRoof));
  const bounds = [rear + 0.04, ...pillars, front - 0.04];
  for (const sign of [-1, 1]) {
    const x = sign * (sideX + 0.004);
    for (let i = 1; i < bounds.length; i++) {
      if ((style === "cargo" || style === "rv" || style === "caravan") && i === 1) continue;
      const left = bounds[i - 1]! + 0.007;
      const right = bounds[i]! - 0.007;
      const upper: Point[] = [left, rearRoof, frontRoof, right].filter(z => z >= left && z <= right).map(z => [z, rail(z)]);
      parts.push(side([[left, low], [right, low], ...upper.reverse()], x, 0.012, glass));
      parts.push(box(sign * 0.461, right - 0.018, belt - 0.05, 0.014, 0.041, 0.018, chrome));
    }
  }

  // The windscreens are tilted plates and share the slope of the cabin shell.
  if (style !== "caravan") {
    parts.push(slope(0, [front - 0.012, low + 0.022], [frontRoof + 0.011, top + 0.025], width * 0.87, glass));
    for (const x of [-0.443, 0.443]) parts.push(box(x, front - 0.016, belt + 0.043, 0.092, 0.036, 0.046, trim));
  }
  if (style !== "pickup" && style !== "cargo" && style !== "rv") {
    parts.push(slope(0, [rear + 0.01, low + 0.018], [rearRoof - 0.007, top + 0.025], width * 0.85, glass));
  }
  return parts;
}

function details(v: Vehicle): PackPart[] {
  const { belt, paint, roof, style } = v;
  switch (style) {
    case "trailer":
    case "pickup": {
      const rear = -0.443;
      const front = style === "pickup" ? -0.066 : 0.252;
      const length = front - rear;
      const middle = (front + rear) / 2;
      const rim = style === "pickup" ? 0.681 : roof;
      return [
        box(0, middle, belt, 0.84, length, 0.018, trim),
        ...[-0.418, 0.418].flatMap(x => [
          box(x, middle, belt, 0.084, length, rim - belt, paint),
          box(x, middle, rim - 0.012, 0.087, length, 0.014, alloy),
        ]),
        ...[rear, front].map(z => box(0, z, belt, 0.82, 0.035, rim - belt, paint)),
        ...Array.from({ length: 6 }, (_, i) => box((i - 2.5) * 0.117, middle, belt + 0.018, 0.019, length - 0.046, 0.008, alloy)),
      ];
    }
    case "open":
      return [
        box(0, -0.035, belt, 0.78, 0.49, 0.033, trim),
        ...[-0.21, 0.21].flatMap(x => [
          box(x, -0.087, belt + 0.029, 0.28, 0.15, 0.078, "#a36947"),
          { ...box(x, -0.15, belt + 0.068, 0.26, 0.046, 0.23, "#a36947"), shape: "loft" as const, tw: 0.2, tz: -0.168 },
          box(x, -0.164, belt + 0.29, 0.15, 0.036, 0.084, "#6a4132"),
          box(x * 2.13, 0.147, belt + 0.043, 0.098, 0.04, 0.052, trim),
        ]),
        slope(0, [0.19, belt + 0.025], [0.126, 0.99], 0.78, trim),
        slope(0, [0.188, belt + 0.039], [0.129, 0.969], 0.71, glass),
      ];
    case "pop-top":
      return [
        side([[-0.37, roof - 0.035], [0.27, roof - 0.035], [0.21, 0.99], [-0.355, roof + 0.042]], 0, 0.75, "#aa835d"),
        slope(0, [-0.37, roof + 0.034], [0.21, 0.99], 0.83, paint),
        ...[-0.38, 0.38].map(x => side([[-0.14, roof + 0.025], [0.12, roof + 0.025], [0.103, 0.92]], x, 0.012, trim)),
      ];
    case "caravan":
    case "rv":
      return [
        box(0, -0.22, roof - 0.012, 0.45, 0.14, 0.046, "#b3c5cd"),
        box(0, 0.035, roof - 0.012, 0.42, 0.115, 0.036, "#879992"),
        ...[-0.456, 0.456].flatMap(x => [
          box(x, -0.033, belt - 0.11, 0.012, 0.13, 0.47, "#c8cec0"),
          box(x * 1.02, -0.033, belt + 0.035, 0.013, 0.091, 0.17, glass),
          box(x * 1.025, -0.074, belt - 0.018, 0.015, 0.025, 0.018, trim),
          box(x, -0.13, belt - 0.13, 0.013, 0.51, 0.026, "#5a8b86"),
        ]),
        ...(style === "rv" ? [
          box(0, 0.324, belt - 0.008, 0.79, 0.22, 0.12, paint),
          slope(0, [0.423, belt + 0.008], [0.342, belt + 0.27], 0.76, glass),
        ] : []),
      ];
    case "cargo":
      return [
        ...[-0.46, 0.46].flatMap(x => [
          box(x, -0.095, belt + 0.011, 0.014, 0.42, 0.02, trim),
          box(x, -0.235, belt + 0.058, 0.014, 0.055, 0.018, chrome),
          box(x, -0.28, belt - 0.11, 0.012, 0.34, 0.018, alloy),
        ]),
        slope(0, [-0.456, belt + 0.04], [-0.430, roof - 0.055], 0.013, trim),
        ...[-0.08, 0.08].map(x => box(x, -0.456, belt + 0.122, 0.083, 0.013, 0.019, trim)),
      ];
    case "wagon":
    case "suv":
      return [
        ...[-0.285, 0.285].flatMap(x => [
          ...[-0.247, 0.042].map(z => box(x, z, roof - 0.007, 0.047, 0.035, 0.043, trim)),
          box(x, -0.102, roof + 0.023, 0.043, 0.33, 0.026, alloy),
        ]),
        ...(style === "suv" ? [
          ...[-0.32, 0.32].map(x => disk(x, 0.456, belt * 0.45, 0.08, 0.032, 0.083, "#fff3c7", "z")),
          box(0, 0.462, belt * 0.38, 0.48, 0.039, 0.047, alloy),
        ] : []),
      ];
    case "sport":
      return [
        box(0, -0.437, belt + 0.062, 0.73, 0.069, 0.028, trim),
        ...[-0.22, 0.22].map(x => box(x, -0.432, belt - 0.015, 0.055, 0.033, 0.078, trim)),
      ];
    case "electric":
      return [
        box(0, -0.048, roof - 0.002, 0.62, 0.23, 0.01, glass),
        box(0, 0.462, belt - 0.115, 0.6, 0.025, 0.022, "#83c9e2"),
      ];
    default:
      return [];
  }
}

function vehicle(v: Vehicle): PackItem {
  const { id, es, en, de, size, belt, paint, style } = v;
  const towed = style === "trailer" || style === "caravan";
  const nose = towed ? 0.267 : 0.455;
  const tail = -0.463;
  const parts: PackPart[] = [
    box(0, -0.027, belt * 0.33, 0.72, 0.79, belt * 0.27, rubber),
    { ...box(0, (nose + tail) / 2, belt * 0.48, 0.91, nose - tail, belt * 0.52, paint), shape: "loft", tw: 0.87, td: nose - tail - 0.023 },
    box(0, tail, belt * 0.45, 0.85, 0.054, belt * 0.14, trim),
    box(0, nose, belt * 0.44, 0.86, 0.054, belt * 0.14, trim),
    ...[-1, 1].flatMap(sign => [
      box(sign * 0.453, -0.004, belt * 0.50, 0.029, 0.375, belt * 0.085, trim),
      box(sign * 0.343, tail - 0.002, belt * 0.68, 0.17, 0.026, belt * 0.14, "#d64244"),
      ...(!towed ? [box(sign * 0.32, nose + 0.007, belt * 0.71, 0.22, 0.029, belt * 0.153, "#ebf2da")] : []),
    ]),
    box(0, tail - 0.029, belt * 0.59, 0.21, 0.01, belt * 0.12, chrome),
    ...wheels(v),
    ...(!towed ? [
      box(0, nose + 0.013, belt * 0.64, 0.40, 0.027, belt * 0.18, style === "electric" ? paint : trim),
      box(0, nose + 0.030, belt * 0.64, 0.16, 0.009, belt * 0.092, chrome),
    ] : [
      { ...box(0, 0.365, belt * 0.32, 0.59, 0.25, belt * 0.11, alloy), shape: "poly", axis: "y",
        pts: [[-0.5, -0.5], [0.5, -0.5], [0.095, 0.5], [-0.095, 0.5]] } satisfies PackPart,
      disk(0, 0.478, belt * 0.38, 0.1, 0.041, belt * 0.10, trim),
    ]),
    ...(style === "trailer" || style === "open" ? [] : cabin(v)),
    ...details(v),
  ];
  return {
    id: "pablomz.open_vehicle_" + id, name: { es, en, de }, size,
    group: "vehicle", room: ["garage", "garden"], mount: "floor", vehicle: true,
    tags: ["vehículos abiertos", "open vehicles", "offene fahrzeuge"], parts,
  };
}

export const openVehicles = ([
  { id: "family", es: "Monovolumen familiar", en: "Family minivan", de: "Familienvan",
    size: [2, 4.85, 1.78], paint: "#507daa", belt: 0.59, rear: -0.443, rearRoof: -0.40, frontRoof: 0.14, front: 0.34, roof: 1, pillars: [-0.257, -0.015] },
  { id: "wagon", es: "Auto rural", en: "Station wagon", de: "Kombi",
    size: [1.85, 4.75, 1.5], paint: "#788976", belt: 0.61, rear: -0.448, rearRoof: -0.36, frontRoof: 0.094, front: 0.266, roof: 0.949, pillars: [-0.24, -0.031], style: "wagon" },
  { id: "suv", es: "SUV", en: "SUV", de: "SUV",
    size: [1.95, 4.6, 1.68], paint: "#a27649", belt: 0.67, rear: -0.44, rearRoof: -0.356, frontRoof: 0.116, front: 0.286, roof: 0.949, pillars: [-0.25, -0.033], style: "suv" },
  { id: "hatch", es: "Auto compacto", en: "Compact hatchback", de: "Kompaktwagen",
    size: [1.75, 4.05, 1.45], paint: "#d5ab45", belt: 0.55, rear: -0.42, rearRoof: -0.25, frontRoof: 0.105, front: 0.31, roof: 1, pillars: [-0.11] },
  { id: "sedan", es: "Auto sedán", en: "Sedan", de: "Limousine",
    size: [1.85, 4.85, 1.45], paint: "#a2aab7", belt: 0.58, rear: -0.316, rearRoof: -0.14, frontRoof: 0.088, front: 0.29, roof: 1, pillars: [-0.039] },
  { id: "coupe", es: "Cupé deportivo", en: "Sports coupé", de: "Sportcoupé",
    size: [1.85, 4.5, 1.3], paint: "#b74546", belt: 0.62, rear: -0.398, rearRoof: -0.093, frontRoof: 0.053, front: 0.28, roof: 1, pillars: [-0.14], style: "sport" },
  { id: "convertible", es: "Descapotable", en: "Convertible", de: "Cabriolet",
    size: [1.85, 4.4, 1.35], paint: "#3d8793", belt: 0.56, rear: -0.3, rearRoof: -0.2, frontRoof: 0.126, front: 0.19, roof: 0.99, pillars: [], style: "open" },
  { id: "ev", es: "Auto eléctrico urbano", en: "City electric car", de: "Elektro-Stadtauto",
    size: [1.8, 4.25, 1.55], paint: "#84b5c5", belt: 0.56, rear: -0.419, rearRoof: -0.28, frontRoof: 0.158, front: 0.346, roof: 0.99, pillars: [-0.04], style: "electric" },
  { id: "minibus", es: "Minibús", en: "Minibus", de: "Kleinbus",
    size: [1.95, 4.9, 1.95], paint: "#b97558", belt: 0.49, rear: -0.448, rearRoof: -0.425, frontRoof: 0.277, front: 0.433, roof: 1, pillars: [-0.26, -0.08, 0.125] },
  { id: "panel_van", es: "Furgón de carga", en: "Panel van", de: "Kastenwagen",
    size: [2.05, 5.9, 2.45], paint: "#c5cbc6", belt: 0.43, rear: -0.455, rearRoof: -0.426, frontRoof: 0.258, front: 0.44, roof: 1, pillars: [0.206], style: "cargo" },
  { id: "pickup", es: "Camioneta pickup", en: "Pickup truck", de: "Pickup",
    size: [1.95, 5.3, 1.8], paint: "#687383", belt: 0.53, rear: -0.063, rearRoof: -0.046, frontRoof: 0.136, front: 0.295, roof: 1, pillars: [0.085], style: "pickup" },
  { id: "camper", es: "Camper con techo elevable", en: "Pop-top camper", de: "Camper mit Aufstelldach",
    size: [1.95, 4.9, 2.35], paint: "#6d9c8b", belt: 0.46, rear: -0.447, rearRoof: -0.407, frontRoof: 0.254, front: 0.417, roof: 0.778, pillars: [-0.152, 0.115], style: "pop-top" },
  { id: "motorhome", es: "Casa rodante motorizada", en: "Motorhome", de: "Wohnmobil",
    size: [2.3, 6.9, 3.1], paint: "#e0d9c3", belt: 0.42, rear: -0.451, rearRoof: -0.427, frontRoof: 0.282, front: 0.323, roof: 0.952, pillars: [-0.318, -0.12, 0.09], style: "rv" },
  { id: "caravan", es: "Casa rodante remolcable", en: "Travel caravan", de: "Wohnwagen",
    size: [2.3, 6.5, 2.6], paint: "#d8d1b6", belt: 0.38, rear: -0.447, rearRoof: -0.383, frontRoof: 0.151, front: 0.267, roof: 0.952, pillars: [-0.325, -0.13, 0.065], axles: [-0.124, 0.016], style: "caravan" },
  { id: "trailer", es: "Remolque de carga", en: "Utility trailer", de: "Lastenanhänger",
    size: [1.5, 3.2, 0.95], paint: "#839397", belt: 0.54, rear: -0.455, rearRoof: -0.421, frontRoof: 0, front: 0.267, roof: 0.99, pillars: [], axles: [-0.14], style: "trailer" },
] satisfies Vehicle[]).map(vehicle);
