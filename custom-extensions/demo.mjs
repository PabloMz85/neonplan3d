import { addPrinter } from "./printer.mjs";

export const demoEntities = {
  "binary_sensor.pablomz_printer_printing": {
    entity_id: "binary_sensor.pablomz_printer_printing", area_id: "arbeitszimmer", name: "3D printer printing"
  },
  "sensor.pablomz_printer_progress": {
    entity_id: "sensor.pablomz_printer_progress", area_id: "arbeitszimmer", name: "3D printer progress"
  },
};
export const demoStates = {
  "binary_sensor.pablomz_printer_printing": {
    entity_id: "binary_sensor.pablomz_printer_printing", state: "on", attributes: { friendly_name: "3D printer printing" }
  },
  "sensor.pablomz_printer_progress": {
    entity_id: "sensor.pablomz_printer_progress", state: "65", attributes: { friendly_name: "3D printer progress", unit_of_measurement: "%" }
  },
};

export function printerDemoStates(progress) {
  const value = Number(progress);
  if (!progress?.trim() || !Number.isFinite(value) || value < 0 || value > 100) return demoStates;
  const id = "sensor.pablomz_printer_progress";
  return { ...demoStates, [id]: { ...demoStates[id], state: String(value) } };
}

export function addDemoPrinter(building, { linkProgress = true } = {}) {
  return addPrinter(building, {
    floorId: "og", x: 13.0, z: 8.6, rotation: 180,
    printing: "binary_sensor.pablomz_printer_printing",
    progress: linkProgress ? "sensor.pablomz_printer_progress" : undefined,
  });
}
