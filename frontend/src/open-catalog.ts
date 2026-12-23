import { printerModel } from "../../custom-extensions/printer.mjs";
import { openArchitecture } from "./open-architecture.ts";
import { openFitness } from "./open-fitness.ts";
import { openFrames } from "./open-frames.ts";
import { openGarage } from "./open-garage.ts";
import { openHomelab } from "./open-homelab.ts";
import { openHalloween } from "./open-halloween.ts";
import { openHomeCatalog } from "./open-home-catalog.ts";
import { openPets } from "./open-pets.ts";
import { openUtility } from "./open-utility.ts";
import { openVehicles } from "./open-vehicles.ts";
import { openWinter } from "./open-winter.ts";

export const openCatalog = [printerModel(), ...openFrames, ...openHomelab, ...openWinter, ...openHalloween, ...openVehicles, ...openPets, ...openFitness, ...openArchitecture, ...openGarage, ...openUtility, ...openHomeCatalog];
