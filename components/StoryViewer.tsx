"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import PeekSheet from "./PeekSheet";
import { CloseIcon } from "./icons";
import type { Product, Thread, TripPhase } from "@/lib/types";
import { TONE_ACCENT, TONE_ITALIC, TONE_LABEL } from "@/lib/design";
import { FROM_FEED_KEY, readSession, writeSession } from "@/lib/session";

const PHASES: TripPhase[] = ["Before", "Approach", "During", "After"];
const SWIPE_PX = 50; // horizontal swipe to change frame
const DISMISS_PX = 90; // downward swipe to close
const TAP_SLOP = 10; // movement under this is a tap

/**
 * Full-screen story. Frames are the trip; the final card is the curator note.
 * Touch: tap left third = back, elsewhere = next; swipe left/right; swipe down closes.
 * Keyboard: ←/→/Space, Escape closes. Every gesture has a visible or keyboard alternative.
 */
export default function StoryViewer({
  thread,
  products,
}: {
  thread: Thread;
  /** Products referenced by this thread, keyed by id. */
  products: Record<string, Product>;
}) {
  const router = useRouter();
  const total = thread.frames.length + 1; // + curator note card
  const [index, setIndex] = useState(0);
  const [peekId, setPeekId] = useState<string | null>(null);
  const [dragY, setDragY] = useState(0);
  const start = useRef<{ x: number; y: number; id: number } | null>(null);

  const accent = TONE_ACCENT[thread.tone];
  const italic = TONE_ITALIC[thread.tone];
  const isNote = index === thread.frames.length;
  const frame = isNote ? null : thread.frames[index];
  const phasesPresent = useMemo(
    () => PHASES.filter((p) => thread.frames.some((f) => f.phase === p)),
    [thread.frames],
  );

  const go = useCallback((d: number) => setIndex((i) => Math.min(total - 1, Math.max(0, i + d))), [total]);

  /** Back to the feed: real history back if we came from it (keeps scroll), else navigate. */
  const close = useCallback(() => {
    if (readSession<boolean>(FROM_FEED_KEY) && window.history.length > 1) {
      writeSession(FROM_FEED_KEY, null);
      router.back();
    } else {
      router.push("/");
    }
  }, [router]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (peekId) return;
      if (e.key === "ArrowRight" || e.key === " ") {
        e.preventDefault();
        go(1);
      } else if (e.key === "ArrowLeft") go(-1);
      else if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, close, peekId]);

  // Stories own the whole screen: stop pull-to-refresh and rubber-band scrolling.
  useEffect(() => {
    const html = document.documentElement;
    const prev = html.style.overscrollBehavior;
    html.style.overscrollBehavior = "none";
    return () => {
      html.style.overscrollBehavior = prev;
    };
  }, []);

  // --- Gestures (pointer events: touch, pen and mouse) ---
  // Handled on the root so a swipe that starts on a product label still moves frames.
  const suppressClick = useRef(false);
  const fromControl = useRef(false);
  const onPointerDown = (e: React.PointerEvent) => {
    // Browsers may not send a click after a swipe, so a stale flag must not eat the next tap.
    suppressClick.current = false;
    const target = e.target as HTMLElement;
    if (peekId || target.closest('[role="dialog"]')) return;
    fromControl.current = !!target.closest("button,a");
    start.current = { x: e.clientX, y: e.clientY, id: e.pointerId };
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const s = start.current;
    if (!s || s.id !== e.pointerId) return;
    const dy = e.clientY - s.y;
    const dx = e.clientX - s.x;
    if (dy > 0 && dy > Math.abs(dx)) setDragY(dy);
  };
  const onPointerUp = (e: React.PointerEvent) => {
    const s = start.current;
    start.current = null;
    setDragY(0);
    if (!s || s.id !== e.pointerId) return;
    const dx = e.clientX - s.x;
    const dy = e.clientY - s.y;
    const isTap = Math.abs(dx) < TAP_SLOP && Math.abs(dy) < TAP_SLOP;
    // A swipe that began on a control must not also activate it.
    if (!isTap && fromControl.current) suppressClick.current = true;
    if (dy > DISMISS_PX && dy > Math.abs(dx)) return close();
    if (Math.abs(dx) > SWIPE_PX && Math.abs(dx) > Math.abs(dy)) return go(dx < 0 ? 1 : -1);
    if (isTap && !fromControl.current) {
      const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
      go(e.clientX - rect.left < rect.width / 3 ? -1 : 1);
    }
  };
  const onClickCapture = (e: React.MouseEvent) => {
    if (suppressClick.current) {
      suppressClick.current = false;
      e.preventDefault();
      e.stopPropagation();
    }
  };

  const [a, b] = isNote ? ["#f6f4f0", "#ece8e1"] : frame!.atmosphere;
  const fg = isNote ? "#1a1917" : "#f6f4f0";
  const sub = isNote ? "text-stone-dark" : "text-paper/80";

  return (
    <main
      aria-label={thread.title}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={() => {
        start.current = null;
        setDragY(0);
      }}
      onClickCapture={onClickCapture}
      className="relative h-dvh w-full select-none overflow-hidden"
      style={{
        background: `linear-gradient(170deg, ${a}, ${b})`,
        color: fg,
        transform: dragY ? `translateY(${dragY * 0.5}px) scale(${1 - Math.min(dragY, 300) / 3000})` : undefined,
        transition: dragY ? "none" : "transform 200ms ease-out, background 600ms ease",
      }}
    >
      {/* Screen reader announcement of the current frame */}
      <p className="sr-only" aria-live="polite">
        {isNote
          ? `From the shop: ${thread.curatorNote}`
          : `Frame ${index + 1} of ${thread.frames.length}. ${frame!.phase}, ${frame!.time}. ${frame!.caption}`}
      </p>

      {/* Frame image over the gradient placeholder; the next one is mounted hidden so it is ready. */}
      {!isNote && frame!.image && (
        <motion.div
          key={`img-${index}`}
          className="pointer-events-none absolute inset-0"
          initial={{ opacity: 0.4 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.35 }}
          aria-hidden="true"
        >
          <Image src={frame!.image} alt="" fill priority sizes="(max-width: 430px) 100vw, 430px" className="object-cover" />
        </motion.div>
      )}
      {thread.frames[index + 1]?.image && (
        <div className="pointer-events-none absolute inset-0 opacity-0" aria-hidden="true">
          <Image src={thread.frames[index + 1].image!} alt="" fill sizes="(max-width: 430px) 100vw, 430px" className="object-cover" />
        </div>
      )}

      {/* Top scrim keeps the progress bar and phase tabs legible over light skies. */}
      {!isNote && (
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-56"
          style={{ background: "linear-gradient(to bottom, rgba(26,25,23,0.45), rgba(26,25,23,0))" }}
          aria-hidden="true"
        />
      )}

      {/* Surface for taps and swipes; touch-none stops the browser claiming the gesture. */}
      <div className="absolute inset-0 z-10 touch-none" aria-hidden="true" />

      {/* Top chrome, below the notch / Dynamic Island */}
      <div className="absolute inset-x-0 top-0 z-20" style={{ paddingTop: "env(safe-area-inset-top)" }}>
        <div
          className="flex gap-1 px-3 pt-2"
          role="progressbar"
          aria-label="Story progress"
          aria-valuemin={1}
          aria-valuemax={total}
          aria-valuenow={index + 1}
        >
          {Array.from({ length: total }).map((_, i) => (
            <span key={i} className="h-[2px] flex-1" style={{ background: fg, opacity: i <= index ? 0.95 : 0.3 }} />
          ))}
        </div>

        <header className="flex items-start justify-between pl-4 pr-1 pt-2">
          <div className="pt-2">
            <p className="label">
              {thread.person.name} · {thread.movement}
            </p>
            <p className={`label mt-1 ${sub}`}>
              {TONE_LABEL[thread.tone]}
              {thread.format === "minimal" ? " · Minimal kit" : ""}
            </p>
          </div>
          <button
            type="button"
            onClick={close}
            aria-label="Close story"
            className="flex h-11 w-11 items-center justify-center active:opacity-60"
          >
            <CloseIcon size={20} />
          </button>
        </header>

        <nav aria-label="Trip phases" className="flex gap-1 px-2">
          {phasesPresent.map((p) => {
            const active = !isNote && frame!.phase === p;
            return (
              <button
                key={p}
                type="button"
                aria-current={active ? "step" : undefined}
                className="label flex min-h-11 items-center px-2 transition-opacity active:opacity-60"
                style={{ opacity: active ? 1 : 0.6 }}
                onClick={() => setIndex(thread.frames.findIndex((f) => f.phase === p))}
              >
                <span className="border-b pb-1" style={{ borderColor: active ? fg : "transparent" }}>
                  {p}
                </span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Fade-in only: the new frame is tappable the instant it appears (no exit wait). */}
      <motion.div
          key={index}
          initial={{ opacity: 0.2 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.25 }}
          className="pointer-events-none absolute inset-0"
        >
          {isNote ? (
            <div
              className="flex h-full flex-col justify-center px-8"
              style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
            >
              <p className="label mb-6 flex items-center gap-2 text-stone-dark">
                <span className="inline-block h-1.5 w-1.5" style={{ background: accent }} aria-hidden="true" />
                From the shop
              </p>
              <blockquote className="font-display text-[30px] font-light italic leading-[1.2]">
                {thread.curatorNote}
              </blockquote>
              <p className="label mt-10 text-stone-dark">
                {thread.title} — {thread.location}
              </p>
              <button
                type="button"
                onClick={close}
                className="label pointer-events-auto relative z-20 mt-8 flex min-h-11 items-center self-start border-b border-ink active:opacity-60"
              >
                Back to the log
              </button>
            </div>
          ) : (
            <>
              {frame!.annotations.map((an) => {
                const p = products[an.productId];
                if (!p) return null;
                return (
                  <button
                    key={an.productId}
                    type="button"
                    onClick={() => setPeekId(an.productId)}
                    aria-haspopup="dialog"
                    className="pointer-events-auto absolute z-20 flex min-h-11 touch-none max-w-[70vw] -translate-x-1/2 -translate-y-1/2 items-center gap-2 bg-paper/95 px-3 text-ink shadow-[0_2px_12px_rgba(26,25,23,0.18)] active:scale-[0.97] active:opacity-90"
                    // Keep labels clear of the screen edges on narrow phones.
                    style={{ left: `${Math.min(80, Math.max(20, an.x))}%`, top: `${Math.min(64, Math.max(28, an.y))}%` }}
                  >
                    <span className="inline-block h-1.5 w-1.5 shrink-0" style={{ background: accent }} aria-hidden="true" />
                    <span className="truncate font-mono text-[12px] tracking-[0.04em]">{p.name}</span>
                  </button>
                );
              })}
              {/* Scrim guarantees caption contrast on light atmospheres. */}
              <div
                className="absolute inset-x-0 bottom-0 px-5 pt-24"
                style={{
                  paddingBottom: "max(40px, calc(env(safe-area-inset-bottom) + 24px))",
                  background: "linear-gradient(to top, rgba(26,25,23,0.6), rgba(26,25,23,0))",
                }}
              >
                <p className="label mb-3 text-paper/85">
                  {frame!.phase} · {frame!.time}
                </p>
                <p className={`font-display text-[28px] font-light leading-[1.15] ${italic ? "italic" : ""}`}>
                  {frame!.caption}
                </p>
                {index === 0 && (
                  <p className="label mt-4 text-paper/75">
                    {thread.location} · {thread.season}
                  </p>
                )}
              </div>
            </>
          )}
        </motion.div>

      {/* Keyboard / switch-access alternatives to the tap zones */}
      <div className="sr-only focus-within:not-sr-only focus-within:absolute focus-within:bottom-4 focus-within:right-4 focus-within:z-30 focus-within:flex focus-within:gap-2">
        <button type="button" onClick={() => go(-1)} className="label min-h-11 bg-paper px-4 text-ink">
          Previous
        </button>
        <button type="button" onClick={() => go(1)} className="label min-h-11 bg-paper px-4 text-ink">
          Next
        </button>
      </div>

      <PeekSheet product={peekId ? products[peekId] : null} tone={thread.tone} onClose={() => setPeekId(null)} />
    </main>
  );
}
