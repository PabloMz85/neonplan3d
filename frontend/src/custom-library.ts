import { isCustomObject } from "./custom-object.ts";
import { openCatalog } from "./open-catalog.ts";
import { packType, type FurniturePack, type PackItem } from "./packs.ts";

const byType = new Map(openCatalog.map((item) => [packType("plan", item.id), item]));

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
      ...(full ? [] : openCatalog.filter((model) => !items?.[model.id])),
    ],
  };
}
