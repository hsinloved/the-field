"use client";

import ChipGroup from "./ChipGroup";
import Sheet from "./Sheet";
import { MOVEMENTS, PACES, TEMPERATURES, TERRAINS, activeCount, EMPTY_FILTERS, type Filters } from "@/lib/filters";

interface Props {
  open: boolean;
  onClose: () => void;
  filters: Filters;
  onChange: (f: Filters) => void;
  resultCount: number;
}

export default function AtmosphericNav({ open, onClose, filters, onChange, resultCount }: Props) {
  const set = <K extends keyof Filters>(k: K) => (v: Filters[K]) => onChange({ ...filters, [k]: v });

  return (
    <Sheet open={open} onClose={onClose} label="Filter threads">
      <div className="mb-6 flex items-baseline justify-between">
        <h2 className="font-display text-[26px] font-light">Conditions</h2>
        {activeCount(filters) > 0 && (
          <button type="button" className="label text-stone" onClick={() => onChange(EMPTY_FILTERS)}>
            Clear
          </button>
        )}
      </div>
      <ChipGroup label="Temperature" options={TEMPERATURES} selected={filters.temperature} onChange={set("temperature")} />
      <ChipGroup label="Terrain" options={TERRAINS} selected={filters.terrain} onChange={set("terrain")} />
      <ChipGroup label="Pace" options={PACES} selected={filters.pace} onChange={set("pace")} />
      <ChipGroup label="Movement" options={MOVEMENTS} selected={filters.movement} onChange={set("movement")} />
      <button
        type="button"
        onClick={onClose}
        className="label mt-2 w-full bg-ink py-4 text-paper"
      >
        Show {resultCount} {resultCount === 1 ? "thread" : "threads"}
      </button>
    </Sheet>
  );
}
