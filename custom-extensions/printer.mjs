// Original low-poly printer model for NeonPlan 3D 4.3.1.
// Uses plan-local items, not the commercial pack registry.
export const PRINTER_TYPE = "pack:plan:pablomz.printer";
export const PRINTER_ITEM_ID = "pablomz.printer";

const box = (x, z, w, d, y, h, color, extra = {}) =>
  ({ shape: "box", x, z, w, d, y, h, color, ...extra });

export function printerModel() {
  return {
    id: PRINTER_ITEM_ID,
    name: { en: "Open-frame 3D printer", es: "Impresora 3D abierta", de: "Offener 3D-Drucker" },
    size: [0.48, 0.48, 0.58],
    group: "tech",
    mount: "surface",
    tags: ["printer", "octoprint", "3d"],
    parts: [
      box(0, 0, .94, .94, 0, .12, "dark", { edges: true }),
      box(-.42, 0, .08, .08, .12, .82, "metal", { edges: true }),
      box(.42, 0, .08, .08, .12, .82, "metal", { edges: true }),
      box(0, 0, .92, .08, .92, .08, "metal", { edges: true }),
      box(0, 0, .83, .06, .52, .065, "metal"),
      box(0, 0, .73, .77, .15, .035, "dark", { top: "#555866", edges: true }),
      box(0, .035, .15, .16, .43, .14, "#30313b"),
      box(0, .035, .045, .045, .40, .035, "#d7ab53"),
      box(.25, .37, .22, .16, .08, .14, "dark"),
      box(.25, .405, .15, .055, .185, .015, "#38bdf8", { bind: { slot: "printing", kind: "glow" } }),
      box(-.18, -.03, .15, .15, .185, .22, "#f59e0b", { bind: { slot: "progress", kind: "level" } }),
      { ...box(.20, -.10, .23, .23, .75, .10, "#667180"), shape: "cyl", axis: "x" },
    ],
    slots: [
      { id: "printing", name: { en: "Printing status", es: "Estado de impresión", de: "Druckstatus" }, domains: ["binary_sensor", "sensor"] },
      { id: "progress", name: { en: "Print progress", es: "Progreso", de: "Druckfortschritt" }, domains: ["sensor", "number", "input_number"] }
    ]
  };
}

const object = value => value !== null && typeof value === "object" && !Array.isArray(value);
const within = (value, min, max) => typeof value === "number" && Number.isFinite(value) && value >= min && value <= max;
const entity = (value, domains) => typeof value === "string" && /^[a-z_]+\.[a-z0-9_]+$/.test(value) && domains.includes(value.split(".")[0]);

// Pure transformation: the caller's object is never mutated. Refuses ambiguous
// IDs and never overwrites an existing model or a placed piece of furniture.
export function addPrinter(building, { floorId, id = "pablomz_printer_1", x, z, rotation = 0, printing, progress } = {}) {
  if (!object(building) || building.version !== 1 || !Array.isArray(building.floors) || !object(building.settings)) throw new Error("Expected NeonPlan building version 1");
  if (typeof floorId !== "string" || !floorId) throw new Error("A floor ID is required");
  if (typeof id !== "string" || !/^[a-zA-Z0-9_.-]{1,64}$/.test(id)) throw new Error("Invalid placement ID");
  if (!within(x, -1000, 1000) || !within(z, -1000, 1000) || !within(rotation, -360, 360)) throw new Error("Invalid coordinates or rotation");
  const matches = building.floors.filter(f => f?.id === floorId);
  if (matches.length !== 1 || !Array.isArray(matches[0].furniture)) throw new Error("Floor is missing or ambiguous");
  if (matches[0].furniture.length >= 1000) throw new Error("Floor furniture limit reached");
  if (building.floors.some(f => f.furniture?.some(p => p.id === id))) throw new Error("Placement ID already exists");
  if (building.settings.items != null && !object(building.settings.items)) throw new Error("Invalid plan item registry");
  const items = building.settings.items ?? {};
  const definition = printerModel();
  const previous = items[PRINTER_ITEM_ID];
  if (previous && JSON.stringify(previous) !== JSON.stringify(definition)) throw new Error("Model ID already exists with another definition");
  if (!previous && Object.keys(items).length >= 80) throw new Error("Plan item limit reached");
  const binds = {};
  if (printing !== undefined) {
    if (!entity(printing, ["binary_sensor", "sensor"])) throw new Error("Invalid printing entity");
    binds.printing = printing;
  }
  if (progress !== undefined) {
    if (!entity(progress, ["sensor", "number", "input_number"])) throw new Error("Invalid progress entity");
    binds.progress = progress;
  }
  const next = structuredClone(building);
  next.settings.items ??= {};
  next.settings.items[PRINTER_ITEM_ID] = definition;
  const [w, d, h] = definition.size;
  next.floors.find(f => f.id === floorId).furniture.push({
    id, type: PRINTER_TYPE, x, z, rotation, w, d, h, variant: null,
    name: "3D printer", ...(Object.keys(binds).length ? { binds } : {})
  });
  return next;
}
