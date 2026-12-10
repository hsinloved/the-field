"use client";

import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import PeekSheet from "./PeekSheet";
import type { Product, Thread, TripPhase } from "@/lib/types";
import { TONE_ACCENT, TONE_ITALIC, TONE_LABEL } from "@/lib/design";

const PHASES: TripPhase[] = ["Before", "Approach", "During", "After"];

/**
 * Full-screen story. Frames are the trip; the final card is the curator note.
 * Tap right/left (or arrow keys) to move; tap an annotation to peek a product.
 */
export default function StoryViewer({
  thread,
  products,
}: {
  thread: Thread;
  /** Products referenced by this thread, keyed by id. */
  products: Record<string, Product>;
}) {
  const total = thread.frames.length + 1; // + curator note card
  const [index, setIndex] = useState(0);
  const [peekId, setPeekId] = useState<string | null>(null);

  const accent = TONE_ACCENT[thread.tone];
  const italic = TONE_ITALIC[thread.tone];
  const frame = thread.frames[index];
  const isNote = index === thread.frames.length;
  const phasesPresent = useMemo(
    () => PHASES.filter((p) => thread.frames.some((f) => f.phase === p)),
    [thread.frames],
  );

  const go = useCallback(
    (d: number) => setIndex((i) => Math.min(total - 1, Math.max(0, i + d))),
    [total],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (peekId) return;
      if (e.key === "ArrowRight" || e.key === " ") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, peekId]);

  const [a, b] = isNote ? ["#f6f4f0", "#ece8e1"] : frame.atmosphere;
  const fg = isNote ? "#1a1917" : "#f6f4f0";

  return (
    <div
      className="relative h-dvh w-full select-none overflow-hidden transition-[background] duration-700"
      style={{ background: `linear-gradient(170deg, ${a}, ${b})`, color: fg }}
    >
      {/* Progress */}
      <div className="absolute inset-x-0 top-0 z-20 flex gap-1 px-3 pt-3">
        {Array.from({ length: total }).map((_, i) => (
          <span key={i} className="h-[2px] flex-1" style={{ background: fg, opacity: i <= index ? 0.9 : 0.25 }} />
        ))}
      </div>

      {/* Header */}
      <header className="absolute inset-x-0 top-6 z-20 flex items-start justify-between px-4">
        <div>
          <p className="label opacity-80">{thread.person.name} · {thread.movement}</p>
          <p className="label mt-1 opacity-50">{TONE_LABEL[thread.tone]}{thread.format === "minimal" ? " · Minimal kit" : ""}</p>
        </div>
        <Link href="/" aria-label="Close thread" className="label px-1 py-1 opacity-80 hover:opacity-100">
          Close
        </Link>
      </header>

      {/* Trip phase timeline */}
      <nav aria-label="Trip phases" className="absolute inset-x-0 top-[84px] z-20 flex gap-4 px-4">
        {phasesPresent.map((p) => {
          const active = !isNote && frame.phase === p;
          return (
            <button
              key={p}
              type="button"
              className="label border-b pb-1 transition-opacity"
              style={{ borderColor: active ? accent : "transparent", opacity: active ? 1 : 0.45 }}
              onClick={() => setIndex(thread.frames.findIndex((f) => f.phase === p))}
            >
              {p}
            </button>
          );
        })}
      </nav>

      {/* Tap zones */}
      <button type="button" aria-label="Previous" className="absolute inset-y-0 left-0 z-10 w-1/3" onClick={() => go(-1)} />
      <button type="button" aria-label="Next" className="absolute inset-y-0 right-0 z-10 w-2/3" onClick={() => go(1)} />

      <AnimatePresence mode="wait">
        <motion.div
          key={index}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35 }}
          className="pointer-events-none absolute inset-0"
        >
          {isNote ? (
            <div className="flex h-full flex-col justify-center px-8">
              <p className="label mb-6" style={{ color: accent }}>From the shop</p>
              <blockquote className="font-display text-[30px] font-light italic leading-[1.2]">
                {thread.curatorNote}
              </blockquote>
              <p className="label mt-10 text-stone">
                {thread.title} — {thread.location}
              </p>
              <Link href="/" className="label pointer-events-auto relative z-20 mt-10 self-start border-b border-ink pb-1">
                Back to the log
              </Link>
            </div>
          ) : (
            <>
              {frame.annotations.map((an) => {
                const p = products[an.productId];
                return (
                  <button
                    key={an.productId}
                    type="button"
                    onClick={() => setPeekId(an.productId)}
                    className="pointer-events-auto absolute z-20 flex -translate-x-1/2 -translate-y-1/2 items-center gap-2 bg-paper/90 px-2.5 py-1.5 text-ink backdrop-blur-sm"
                    style={{ left: `${an.x}%`, top: `${an.y}%` }}
                  >
                    <span className="inline-block h-1.5 w-1.5" style={{ background: accent }} />
                    <span className="font-mono text-[10px] tracking-[0.08em]">{p.name}</span>
                  </button>
                );
              })}
              <div className="absolute inset-x-0 bottom-0 px-5 pb-10">
                <p className="label mb-3 opacity-70">{frame.phase} · {frame.time}</p>
                <p className={`font-display text-[28px] font-light leading-[1.15] ${italic ? "italic" : ""}`}>
                  {frame.caption}
                </p>
                {index === 0 && (
                  <p className="label mt-4 opacity-50">{thread.location} · {thread.season}</p>
                )}
              </div>
            </>
          )}
        </motion.div>
      </AnimatePresence>

      <PeekSheet
        product={peekId ? products[peekId] : null}
        tone={thread.tone}
        onClose={() => setPeekId(null)}
      />
    </div>
  );
}
