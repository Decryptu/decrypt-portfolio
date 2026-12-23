"use client";

import { MotionConfig } from "framer-motion";

/** Drops the slide and resize animations for visitors who ask for less motion. */
export const MotionProvider = ({ children }: { children: React.ReactNode }) => (
  <MotionConfig reducedMotion="user">{children}</MotionConfig>
);
