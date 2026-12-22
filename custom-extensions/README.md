# Custom Extensions

Base: NeonPlan 3D 4.3.1, commit 65fbc215. The independent printer geometry is saved as a plan-local item (`settings.items` and `pack:plan:pablomz.printer`).

## Add a printer from the editor

1. As an admin, open the editor, choose a floor and go to **Furniture**.
2. Search for **Open-frame 3D printer**, select it, then move it to the desired spot.
3. In the selected item's live parts, choose the printing status entity and a progress sensor that reports percent.
4. Save the plan. Each printer keeps its own entity links and all copies in the plan share one model definition.

Click or tap the printer in 3D to inspect its current linked values, location, dimensions and placement. **Details** expands its stored configuration. The dialog applies to other plan-local extensions under the `pablomz.` model namespace and shows the slots defined by each model.

## Import a model

1. As an admin, open **Editor → Furniture → Import custom model (JSON)**.
2. Select a model file, for example [Status beacon](examples/status-beacon.json).
3. Find the imported model under **My furniture**, place it and link any available slots. Click it in 3D to inspect the live values.

The file is one model with a localized `name`, `size` in metres (`[width, depth, height]`) and normalized `parts`. Supported shapes are `box`, `cyl`, `loft`, `poly` and `mesh`. Mesh parts use the NeonPlan format: two base64 arrays of little-endian 16-bit integers (`v` for XYZ triples and `i` for triangle index triples). The editor assigns a fresh ID for each import and saves the definition in the active plan, so other plans have separate catalogs. The limit is 512 KB per file, 400 parts and 12,000 triangles per model, and 80 plan-local models per plan.

## Preview
From the repository root, serve the repo using `python3 -m http.server 8080`.
Open `http://localhost:8080/preview/index.html?custom-printer&nopro&lang=en`.
The query flag places a pre-linked printer on the desk in the upstairs office and provides mock sensors. Without the flag, you can still add a printer manually from the editor.
Add `&printer-progress=35` to try 35% instead of the default 65%, or `&printer-progress=none` to open the demo without linking the progress sensor. The printed piece is empty at 0% or with no progress sensor connected and reaches its full height at 100%.

## Tests
Run `node --test custom-extensions/printer.test.mjs` from the repository root.
The model uses normalized box and cylinder shapes and two standard live-part bindings.
The exported pure function `addPrinter(building, options)` returns a new building without mutating its input and does not overwrite unrelated items.

## Limitations
Model import accepts a single NeonPlan JSON definition. Direct GLB, OBJ and STL import and validation with a live OctoPrint installation are pending.
