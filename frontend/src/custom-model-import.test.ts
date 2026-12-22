import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { parseCustomModel } from "./custom-model-import.ts";
import { customLibraryItem, customLibraryPack } from "./custom-library.ts";

const example = () => JSON.parse(readFileSync(new URL("../../custom-extensions/examples/status-beacon.json", import.meta.url), "utf8"));

test("imported models appear in their own plan catalog and retain their entity slots", () => {
  const definition = parseCustomModel(JSON.stringify(example()));
  const model = { ...definition, id: "pablomz.import.example" };
  const items = { [model.id]: model };
  assert.equal(model.group, "mine");
  assert.equal(model.parts[2]?.bind?.slot, "status");
  assert.equal(customLibraryItem("pack:plan:pablomz.import.example", items), model);
  assert.ok(customLibraryPack(items, "My furniture").items.includes(model));
  assert.equal(customLibraryItem("pack:plan:pablomz.import.example", {}), undefined);
  assert.ok(customLibraryPack({}, "My furniture").items.some(({ id }) => id === "pablomz.printer"));
});

test("rejects foreign formats, excessive geometry, invalid dimensions and missing slots", () => {
  assert.throws(() => parseCustomModel("{"), /^Error: JSON$/);
  assert.throws(() => parseCustomModel(JSON.stringify({ items: [example()] })), /model.items/);
  assert.throws(() => parseCustomModel(JSON.stringify({ ...example(), parts: Array(401).fill(example().parts[0]) })), /parts/);
  assert.throws(() => parseCustomModel(JSON.stringify({ ...example(), size: [1, 0, 1] })), /size\[1\]/);
  assert.throws(() => parseCustomModel(JSON.stringify({ ...example(), slots: [] })), /parts.bind.slot/);
});

test("decodes a local mesh and rejects indices that point past the vertex buffer", () => {
  const encode = (numbers: number[]) => {
    const bytes = Buffer.alloc(numbers.length * 2);
    numbers.forEach((value, index) => bytes.writeUInt16LE(value, index * 2));
    return bytes.toString("base64");
  };
  const model = example();
  model.parts = [{ ...model.parts[0], shape: "mesh", mesh: { v: encode([0, 0, 0, 65535, 0, 0, 0, 65535, 65535]), i: encode([0, 1, 2]) } }];
  assert.deepEqual(parseCustomModel(JSON.stringify(model)).parts[0]?.mesh, model.parts[0].mesh);
  model.parts[0].mesh.i = encode([0, 1, 3]);
  assert.throws(() => parseCustomModel(JSON.stringify(model)), /mesh.i/);
});
