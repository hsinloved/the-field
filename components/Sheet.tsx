"use client";

import { AnimatePresence, motion, useDragControls, type PanInfo } from "framer-motion";
import { useEffect, useId, useRef, type ReactNode } from "react";
import { CloseIcon } from "./icons";

interface SheetProps {
  open: boolean;
  onClose: () => void;
  /** Visible heading, also the dialog's accessible name. */
  title: string;
  /** Small line above the title (e.g. maker). */
  eyebrow?: string;
  children: ReactNode;
}

const SPRING = { type: "spring", damping: 34, stiffness: 340 } as const;
const FOCUSABLE = 'a[href],button:not([disabled]),input,select,textarea,[tabindex]:not([tabindex="-1"])';

/**
 * Mobile half-sheet.
 * - Swipe down on the header to dismiss (threshold or flick); a visible Close
 *   button is the non-gesture alternative.
 * - Focus moves in on open, Tab is trapped, Escape closes, focus returns to the opener.
 * - Page behind is scroll-locked; bottom padding clears the home indicator.
 * The only surface in the system allowed rounded corners (14px, top only).
 */
export default function Sheet({ open, onClose, title, eyebrow, children }: SheetProps) {
  const controls = useDragControls();
  const panelRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  // The scrim mounts under the finger: a fast double-tap must not open-then-close.
  const openedAt = useRef(0);

  useEffect(() => {
    if (!open) return;
    openedAt.current = performance.now();
    const opener = document.activeElement as HTMLElement | null;
    // iOS Safari ignores overflow:hidden on body alone; pin the body in place instead.
    const body = document.body.style;
    const prev = { position: body.position, top: body.top, width: body.width, overflow: body.overflow };
    const scrollY = window.scrollY;
    Object.assign(body, { position: "fixed", top: `-${scrollY}px`, width: "100%", overflow: "hidden" });
    // Focus the dialog itself so screen readers announce the title, not the close button.
    requestAnimationFrame(() => panelRef.current?.focus());

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key !== "Tab" || !panelRef.current) return;
      const items = [...panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE)];
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && (document.activeElement === first || document.activeElement === panelRef.current)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      Object.assign(body, prev);
      window.scrollTo(0, scrollY);
      opener?.focus?.({ preventScroll: true });
    };
  }, [open, onClose]);

  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.y > 100 || info.velocity.y > 500) onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            key="scrim"
            className="fixed inset-0 z-40 bg-ink/45"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.15 } }}
            onClick={() => {
              if (performance.now() - openedAt.current > 300) onClose();
            }}
            aria-hidden="true"
          />
          <motion.div
            key="sheet"
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            tabIndex={-1}
            className="fixed inset-x-0 bottom-0 z-50 mx-auto flex max-h-[88dvh] max-w-app flex-col bg-paper text-ink outline-none"
            style={{ borderTopLeftRadius: 14, borderTopRightRadius: 14 }}
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%", transition: { type: "tween", duration: 0.2, ease: "easeIn" } }}
            transition={SPRING}
            drag="y"
            dragControls={controls}
            dragListener={false}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.6 }}
            onDragEnd={onDragEnd}
          >
            {/* Header doubles as the drag zone: a large, obvious place to grab. */}
            <div
              className="shrink-0 cursor-grab touch-none select-none active:cursor-grabbing"
              onPointerDown={(e) => controls.start(e)}
            >
              <div className="flex justify-center pt-2.5" aria-hidden="true">
                <span className="h-[4px] w-10 bg-stone-light" />
              </div>
              <div className="flex items-start justify-between gap-4 pb-3 pl-6 pr-2 pt-3">
                <div className="min-w-0 pt-1">
                  {eyebrow && <p className="label mb-1 text-stone-dark">{eyebrow}</p>}
                  <h2 id={titleId} className="font-display text-[28px] font-light leading-tight">
                    {title}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  onPointerDown={(e) => e.stopPropagation()}
                  aria-label="Close"
                  className="flex h-11 w-11 shrink-0 items-center justify-center text-ink active:opacity-60"
                >
                  <CloseIcon />
                </button>
              </div>
            </div>
            <div
              className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-6"
              style={{ paddingBottom: "max(24px, calc(env(safe-area-inset-bottom) + 16px))" }}
            >
              {children}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
