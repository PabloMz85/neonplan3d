import { test } from "node:test";
import assert from "node:assert/strict";
import { addPrinter, printerModel, PRINTER_ITEM_ID, PRINTER_TYPE } from "./printer.mjs";

const base = () => ({ version: 1, settings: { grid: .05 }, floors: [{ id: "ground", furniture: [] }] });
const opts = { floorId: "ground", x: 2, z: 3 };

test("model parts fit the documented schema bounds and slots", () => {
  const model = printerModel();
  assert.equal(model.id, PRINTER_ITEM_ID);
  assert.ok(model.parts.length <= 400);
  for (const p of model.parts) {
    assert.ok(["box", "cyl"].includes(p.shape));
    assert.ok(Math.abs(p.x) <= .5 && Math.abs(p.z) <= .5);
    assert.ok(p.y >= 0 && p.y + p.h <= 1.000001);
    for (const span of [p.w, p.d, p.h]) assert.ok(span >= .001 && span <= 1);
    if (p.bind) assert.ok(model.slots.some(s => s.id === p.bind.slot));
  }
});

test("the printing indicator sits on top of its control housing", () => {
  const { parts } = printerModel();
  const indicatorIndex = parts.findIndex(part => part.bind?.slot === "printing");
  const indicator = parts[indicatorIndex];
  const housing = parts[indicatorIndex - 1];
  assert.ok(indicator.y >= housing.y + housing.h - Number.EPSILON);
  assert.ok(Math.abs(indicator.x - housing.x) + indicator.w / 2 <= housing.w / 2);
  assert.ok(Math.abs(indicator.z - housing.z) + indicator.d / 2 <= housing.d / 2);
});

test("inserts a plan-local model and furniture without changing input", () => {
  const original = base(), next = addPrinter(original, opts);
  assert.deepEqual(original, base());
  assert.deepEqual(next.settings.items[PRINTER_ITEM_ID], printerModel());
  assert.equal(next.floors[0].furniture[0].type, PRINTER_TYPE);
  assert.deepEqual([next.floors[0].furniture[0].x, next.floors[0].furniture[0].z], [2,3]);
});
test("links status and progress separately", () => {
  const next = addPrinter(base(), { ...opts, printing: "binary_sensor.printing", progress: "sensor.progress" });
  assert.deepEqual(next.floors[0].furniture[0].binds, { printing: "binary_sensor.printing", progress: "sensor.progress" });
});
test("second placement reuses definition and preserves unrelated data", () => {
  const first = addPrinter(base(), opts);
  const next = addPrinter(first, { ...opts, id: "second" });
  assert.equal(next.floors[0].furniture.length, 2);
  assert.equal(Object.keys(next.settings.items).length, 1);
  assert.equal(next.settings.grid, .05);
});
test("rejects invalid coordinates, floor, and entity domain", () => {
  for (const bad of [{ x: NaN }, { z: Infinity }, { x: 1001 }, { floorId: "missing" }, { printing: "switch.print" }, { progress: "not-an-entity" }]) {
    assert.throws(() => addPrinter(base(), { ...opts, ...bad }));
  }
});
test("rejects existing placement and incompatible model IDs", () => {
  assert.throws(() => addPrinter(addPrinter(base(), opts), opts), /Placement ID/);
  const input = base(); input.settings.items = { [PRINTER_ITEM_ID]: { id: PRINTER_ITEM_ID } };
  assert.throws(() => addPrinter(input, opts), /Model ID/);
});
test("respects plan limits", () => {
  const input = base(); input.settings.items = Object.fromEntries(Array.from({ length: 80 }, (_, i) => ["other" + i, {}]));
  assert.throws(() => addPrinter(input, opts), /Plan item limit/);
});

test("demo uses the real upstream preview floor and independent mock states", async () => {
  const { DEMO_BUILDING } = await import("../preview/demo-data.js");
  const { addDemoPrinter, demoStates } = await import("./demo.mjs");
  const snapshot = structuredClone(DEMO_BUILDING);
  const next = addDemoPrinter(DEMO_BUILDING);
  const placed = next.floors.find(f => f.id === "og").furniture.at(-1);
  assert.equal(placed.type, PRINTER_TYPE);
  assert.equal(demoStates[placed.binds.progress].state, "65");
  assert.equal(demoStates[placed.binds.printing].state, "on");
  assert.deepEqual(DEMO_BUILDING, snapshot);
});
