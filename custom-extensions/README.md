# Custom Extensions

Base: NeonPlan 3D 4.3.1, commit 65fbc215. The independent printer geometry is saved as a plan-local item (`settings.items` and `pack:plan:pablomz.printer`).

## Add a printer from the editor

1. As an admin, open the editor, choose a floor and go to **Furniture**.
2. Search for **Open-frame 3D printer**, select it, then move it to the desired spot.
3. In the selected item's live parts, choose the printing status entity and a progress sensor that reports percent.
4. Save the plan. Each printer keeps its own entity links and all copies in the plan share one model definition.

Click or tap the printer in 3D to inspect its current linked values, location, dimensions and placement. **Details** expands its stored configuration. The dialog applies to other plan-local extensions under the `pablomz.` model namespace and shows the slots defined by each model.

## Import a model

1. As an admin, open **Editor → Furniture → Import custom model**.
2. Select a GLB, OBJ, STL or JSON file, for example [Status beacon](examples/status-beacon.json).
3. Find the imported model under **My furniture**, place it and link any available slots. Click it in 3D to inspect the live values.

GLB, OBJ and STL are imported as static geometry in a single neutral color. Materials, textures and animations are outside the plan-local mesh format. GLB needs embedded, uncompressed geometry. GLB and OBJ start with Y up in metres; STL starts with Z up in millimetres. The importer fits the largest dimension inside the plan's 0.01–10 m range and keeps the proportions. Placement dimensions can be adjusted in the editor. Each file can be up to 16 MB and contain up to 12,000 triangles.

A JSON file is one model with a localized `name`, `size` in metres (`[width, depth, height]`) and normalized `parts`. Supported shapes are `box`, `cyl`, `loft`, `poly` and `mesh`. Mesh parts use two base64 arrays of little-endian 16-bit integers (`v` for XYZ triples and `i` for triangle index triples). JSON files can be up to 512 KB and define up to 400 parts and 12,000 triangles.

The editor assigns a fresh ID to each import and saves its definition in the active plan. Each plan can contain up to 80 plan-local definitions. The 3D inspector shows the placement and configuration for every imported model; JSON models can also declare entity slots.

## Model authoring kit

Start with the [model template](examples/model-template.json) for a static object or the [status beacon](examples/status-beacon.json) for an object linked to Home Assistant. The local tool uses the editor's importer and runs on Node.js 24 or later. Run these commands from `frontend/`:

```sh
npm run --silent model -- init "Desk status" > desk-status.json
npm run --silent model -- check desk-status.json
npm run --silent model -- convert my-object.glb > my-object.json
```

`init` prints a starter JSON definition. `check` accepts all four formats and describes the model's parts, mesh triangles and entity slots. `convert` writes portable JSON to standard output so you can edit it, add slots and import it through the same editor button. Use a different filename for the output and the source. A validation error is printed to standard error and returns a non-zero exit status.

When authoring parts, `x` and `z` locate their centers in the model footprint (−0.5 to 0.5). `w`, `d` and `h` are fractions of the enclosing dimensions; `y` is the part's bottom and `y + h` must stay within the model. `mount` determines where a placed instance sits. To make a part react to a sensor, add a `bind` with a `slot` ID and a `kind` (`glow`, `blink`, `level`, `open`, `slide` or `spin`) and declare the same ID in `slots`. Add localized slot names and optional allowed entity domains. Choose the actual Home Assistant entities after placing each instance; those links belong to the placement.

## Preview
From the repository root, serve the repo using `python3 -m http.server 8080`.
Open `http://localhost:8080/preview/index.html?custom-printer&nopro&lang=en`.
The query flag places a pre-linked printer on the desk in the upstairs office and provides mock sensors. Without the flag, you can still add a printer manually from the editor.
Add `&printer-progress=35` to try 35% instead of the default 65%, or `&printer-progress=none` to open the demo without linking the progress sensor. The printed piece is empty at 0% or with no progress sensor connected and reaches its full height at 100%.

## Tests
Run `node --test custom-extensions/printer.test.mjs` from the repository root.
The model uses normalized box and cylinder shapes and two standard live-part bindings.
The exported pure function `addPrinter(building, options)` returns a new building without mutating its input and does not overwrite unrelated items.

## OctoPrint test status

In a separate Home Assistant test instance, the printer inspector followed the job percentage during a real print. The open inspector reached 100% and showed that printing was off after the job finished.

## 4.3.6 release and Marketplace migration

- [PR #1](https://github.com/PabloMz85/neonplan3d/pull/1) was merged into `main` after all five CI checks passed. The same ZIP tested through Marketplace was promoted to the [stable 4.3.6 release](https://github.com/PabloMz85/neonplan3d/releases/tag/v4.3.6).
- The repository switch was tested on a copy of the Home Assistant test instance. The existing plans, integration entry, and entity IDs were preserved, and Marketplace registered the fork as the installed repository.
- On the main Home Assistant instance, the user confirmed that 4.3.6 preserved the plans and displayed OctoPrint status and progress. The user also confirmed that **Marketplace → Installed → NeonPlan 3D → View source code** points to `PabloMz85/neonplan3d`.

## LED light controls

In the editor, link a Home Assistant light entity to any light fixture, including the existing **Floor lamp**. Tap a light fixture or its pin in 3D to open its controls directly, even from outside the room. A custom model linked to a light also has a **Light controls** button in its inspector.

Select the floor lamp's **Design** field to choose a square shade or a round bowl. Existing lamps keep their classic shade until you change the design. The design belongs to the placed lamp, so changing it preserves its dimensions and linked entity.

The panel shows the current light level and offers power, brightness, custom colours, presets, colour temperature and effects according to the linked entity's capabilities. To try it with simulated entities, open the preview with `?led-lamp&nopro&lang=es`.

## 4.3.7 Marketplace validation

- [PR #2](https://github.com/PabloMz85/neonplan3d/pull/2) was merged into `main`, and the [stable 4.3.7 release](https://github.com/PabloMz85/neonplan3d/releases/tag/v4.3.7) includes the verified installation ZIP.
- The user confirmed that the main Home Assistant instance received and installed 4.3.7 through Marketplace from `PabloMz85/neonplan3d`.
- The user verified both the square and circular floor lamp designs on the main instance. This completes the end-to-end update check for the fork.

## Open furniture catalog

The public preview inventory contains 1,257 entries across 24 collections. These entries are the comparison inventory for original open models. Which entries are locked on a particular installation depends on its installed collections.

The first collection contains 11 original frames: six portrait and landscape sizes, a square frame, a poster frame, a tabletop frame with artwork, and two digital frames. In **Editor → Furniture**, search for **marco abierto** or **open frame**. Placed frames are stored with the plan. The digital frames use NeonPlan's existing media entity linking.

The user tested and approved all 11 frames in the local preview.

The next collection contains 13 original homelab and workshop models. In **Editor → Furniture**, search for **homelab abierto** or **open homelab**. Indicators can follow linked entities, the mini rack can animate its door, the UPS has a charge indicator, and the printer shelf can show the status of three independent printers.

The user tested and approved all 13 homelab models in the local preview.

The winter collection contains 11 original models. In **Editor → Furniture**, search for **invierno abierto** or **open winter**. The trees, window star, garlands, candle arch, wreath and reindeer can follow a linked Home Assistant light or switch. The Advent wreath uses the built-in calendar to choose the number of candles.

The user tested and approved all 11 winter models in the local preview.

The Halloween collection contains 13 original models. In **Editor → Furniture**, search for **halloween abierto** or **open halloween**. The carved pumpkin, cauldron, candelabra and orange lights can follow a linked Home Assistant light or switch.

The user tested and approved all 13 Halloween models in the local preview.

The open vehicle collection contains 15 original models, including city cars, a pickup, vans, three recreational vehicles and a utility trailer. In **Editor → Furniture**, search for **vehículos abiertos** or **open vehicles**. Models are stored in the plan when placed and can be assigned to parking spots from the furniture inspector.

The user tested and approved all 15 vehicles in the local preview.

The open pet collection contains 24 original models, including cat furniture, beds, litter boxes, feeding stations, cages, two aquariums and a terrarium. In **Editor → Furniture**, search for **mascotas abiertas** or **open pets**. The tanks can follow a linked Home Assistant light, and the automatic feeder can display a food level from a percentage sensor.

The user tested and approved all 24 pet models in the local preview.

The open fitness collection contains 32 original models, including cardio machines, free weights and racks, wall bars, mirrors, and four wellness cabins. In **Editor → Furniture**, search for **fitness abierto** or **open fitness**. Screens follow the playback state of a linked media player, and the cabin light and heater indicators follow independently linked Home Assistant entities.

The user tested and approved all 32 fitness models in the local preview.

The open architecture collection contains 38 original furnishings, including columns, beams, ceiling coffers, partitions, doors, niches, fireplaces, platforms, and window seats. In **Editor → Furniture**, search for **arquitectura abierta** or **open architecture**. Curtains, doors, and motorised skylights can follow a compatible cover or opening sensor, drawers can follow a contact sensor, and illuminated pieces can follow a linked Home Assistant light. The arch, bay window, niches and skylights are placeable models and need their openings configured separately in the plan.

The user tested and approved all 38 architecture models in the local preview.

The open garage and workshop collection contains 44 original models, including workbenches, storage, tools, appliances, two-wheelers, chargers, workshop lights, and parking accessories. In **Editor → Furniture**, search for **garaje abierto** or **open garage**. The enclosed printer uses the existing printing and progress links, the garage door opener follows a cover, and the parking signal has three independent light inputs. The ceiling lights and tripod work light can follow a linked Home Assistant light.

The user tested and approved all 44 garage and workshop models in the local preview.

The open utility collection contains 46 original models, including laundry furnishings, water and heating equipment, meter cabinets, home batteries, EV chargers, and network racks. In **Editor → Furniture**, search for **lavadero abierto** or **open utility**. Linked Home Assistant entities can drive the fans, level gauges, leak alarm, and equipment status indicators. The two damp-room fixtures follow linked lights.

The user tested and approved all 46 utility models in the local preview.

The open balcony and small-spaces collection contains 47 original models, including compact seating, planters, a mini greenhouse, solar panels, parasols, kitchenettes and wall beds. In **Editor → Furniture**, search for **balcón abierto** or **open balcony**. The greenhouse door and extendable console can follow linked contacts. Battery gauges and solar indicators follow linked entities, as do the string lights and heater indicators.

The user tested and approved all 47 balcony and small-spaces models in the local preview.

The open children's room collection contains 49 original models, including beds and cribs, toy storage, play structures, lamps, baby monitors and an air purifier. In **Editor → Furniture**, search for **infantil abierto** or **open kids**. Linked contacts move the wardrobe door and toy chest lid, and linked lights, device states and filter readings update the corresponding models. The baby monitors represent their devices and show a linked status.

The user tested and approved all 49 children's room models in the local preview.

The open dining and hallway collection contains 51 original models, including extendable tables, chairs, buffets, illuminated cabinets, hallway storage and lighting. In **Editor → Furniture**, search for **comedor abierto** or **recibidor abierto**. Linked entities can move the tables and cabinet doors, control the lighting, and show the parcel box lock and doorbell states.

The user tested and approved all remaining collections in the final manual review.

The open catalogue now covers all 1,257 entries in the 24-collection comparison inventory, plus the standalone open-frame printer. The final 11 collections add 863 models. They use original geometry, with shared model families for variants in size, finish, and configuration.

| Collection | Models | Spanish search in Editor → Furniture |
| --- | ---: | --- |
| Smart home | 56 | domótica abierta |
| Office | 58 | oficina abierta |
| Home cinema | 61 | cine abierto |
| Stairs and railing | 67 | escaleras abiertas |
| Modular cabinets | 78 | armarios modulares abiertos |
| Decoration | 70 | decoración abierta |
| Garden and patio | 77 | jardín abierto |
| Bathroom | 71 | baño abierto |
| Bedroom | 81 | dormitorio abierto |
| Kitchen | 112 | cocina abierta |
| Living room | 132 | living abierto |

The Home Assistant plan-item schema accepted all 1,258 definitions. In the Spanish preview with Pro disabled, every model was available and could be placed and stored in the mock plan. Stairs with floor openings took their height from the storey. The browser check rendered 33 representative 3D thumbnails across the last 11 collections. The editor supports up to 80 custom definitions per plan, so a full manual review spans multiple test plans.

After the final approval, Furniture stopped listing locked shop previews. The editor builds the catalogue from built-in models, installed packs, plan models, and modules. Installed packs continue to resolve their original model IDs in existing plans.
