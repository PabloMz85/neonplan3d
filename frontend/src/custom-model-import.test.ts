import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { customModelFormat, parseCustomMesh, parseCustomModel } from "./custom-model-import.ts";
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

const points = [[0, 0, 0], [1, 0, 0], [0, 2, 0], [0, 0, 3]];
const faces = [[0, 2, 1], [0, 1, 3], [0, 3, 2], [1, 2, 3]];
const encode = (source: string) => new TextEncoder().encode(source);
const obj = points.map((p) => `v\t${p.join(" ")}`).join("\n") + "\n" +
  faces.map((f) => `f ${f.map((i) => i - points.length).join(" ")} # relative indices`).join("\n");

function glb(fan = false): Uint8Array {
  const positions = points.flat();
  const indices = fan ? [0, 1, 2, 3] : faces.flat();
  const bin = Buffer.alloc(positions.length * 4 + indices.length * 2);
  positions.forEach((value, i) => bin.writeFloatLE(value, i * 4));
  indices.forEach((value, i) => bin.writeUInt16LE(value, positions.length * 4 + i * 2));
  const doc = JSON.stringify({
    asset: { version: "2.0" },
    buffers: [{ byteLength: bin.length }],
    bufferViews: [
      { buffer: 0, byteLength: positions.length * 4 },
      { buffer: 0, byteOffset: positions.length * 4, byteLength: indices.length * 2 },
    ],
    accessors: [
      { bufferView: 0, componentType: 5126, count: points.length, type: "VEC3" },
      { bufferView: 1, componentType: 5123, count: indices.length, type: "SCALAR" },
    ],
    meshes: [{ primitives: [{ attributes: { POSITION: 0 }, indices: 1, mode: fan ? 6 : 4 }] }],
    nodes: [{ children: [1], translation: [12, -8, 2] }, { mesh: 0, scale: [-1, 1, 1] }],
    scenes: [{ nodes: [0] }],
  });
  const json = Buffer.from(doc.padEnd(Math.ceil(doc.length / 4) * 4));
  const result = Buffer.alloc(28 + json.length + bin.length);
  result.writeUInt32LE(0x46546c67, 0);
  result.writeUInt32LE(2, 4);
  result.writeUInt32LE(result.length, 8);
  result.writeUInt32LE(json.length, 12);
  result.writeUInt32LE(0x4e4f534a, 16);
  json.copy(result, 20);
  result.writeUInt32LE(bin.length, 20 + json.length);
  result.writeUInt32LE(0x004e4942, 24 + json.length);
  bin.copy(result, 28 + json.length);
  return result;
}

function stl(binary: boolean): Uint8Array {
  const triangles = faces.map((face) => face.map((index) => {
    const [x, y, z] = points[index];
    return [x * 1000, -z * 1000, y * 1000];
  }));
  if (!binary) return encode(`solid model\n${triangles.map((p) => `facet normal 0 0 0\nouter loop\n${p.map((v) => "vertex " + v.join(" ")).join("\n")}\nendloop\nendfacet`).join("\n")}\nendsolid model`);
  const bytes = Buffer.alloc(84 + triangles.length * 50);
  bytes.writeUInt32LE(triangles.length, 80);
  triangles.forEach((p, i) => p.flat().forEach((value, j) => bytes.writeFloatLE(value, 96 + i * 50 + j * 4)));
  return bytes;
}

test("GLB, OBJ, and both forms of STL become correctly sized plan meshes", () => {
  assert.equal(customModelFormat("Object.GLB"), "glb");
  assert.equal(customModelFormat("Object.gltf"), null);
  for (const [format, bytes] of [["glb", glb()], ["obj", encode(obj)], ["stl", stl(false)], ["stl", stl(true)]] as const) {
    const { group, ...model } = parseCustomMesh(`Fixture.${format}`, format, bytes);
    assert.equal(group, "mine");
    assert.deepEqual(model.name, { en: "Fixture" });
    assert.deepEqual(model.size, [1, 3, 2]);
    assert.equal(model.parts[0]?.mesh?.i.length, 32);
    assert.equal(model.parts[0]?.mesh?.v.length, 32);
    assert.deepEqual(parseCustomModel(JSON.stringify(model)).parts, model.parts);
  }
  assert.equal(parseCustomMesh("Fan.glb", "glb", glb(true)).parts[0]?.mesh?.i.length, 16);
});

test("mesh placement scales oversized objects uniformly and rejects empty or over-budget geometry", () => {
  const huge = "v 0 0 0\nv 20 0 0\nv 0 10 5\nf 1 2 3";
  assert.deepEqual(parseCustomMesh("Huge.obj", "obj", encode(huge)).size, [10, 2.5, 5]);
  assert.throws(() => parseCustomMesh("Empty.obj", "obj", encode("v 1 2 3")), /mesh_geometry/);
  assert.throws(() => parseCustomMesh("Too many.obj", "obj", encode(obj + "\n" + "f 1 2 3\n".repeat(12_000))), /mesh_triangle_limit/);
  assert.throws(() => parseCustomMesh("Not GLB.glb", "glb", encode(obj)), /mesh_geometry/);
});
