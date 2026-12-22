import { readFileSync, statSync } from "node:fs";
import { basename } from "node:path";
import { customModelFileLimit, customModelFormat, MAX_MODEL_FILE_BYTES, parseCustomModelFile } from "../frontend/src/custom-model-import.ts";

const help = `Usage (from frontend/):
  npm run --silent model -- init ["Model name"]
  npm run --silent model -- check <file>
  npm run --silent model -- convert <file>

init prints a model template as JSON. check validates JSON, GLB, OBJ or STL.
convert prints one importable JSON model. Both JSON commands write to stdout.`;

function readModel(path) {
  const name = basename(path);
  const format = customModelFormat(name);
  if (!format) throw new Error("Choose a JSON, GLB, OBJ or STL file.");
  const stat = statSync(path);
  if (!stat.isFile()) throw new Error("Expected a regular model file.");
  const limit = customModelFileLimit(format);
  if (stat.size > limit) throw new Error(`The file exceeds the ${limit / 1024} KiB limit for ${format.toUpperCase()}.`);
  return parseCustomModelFile(name, readFileSync(path));
}

function portableJson(model) {
  const { group: _catalogGroup, ...portable } = model;
  const pretty = JSON.stringify(portable, null, 2) + "\n";
  const output = Buffer.byteLength(pretty) <= MAX_MODEL_FILE_BYTES ? pretty : JSON.stringify(portable) + "\n";
  // Keep the emitted file within the same schema and size limits as an editor upload.
  parseCustomModelFile("model.json", Buffer.from(output));
  return output;
}

function run([command, value, ...rest]) {
  if (!command || command === "--help" || command === "-h") {
    console.log(help);
    return;
  }
  if (rest.length || !["init", "check", "convert"].includes(command) || (command !== "init" && !value)) {
    console.error(help);
    process.exitCode = 2;
    return;
  }
  if (command === "init") {
    const bytes = readFileSync(new URL("./examples/model-template.json", import.meta.url));
    const model = parseCustomModelFile("model-template.json", bytes);
    if (value !== undefined) model.name = { en: value.trim() };
    process.stdout.write(portableJson(model));
    return;
  }
  const model = readModel(value);
  if (command === "convert") {
    process.stdout.write(portableJson(model));
    return;
  }
  const name = model.name.en ?? Object.values(model.name)[0];
  const triangles = model.parts.reduce((sum, part) => sum + (part.mesh?.i.length ?? 0) / 8, 0);
  console.log(`Valid model ${JSON.stringify(name)}: ${model.parts.length} parts, ${triangles} mesh triangles, ${model.slots?.length ?? 0} entity slots.`);
}

try {
  run(process.argv.slice(2));
} catch (error) {
  console.error(`Model file error: ${JSON.stringify(error instanceof Error ? error.message : String(error))}`);
  process.exitCode = 1;
}
