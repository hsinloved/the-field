"use client";

import { useEffect, useMemo, useState } from "react";
import AtmosphericNav from "./AtmosphericNav";
import ThreadCard from "./ThreadCard";
import { SlidersIcon } from "./icons";
import type { Thread } from "@/lib/types";
import { CONTEXT_PROMPTS, EMPTY_FILTERS, activeCount, applyFilters, type Filters } from "@/lib/filters";
import { FILTERS_KEY, readSession, writeSession } from "@/lib/session";

interface Saved {
  filters: Filters;
  prompt: string | null;
}

export default function EntryView({ threads }: { threads: Thread[] }) {
  const [filters, setFilters] = useState<Filters>(EMPTY_FILTERS);
  const [prompt, setPrompt] = useState<string | null>(null);
  const [navOpen, setNavOpen] = useState(false);

  // Restore the last filters so returning from a story lands where you left.
  useEffect(() => {
    const saved = readSession<Saved>(FILTERS_KEY);
    if (saved) {
      setFilters({ ...EMPTY_FILTERS, ...saved.filters });
      setPrompt(saved.prompt);
    }
  }, []);
  useEffect(() => writeSession(FILTERS_KEY, { filters, prompt }), [filters, prompt]);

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
    <>
      <main className="px-5 pb-32" style={{ paddingTop: "max(40px, calc(env(safe-area-inset-top) + 24px))" }}>
        <header className="mb-8">
          <p className="label mb-3 text-stone-dark">The Field Log</p>
          <h1 className="font-display text-[40px] font-light leading-[1.05]">
            Where are you
            <br />
            <span className="italic">going?</span>
          </h1>
        </header>

        <section className="mb-8">
          {/* Edge-to-edge scroller; the last chip is cut off at the edge to hint there's more. */}
          <ul
            role="radiogroup"
            aria-label="Situations (choose one)"
            className="no-scrollbar -mx-5 flex snap-x snap-mandatory scroll-px-5 gap-2 overflow-x-auto px-5 pb-1">
            {CONTEXT_PROMPTS.map((p) => {
              const on = prompt === p.label;
              return (
                <li key={p.label} role="none" className="shrink-0 snap-start">
                  <button
                    type="button"
                    role="radio"
                    aria-checked={on}
                    onClick={() => choosePrompt(p.label, p.filters)}
                    className="min-h-11 border px-4 font-display text-[18px] italic transition-colors duration-150 active:opacity-70"
                    style={{
                      borderColor: on ? "#1a1917" : "#d8d3cb",
                      background: on ? "#1a1917" : "transparent",
                      color: on ? "#f6f4f0" : "#1a1917",
                    }}
                  >
                    {p.label}
                  </button>
                </li>
              );
            })}
          </ul>
        </section>

        <p className="label mb-5 border-b border-rule pb-3 text-stone-dark" aria-live="polite">
          {visible.length} {visible.length === 1 ? "thread" : "threads"}
          {n > 0 ? ` · ${n} ${n === 1 ? "condition" : "conditions"}` : ""}
        </p>

        {visible.length === 0 ? (
          <div className="py-16 text-center">
            <p className="font-display text-[22px] font-light italic text-stone-dark">
              Nothing logged for those conditions yet.
            </p>
            <button
              type="button"
              className="label mt-6 min-h-11 border-b border-ink px-2 text-ink active:opacity-60"
              onClick={() => {
                setPrompt(null);
                setFilters(EMPTY_FILTERS);
              }}
            >
              Clear conditions
            </button>
          </div>
        ) : (
          <ul className="flex flex-col gap-10">
            {visible.map((t, i) => (
              <li key={t.slug}>
                <ThreadCard thread={t} priority={i === 0} />
              </li>
            ))}
          </ul>
        )}

        <footer className="mt-16 border-t border-rule pt-6">
          <p className="font-display text-[18px] font-light italic leading-snug text-stone-dark">
            Situation before product. People before objects. Behaviour before popularity. Curation over abundance. Time
            over trend.
          </p>
        </footer>
      </main>

      {/* Thumb-zone filter control, clear of the home indicator. */}
      <div
        className="pointer-events-none fixed inset-x-0 bottom-0 z-30 mx-auto max-w-app px-5"
        style={{ paddingBottom: "max(16px, env(safe-area-inset-bottom))" }}
      >
        <button
          type="button"
          onClick={() => setNavOpen(true)}
          aria-haspopup="dialog"
          className="label pointer-events-auto ml-auto flex min-h-12 items-center gap-3 bg-ink px-5 text-paper shadow-[0_6px_24px_rgba(26,25,23,0.25)] active:opacity-80"
        >
          <SlidersIcon />
          Conditions{n > 0 ? ` (${n})` : ""}
        </button>
      </div>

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
    </>
  );
}
