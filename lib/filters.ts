import type { MovementType, Pace, Temperature, Terrain, Thread } from "./types";

export const TEMPERATURES: Temperature[] = ["Cold", "Mild", "Warm"];
export const TERRAINS: Terrain[] = ["Coastal", "Mountain", "Forest", "Water", "Lakeside"];
export const PACES: Pace[] = ["Slow", "Steady", "Fast"];
export const MOVEMENTS: MovementType[] = ["Carrying", "Running", "Vertical", "Submerged", "Still"];

export interface Filters {
  temperature: Temperature[];
  terrain: Terrain[];
  pace: Pace[];
  movement: MovementType[];
}

export const EMPTY_FILTERS: Filters = { temperature: [], terrain: [], pace: [], movement: [] };

export function activeCount(f: Filters): number {
  return f.temperature.length + f.terrain.length + f.pace.length + f.movement.length;
}

/** Within a group options are OR'd; across groups they are AND'd. */
export function applyFilters(threads: Thread[], f: Filters): Thread[] {
  const ok = <T,>(sel: T[], v: T) => sel.length === 0 || sel.includes(v);
  return threads.filter(
    (t) =>
      ok(f.temperature, t.temperature) &&
      ok(f.terrain, t.terrain) &&
      ok(f.pace, t.pace) &&
      ok(f.movement, t.movement),
  );
}

/** Entry-view context prompts: situation-first shortcuts into the filters. */
export const CONTEXT_PROMPTS: { label: string; filters: Partial<Filters> }[] = [
  { label: "Somewhere cold", filters: { temperature: ["Cold"] } },
  { label: "Moving quickly", filters: { pace: ["Fast"] } },
  { label: "Staying put", filters: { movement: ["Still"], pace: ["Slow"] } },
  { label: "Under water", filters: { movement: ["Submerged"] } },
  { label: "By the sea", filters: { terrain: ["Coastal"] } },
];
