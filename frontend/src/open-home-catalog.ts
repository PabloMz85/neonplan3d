import { openBalcony } from "./open-balcony.ts";
import { openDining } from "./open-dining.ts";
import { openKids } from "./open-kids.ts";

export const openHomeCatalog = [...openBalcony, ...openKids, ...openDining];
