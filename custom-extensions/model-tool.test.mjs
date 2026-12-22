import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmdirSync, unlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { parseCustomModelFile } from "../frontend/src/custom-model-import.ts";

const tool = fileURLToPath(new URL("./model-tool.mjs", import.meta.url));
const run = (...args) => spawnSync(process.execPath, [tool, ...args], { encoding: "utf8", timeout: 5000 });
const example = fileURLToPath(new URL("./examples/status-beacon.json", import.meta.url));

test("the model tool emits an editor-ready named template", () => {
  const result = run("init", "Room beacon");
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stderr, "");
  const model = parseCustomModelFile("new-model.json", Buffer.from(result.stdout));
  assert.deepEqual(model.name, { en: "Room beacon" });
  assert.equal(model.parts[0].shape, "box");
  assert.equal(Object.hasOwn(JSON.parse(result.stdout), "group"), false);
});

test("the model tool validates entity slots and reports failures with no JSON on stdout", () => {
  const valid = run("check", example);
  assert.equal(valid.status, 0, valid.stderr);
  assert.match(valid.stdout, /3 parts, 0 mesh triangles, 1 entity slots/);
  const invalid = run("convert", fileURLToPath(new URL("../frontend/package.json", import.meta.url)));
  assert.equal(invalid.status, 1);
  assert.match(invalid.stderr, /Model file error/);
  assert.equal(invalid.stdout, "");
  assert.equal(run("check").status, 2);
});

test("OBJ conversion produces importable JSON and leaves the input alone", (t) => {
  const directory = mkdtempSync(join(tmpdir(), "neonplan-model-tool-"));
  const path = join(directory, "Fixture.obj");
  const source = "v 0 0 0\nv 1 0 0\nv 0 0.5 0.25\nf 1 2 3\n";
  writeFileSync(path, source);
  t.after(() => {
    unlinkSync(path);
    rmdirSync(directory);
  });
  const result = run("convert", path);
  assert.equal(result.status, 0, result.stderr);
  const model = parseCustomModelFile("fixture.json", Buffer.from(result.stdout));
  assert.deepEqual(model.name, { en: "Fixture" });
  assert.deepEqual(model.size, [1, 0.25, 0.5]);
  assert.equal(model.parts[0].mesh.i.length, 8);
  assert.equal(readFileSync(path, "utf8"), source);
});
