"use client";

import { useMemo, useState } from "react";
import AtmosphericNav from "./AtmosphericNav";
import ThreadCard from "./ThreadCard";
import type { Thread } from "@/lib/types";
import { CONTEXT_PROMPTS, EMPTY_FILTERS, activeCount, applyFilters, type Filters } from "@/lib/filters";

export default function EntryView({ threads }: { threads: Thread[] }) {
  const [filters, setFilters] = useState<Filters>(EMPTY_FILTERS);
  const [navOpen, setNavOpen] = useState(false);
  const [prompt, setPrompt] = useState<string | null>(null);

  const visible = useMemo(() => applyFilters(threads, filters), [threads, filters]);
  const n = activeCount(filters);

  const choosePrompt = (label: string, f: Partial<Filters>) => {
    if (prompt === label) {
      setPrompt(null);
      setFilters(EMPTY_FILTERS);
    } else {
      setPrompt(label);
      setFilters({ ...EMPTY_FILTERS, ...f });
    }
  };

  return (
    <main className="px-5 pb-16 pt-10">
      <header className="mb-10">
        <p className="label mb-3 text-stone">The Field Log</p>
        <h1 className="font-display text-[40px] font-light leading-[1.05]">
          Where are you
          <br />
          <span className="italic">going?</span>
        </h1>
      </header>

      <section aria-label="Context prompts" className="mb-10">
        <div className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1">
          {CONTEXT_PROMPTS.map((p) => {
            const on = prompt === p.label;
            return (
              <button
                key={p.label}
                type="button"
                aria-pressed={on}
                onClick={() => choosePrompt(p.label, p.filters)}
                className="shrink-0 border px-3 py-2 font-display text-[17px] italic transition-colors"
                style={{
                  borderColor: on ? "#1a1917" : "#d8d3cb",
                  background: on ? "#1a1917" : "transparent",
                  color: on ? "#f6f4f0" : "#1a1917",
                }}
              >
                {p.label}
              </button>
            );
          })}
        </div>
      </section>

      <div className="mb-6 flex items-center justify-between border-b border-rule pb-3">
        <span className="label text-stone">
          {visible.length} {visible.length === 1 ? "thread" : "threads"}
        </span>
        <button type="button" className="label text-ink" onClick={() => setNavOpen(true)}>
          Conditions{n > 0 ? ` (${n})` : ""}
        </button>
      </div>

      {visible.length === 0 ? (
        <p className="py-16 text-center font-display text-[22px] font-light italic text-stone-dark">
          Nothing logged for those conditions yet.
        </p>
      ) : (
        <div className="flex flex-col gap-10">
          {visible.map((t) => (
            <ThreadCard key={t.slug} thread={t} />
          ))}
        </div>
      )}

      <footer className="mt-16 border-t border-rule pt-6">
        <p className="font-display text-[17px] font-light italic leading-snug text-stone-dark">
          Situation before product. People before objects. Behaviour before popularity. Curation over abundance. Time over trend.
        </p>
      </footer>

      <AtmosphericNav
        open={navOpen}
        onClose={() => setNavOpen(false)}
        filters={filters}
        onChange={(f) => {
          setPrompt(null);
          setFilters(f);
        }}
        resultCount={visible.length}
      />
    </main>
  );
}
