"use client";

import type { RefObject } from "react";
import { useEffect, useState } from "react";

// True while the element is on screen (or once, with `once`).
export const useInView = (
  ref: RefObject<Element | null>,
  { once = false, rootMargin = "0px" } = {}
) => {
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) {
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting);
        if (entry.isIntersecting && once) {
          observer.disconnect();
        }
      },
      { rootMargin }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref, once, rootMargin]);
  return inView;
};

// Runs `frame(time)` every animation frame while `active` and the tab is
// visible. The callback can return false to stop.
export const useFrameLoop = (
  active: boolean,
  frame: (time: number) => unknown
) => {
  useEffect(() => {
    if (!active) {
      return;
    }
    let id = 0;
    let running = true;
    const tick = (time: number) => {
      if (!running) {
        return;
      }
      if (document.visibilityState === "visible" && frame(time) === false) {
        running = false;
        return;
      }
      id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => {
      running = false;
      cancelAnimationFrame(id);
    };
  }, [active, frame]);
};
