# Custom Extensions — first proof of concept

Base: NeonPlan 3D 4.3.1, commit 65fbc215. Independent original printer geometry, saved as a plan-local item (`settings.items` and `pack:plan:pablomz.printer`).
No shop features, signatures, approval rules or production bundles are changed.

## Preview
From the repository root, serve the repo using `python3 -m http.server 8080`.
Open `http://localhost:8080/preview/index.html?custom-printer&nopro&lang=en`.
The original preview is unchanged without the query flag. Look in the upstairs office, on the desk. Mock printing state and 65% progress are not actual OctoPrint telemetry.

## Tests
Run `node --test custom-extensions/printer.test.mjs` from the repository root.
The model uses normalized box and cylinder shapes and two standard live-part bindings.
The exported pure function `addPrinter(building, options)` returns a new building without mutating its input and does not overwrite unrelated items.

## Limitations
Proof of concept only: not a library import UI or a deployed Home Assistant extension yet.
No real HA entity connection tested; temperature indicators and actual integration remain to be implemented.
