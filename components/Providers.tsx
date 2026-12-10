"use client";

import { MotionConfig } from "framer-motion";
import type { ReactNode } from "react";

/** Framer animations follow the OS "Reduce motion" setting. */
export default function Providers({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
