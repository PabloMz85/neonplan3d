# Custom Extensions

Base: NeonPlan 3D 4.3.1, commit 65fbc215. The independent printer geometry is saved as a plan-local item (`settings.items` and `pack:plan:pablomz.printer`).

## Add a printer from the editor

1. As an admin, open the editor, choose a floor and go to **Furniture**.
2. Search for **Open-frame 3D printer**, select it, then move it to the desired spot.
3. In the selected item's live parts, choose the printing status entity and a progress sensor that reports percent.
4. Save the plan. Each printer keeps its own entity links and all copies in the plan share one model definition.

Click or tap the printer in 3D to inspect its current linked values, location, dimensions and placement. **Details** expands its stored configuration. The dialog applies to other plan-local extensions under the `pablomz.` model namespace and shows the slots defined by each model.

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
The catalog contains the bundled printer. Importing user-supplied models and validation with a live OctoPrint installation are pending.
