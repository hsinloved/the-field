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
    <Sheet open={open} onClose={onClose} title="Conditions" eyebrow="Filter threads">
      <ChipGroup label="Temperature" options={TEMPERATURES} selected={filters.temperature} onChange={set("temperature")} />
      <ChipGroup label="Terrain" options={TERRAINS} selected={filters.terrain} onChange={set("terrain")} />
      <ChipGroup label="Pace" options={PACES} selected={filters.pace} onChange={set("pace")} />
      <ChipGroup label="Movement" options={MOVEMENTS} selected={filters.movement} onChange={set("movement")} />
      {/* Actions sit in the thumb zone, sticky to the bottom of the sheet. */}
      <div className="sticky bottom-0 -mx-6 flex gap-3 bg-paper px-6 pt-3">
        <button
          type="button"
          disabled={activeCount(filters) === 0}
          onClick={() => onChange(EMPTY_FILTERS)}
          className="label min-h-12 border border-ink px-5 text-ink transition-opacity active:opacity-60 disabled:border-stone-light disabled:text-stone-dark disabled:opacity-60"
        >
          Clear
        </button>
        <button
          type="button"
          onClick={onClose}
          disabled={resultCount === 0}
          className="label min-h-12 flex-1 bg-ink text-paper active:opacity-80 disabled:bg-stone-light disabled:text-ink"
        >
          {resultCount === 0
            ? "No matching threads"
            : `Show ${resultCount} ${resultCount === 1 ? "thread" : "threads"}`}
        </button>
      </div>
    </Sheet>
  );
}
