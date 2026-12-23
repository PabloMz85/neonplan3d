import { printerModel } from "../../custom-extensions/printer.mjs";
import { isCustomObject } from "./custom-object.ts";
import { openArchitecture } from "./open-architecture.ts";
import { openFitness } from "./open-fitness.ts";
import { openFrames } from "./open-frames.ts";
import { openHomelab } from "./open-homelab.ts";
import { openHalloween } from "./open-halloween.ts";
import { openPets } from "./open-pets.ts";
import { openVehicles } from "./open-vehicles.ts";
import { openWinter } from "./open-winter.ts";
import { packType, type FurniturePack, type PackItem } from "./packs.ts";

const models = [printerModel(), ...openFrames, ...openHomelab, ...openWinter, ...openHalloween, ...openVehicles, ...openPets, ...openFitness, ...openArchitecture];
const byType = new Map(models.map((item) => [packType("plan", item.id), item]));

export const MAX_CUSTOM_PLAN_ITEMS = 80;

export function customLibraryItem(type: string, items: Record<string, PackItem> | null | undefined): PackItem | undefined {
  if (!isCustomObject(type)) return;
  return items?.[type.slice("pack:plan:".length)] ?? byType.get(type);
}

/** A catalog grouping for the editor. Its models are saved in the plan when placed. */
export function customLibraryPack(items: Record<string, PackItem> | null | undefined, name: string): FurniturePack {
  const full = Object.keys(items ?? {}).length >= MAX_CUSTOM_PLAN_ITEMS;
  return {
    id: "plan",
    name,
    publisher: "NeonPlan 3D",
    licensee: null,
    items: [
      ...Object.values(items ?? {}).filter((item) => isCustomObject(packType("plan", item.id))),
      ...(full ? [] : models.filter((model) => !items?.[model.id])),
    ],
  };
}
