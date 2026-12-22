/** Scene targets for the fork's own plan-local models. */
export const CUSTOM_OBJECT_TARGET = "custom-object:";

export function isCustomObject(type: string): boolean {
  return type.startsWith("pack:plan:pablomz.");
}
