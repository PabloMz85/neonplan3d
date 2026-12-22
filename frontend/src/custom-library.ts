import { printerModel } from "../../custom-extensions/printer.mjs";
import { packType, type FurniturePack, type PackItem } from "./packs.ts";

const models = [printerModel()];
const byType = new Map(models.map((item) => [packType("plan", item.id), item]));

export const MAX_CUSTOM_PLAN_ITEMS = 80;

export function customLibraryItem(type: string, items: Record<string, PackItem> | null | undefined): PackItem | undefined {
  const model = byType.get(type);
  return model && (items?.[model.id] ?? model);
}

/** A catalog grouping for the editor. Its models are saved in the plan when placed. */
export function customLibraryPack(items: Record<string, PackItem> | null | undefined, name: string): FurniturePack {
  const full = Object.keys(items ?? {}).length >= MAX_CUSTOM_PLAN_ITEMS;
  return {
    id: "plan",
    name,
    publisher: "NeonPlan 3D",
    licensee: null,
    items: models.flatMap((model) => {
      const saved = items?.[model.id];
      return saved ? [saved] : full ? [] : [model];
    }),
  };
}
