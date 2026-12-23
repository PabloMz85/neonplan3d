import { interiorsCollections } from "./open-collections/interiors.ts";
import { outdoorsCollections } from "./open-collections/outdoors.ts";
import { decorCollection } from "./open-collections/decor.ts";
import { structureCollections } from "./open-collections/structure.ts";
import { cinemaCollection, officeCollection, smartCollection } from "./open-collections/electronics.ts";
import { reuseFrom } from "./open-collections/model.ts";
import type { PackItem } from "./packs.ts";

export function additionalCollections(base: readonly PackItem[]): PackItem[] {
  const reuse = reuseFrom(base);
  return [...smartCollection(reuse), ...officeCollection(reuse), ...cinemaCollection(reuse), ...structureCollections(), ...decorCollection(reuse), ...outdoorsCollections(reuse), ...interiorsCollections(reuse)];
}
