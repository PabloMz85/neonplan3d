import type { PackSlot, PartBind } from "./live-parts.ts";
import type { PackItem, PackPart } from "./packs.ts";

const steel = "#586a79";
const graphite = "#303844";
const panel = "#43515e";
const socket = "#18232e";
const amber = "#f4b65d";
const mint = "#55d4b8";

function box(x: number, z: number, y: number, w: number, d: number, h: number, color: string): PackPart {
  return { shape: "box", x, z, y, w, d, h, color };
}

function disk(x: number, z: number, y: number, w: number, d: number, h: number, color: string, axis: "x" | "y" | "z" = "y"): PackPart {
  return { ...box(x, z, y, w, d, h, color), shape: "cyl", axis };
}

function light(x = 0.32, y = 0.5, slot = "activity", z = 0.484): PackPart {
  return { ...box(x, z, y, 0.07, 0.028, 0.08, mint), bind: { slot, kind: "blink" } };
}

function strip(count: number, start: number, end: number, part: (position: number, index: number) => PackPart): PackPart[] {
  return Array.from({ length: count }, (_, i) => part(start + (end - start) * i / (count - 1), i));
}

const activity: PackSlot = {
  id: "activity", name: { es: "Estado o actividad", en: "Status or activity", de: "Status oder Aktivität" },
  domains: ["binary_sensor", "sensor", "switch", "input_boolean"],
};
const door: PackSlot = {
  id: "door", name: { es: "Contacto de la puerta", en: "Door contact", de: "Türkontakt" },
  domains: ["binary_sensor"],
};
const battery: PackSlot = {
  id: "battery", name: { es: "Carga de la batería (%)", en: "Battery charge (%)", de: "Batterieladung (%)" },
  domains: ["sensor", "number", "input_number"],
};
const benchLight: PackSlot = {
  id: "bench_light", name: { es: "Barra LED", en: "LED bar", de: "LED-Leiste" },
  domains: ["light", "switch", "binary_sensor", "input_boolean"],
};

function item(
  id: string, labels: [string, string, string], size: PackItem["size"], parts: PackPart[],
  options: Pick<PackItem, "mount" | "group" | "slots"> = {},
): PackItem {
  const [es, en, de] = labels;
  return {
    id: `pablomz.open_homelab_${id}`, name: { es, en, de }, size,
    group: "tech", room: ["office", "garage"], tags: ["homelab abierto", "open homelab", "taller de electrónica"],
    electric: true, mount: "surface", slots: [activity], parts, ...options,
  };
}

const fan = (y: number): PackPart[] => [
  disk(0, 0.489, y, 0.58, 0.013, 0.29, socket, "z"),
  ...strip(4, y + 0.055, y + 0.23, (pos) => box(0, 0.495, pos, 0.42, 0.008, 0.015, steel)),
  disk(0, 0.496, y + 0.109, 0.13, 0.008, 0.067, graphite, "z"),
];

const rackDoor: PartBind = { slot: "door", kind: "open", hinge: "left", amount: 95 };

function printerBay(base: number, slot: string): PackPart[] {
  return [
    box(0, 0, base + 0.01, 0.78, 0.75, 0.027, graphite),
    box(-0.33, -0.02, base + 0.037, 0.05, 0.10, 0.155, steel),
    box(0.33, -0.02, base + 0.037, 0.05, 0.10, 0.155, steel),
    box(0, -0.02, base + 0.177, 0.70, 0.10, 0.018, steel),
    box(0, 0.03, base + 0.075, 0.57, 0.53, 0.013, panel),
    box(0, 0.010, base + 0.119, 0.13, 0.14, 0.047, amber),
    { ...box(0.26, 0.385, base + 0.023, 0.12, 0.04, 0.018, mint), bind: { slot, kind: "blink" } },
  ];
}

const bays = ["upper", "middle", "lower"] as const;
const printerSlots = bays.map((id, i): PackSlot => ({
  ...activity, id,
  name: { es: `Impresora ${i + 1} · estado`, en: `Printer ${i + 1} status`, de: `Drucker ${i + 1} Status` },
}));

export const openHomelab: readonly PackItem[] = [
  item("mini_server", ["Servidor domótico mini PC", "Mini PC home server", "Mini-PC-Heimserver"], [0.13, 0.13, 0.05], [
    box(0, 0, 0.07, 0.92, 0.94, 0.83, graphite),
    { ...box(0, 0, 0.9, 0.92, 0.94, 0.1, steel), shape: "loft", tw: 0.85, td: 0.86 },
    ...strip(7, -0.31, 0.31, (x) => box(x, -0.12, 0.993, 0.022, 0.47, 0.007, socket)),
    ...strip(3, -0.29, 0.19, (x) => box(x, 0.477, 0.24, 0.14, 0.024, 0.20, socket)),
    light(0.33, 0.64),
  ]),
  item("board_cluster", ["Clúster de cuatro placas", "Four-board computer cluster", "Vier-Platinen-Cluster"], [0.12, 0.10, 0.16], [
    ...[-0.41, 0.41].flatMap(x => [-0.39, 0.39].map(z => disk(x, z, 0, 0.08, 0.08, 0.98, steel))),
    box(0, 0, 0, 1, 0.94, 0.06, graphite),
    ...[0.14, 0.34, 0.54, 0.74].flatMap(y => [
      box(0, 0, y, 0.88, 0.81, 0.045, "#3b7b68"), box(0.04, -0.06, y + 0.045, 0.38, 0.29, 0.06, graphite),
      box(-0.22, 0.35, y + 0.04, 0.23, 0.25, 0.05, steel),
    ]),
    box(0, 0, 0.93, 1, 0.94, 0.05, panel), light(0.32, 0.78),
  ]),
  item("rack_switch", ["Switch de rack de 24 puertos", "24-port rack switch", "Rack-Switch mit 24 Ports"], [0.48, 0.25, 0.045], [
    box(0, -0.01, 0.1, 0.92, 0.94, 0.8, graphite),
    box(0, 0.47, 0.14, 1, 0.045, 0.72, steel),
    ...[-0.33, 0.12].flatMap(start => strip(12, start, start + 0.23, x => box(x, 0.493, 0.31, 0.016, 0.014, 0.29, socket))),
    ...strip(5, -0.31, 0.32, x => box(x, -0.31, 0.9, 0.035, 0.2, 0.014, panel)),
    { ...box(0.411, 0.49, 0.67, 0.036, 0.02, 0.09, mint), bind: { slot: "activity", kind: "blink" } },
  ]),
  item("mini_rack", ["Minirrack de 10 pulgadas con puerta", "10-inch mini rack with door", "10-Zoll-Minirack mit Tür"], [0.32, 0.30, 0.42], [
    box(0, 0, 0, 1, 1, 0.065, graphite), box(0, 0, 0.94, 1, 1, 0.06, panel),
    box(0, -0.45, 0.06, 0.88, 0.09, 0.88, socket),
    ...[-0.45, 0.45].flatMap(x => [-0.40, 0.39].map(z => box(x, z, 0.06, 0.09, 0.10, 0.88, steel))),
    ...[0.21, 0.41, 0.61].flatMap(y => [
      box(0, -0.07, y, 0.78, 0.63, 0.10, graphite), box(0, 0.25, y + 0.025, 0.63, 0.024, 0.05, panel),
    ]),
    { ...box(0.28, 0.27, 0.65, 0.05, 0.025, 0.027, mint), bind: { slot: "activity", kind: "blink" } },
    ...[
      box(-0.39, 0.475, 0.08, 0.045, 0.04, 0.84, steel), box(0.39, 0.475, 0.08, 0.045, 0.04, 0.84, steel),
      box(0, 0.475, 0.08, 0.8, 0.04, 0.05, steel), box(0, 0.475, 0.87, 0.8, 0.04, 0.05, steel),
      box(0.31, 0.487, 0.43, 0.075, 0.025, 0.16, amber),
    ].map(p => ({ ...p, bind: rackDoor })),
  ], { slots: [activity, door] }),
  item("server_tower", ["Torre de servidor ventilada", "Ventilated server tower", "Belüfteter Server-Tower"], [0.22, 0.50, 0.48], [
    box(0, -0.03, 0.04, 0.96, 0.93, 0.96, graphite),
    box(0, 0.445, 0.08, 0.92, 0.08, 0.86, panel),
    ...fan(0.14), ...fan(0.48),
    box(-0.15, 0.49, 0.85, 0.26, 0.018, 0.04, socket), light(0.31, 0.85),
    ...strip(5, -0.30, 0.28, x => box(x, -0.13, 0.994, 0.04, 0.48, 0.006, steel)),
  ], { mount: "floor" }),
  item("ups", ["SAI de torre", "Tower UPS", "USV-Tower"], [0.15, 0.40, 0.24], [
    box(0, -0.04, 0.03, 0.91, 0.90, 0.92, graphite),
    { ...box(0, 0.43, 0.1, 0.94, 0.12, 0.85, panel), shape: "loft", tw: 0.86 },
    box(0, 0.486, 0.54, 0.62, 0.02, 0.28, socket),
    box(-0.18, 0.487, 0.572, 0.13, 0.014, 0.22, "#1c393b"),
    { ...box(-0.18, 0.492, 0.572, 0.13, 0.014, 0.22, mint), bind: { slot: "battery", kind: "level" } },
    ...strip(5, 0.23, 0.44, y => box(0, 0.487, y, 0.53, 0.02, 0.018, socket)),
    light(0.23, 0.69),
  ], { mount: "floor", slots: [activity, battery] }),
  item("radio_adapter", ["Adaptador de radio con cable USB", "Radio adapter with USB lead", "Funkadapter mit USB-Kabel"], [0.06, 0.04, 0.12], [
    { ...box(0, 0.07, 0.12, 0.68, 0.48, 0.48, graphite), shape: "loft", tw: 0.58, td: 0.39 },
    box(0, 0.08, 0.59, 0.36, 0.25, 0.11, steel),
    disk(-0.19, 0.03, 0.67, 0.14, 0.14, 0.33, socket),
    box(-0.3, -0.02, 0.02, 0.64, 0.13, 0.045, socket),
    box(0.05, -0.02, 0.032, 0.13, 0.13, 0.11, socket),
    box(-0.39, -0.02, 0.018, 0.20, 0.32, 0.054, steel),
    light(0.17, 0.40, "activity", 0.29),
  ]),
  item("printer_shelf", ["Estante para tres impresoras 3D", "Three-printer shelf", "Regal für drei 3D-Drucker"], [0.60, 0.50, 1.60], [
    ...[-0.46, 0.46].flatMap(x => [-0.44, 0.44].map(z => box(x, z, 0, 0.06, 0.075, 1, steel))),
    ...[0.09, 0.36, 0.63, 0.92].map(y => box(0, 0, y, 1, 1, 0.028, "wood")),
    ...[0.665, 0.395, 0.125].flatMap((base, i) => printerBay(base, bays[i])),
  ], { mount: "floor", group: "office", slots: printerSlots }),
  item("filament_dryer", ["Secador de filamento", "Filament dryer", "Filamenttrockner"], [0.32, 0.24, 0.22], [
    box(0, 0, 0, 1, 0.94, 0.16, graphite),
    ...[-0.42, 0.42].map(x => box(x, 0, 0.15, 0.14, 0.94, 0.69, steel)),
    box(0, -0.42, 0.15, 0.87, 0.09, 0.69, panel),
    { ...box(0, 0, 0.84, 0.99, 0.93, 0.16, panel), shape: "loft", tw: 0.73, td: 0.72 },
    disk(0, 0.20, 0.19, 0.53, 0.31, 0.62, amber, "z"),
    disk(0, 0.385, 0.35, 0.19, 0.075, 0.23, graphite, "z"),
    box(0.24, 0.479, 0.043, 0.37, 0.027, 0.095, socket), light(0.29, 0.06),
  ], { group: "office" }),
  item("engraver", ["Grabadora láser cerrada", "Enclosed laser engraver", "Geschlossener Lasergravierer"], [0.70, 0.60, 0.42], [
    box(0, 0, 0.02, 1, 1, 0.23, graphite), box(0, -0.44, 0.23, 0.96, 0.10, 0.50, steel),
    ...[-0.44, 0.44].map(x => box(x, 0, 0.23, 0.11, 0.9, 0.50, steel)),
    box(0, -0.12, 0.43, 0.80, 0.09, 0.045, panel), box(0.15, -0.1, 0.34, 0.14, 0.15, 0.13, socket),
    { ...box(0, 0, 0.72, 0.97, 0.96, 0.25, panel), shape: "loft", tw: 0.84, td: 0.81 },
    box(0, 0.469, 0.30, 0.75, 0.025, 0.36, "#8c583d"),
    box(-0.22, 0.48, 0.15, 0.26, 0.024, 0.065, socket), light(0.33, 0.135),
  ], { group: "office" }),
  item("soldering", ["Estación de soldadura con extractor", "Soldering station with extractor", "Lötstation mit Absaugung"], [0.40, 0.22, 0.24], [
    box(-0.21, -0.06, 0, 0.49, 0.82, 0.38, graphite),
    box(-0.26, 0.359, 0.14, 0.25, 0.026, 0.13, socket), light(-0.27, 0.155, "activity", 0.382),
    disk(-0.065, 0.37, 0.126, 0.11, 0.04, 0.155, amber, "z"),
    box(0.24, -0.04, 0.02, 0.4, 0.83, 0.075, steel),
    box(0.25, -0.30, 0.08, 0.08, 0.105, 0.73, steel),
    { ...box(0.22, -0.06, 0.68, 0.49, 0.60, 0.31, graphite), shape: "loft", tw: 0.34, td: 0.34 },
    ...strip(4, 0.734, 0.905, y => box(0.22, 0.236, y, 0.29, 0.023, 0.016, steel)),
    { ...box(0.29, 0.19, 0.092, 0.34, 0.11, 0.063, amber), rot: -22 },
  ], { group: "office" }),
  item("bench_led", ["Banco de trabajo con panel y LED", "Pegboard workbench with LED", "Werkbank mit Lochwand und LED"], [1.60, 0.70, 2.00], [
    ...[-0.44, 0.44].flatMap(x => [-0.38, 0.38].map(z => box(x, z, 0, 0.046, 0.09, 0.47, steel))),
    box(0, 0, 0.43, 1, 1, 0.045, "wood"),
    box(0.31, 0.03, 0.22, 0.30, 0.78, 0.21, graphite),
    ...[0.26, 0.35].map(y => box(0.31, 0.426, y, 0.14, 0.05, 0.018, steel)),
    box(0, -0.465, 0.48, 0.94, 0.045, 0.42, panel),
    ...[0.57, 0.66, 0.75, 0.84].flatMap(y => strip(9, -0.40, 0.40, x => box(x, -0.438, y, 0.018, 0.012, 0.014, socket))),
    box(0, -0.34, 0.94, 0.95, 0.27, 0.04, graphite),
    { ...box(0, -0.24, 0.924, 0.74, 0.075, 0.018, "#f2dfaf"), bind: { slot: "bench_light", kind: "glow" } },
  ], { group: "office", mount: "floor", slots: [benchLight] }),
  item("charger", ["Estación de carga para herramientas", "Tool battery charging station", "Ladestation für Werkzeugakkus"], [0.50, 0.15, 0.30], [
    box(0, -0.4, 0.06, 1, 0.16, 0.83, panel),
    box(0, 0.02, 0.03, 0.98, 0.86, 0.14, graphite),
    ...[-0.31, 0, 0.31].flatMap(x => [
      { ...box(x, 0.05, 0.17, 0.25, 0.67, 0.36, graphite), shape: "loft" as const, tw: 0.21, td: 0.5 },
      box(x, 0.350, 0.26, 0.16, 0.045, 0.052, amber),
    ]),
    box(0, 0.42, 0.11, 0.55, 0.06, 0.05, socket), light(0.31, 0.08, "activity", 0.47),
  ], { mount: "wall", group: "office" }),
];
