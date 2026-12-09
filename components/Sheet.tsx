"use client";

import { AnimatePresence, motion, useDragControls, type PanInfo } from "framer-motion";
import { useEffect, type ReactNode } from "react";

interface SheetProps {
  open: boolean;
  onClose: () => void;
  label: string;
  children: ReactNode;
}

const SPRING = { type: "spring", damping: 32, stiffness: 320 } as const;

/**
 * Half-sheet with spring physics and swipe-to-dismiss.
 * The only surface in the system allowed rounded corners (14px, top only).
 */
export default function Sheet({ open, onClose, label, children }: SheetProps) {
  const controls = useDragControls();
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.y > 110 || info.velocity.y > 600) onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            key="scrim"
            className="fixed inset-0 z-40 bg-ink/40"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.div
            key="sheet"
            role="dialog"
            aria-modal="true"
            aria-label={label}
            className="fixed inset-x-0 bottom-0 z-50 mx-auto max-h-[82dvh] max-w-app overflow-hidden bg-paper text-ink"
            style={{ borderTopLeftRadius: 14, borderTopRightRadius: 14 }}
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={SPRING}
            drag="y"
            dragControls={controls}
            dragListener={false}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.6 }}
            onDragEnd={onDragEnd}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className="flex cursor-grab touch-none justify-center pb-3 pt-3 active:cursor-grabbing"
              onPointerDown={(e) => controls.start(e)}
              aria-hidden
            >
              <span className="h-[3px] w-9 bg-stone-light" />
            </div>
            <div className="max-h-[calc(82dvh-24px)] overflow-y-auto overscroll-contain px-6 pb-10">
              {children}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
