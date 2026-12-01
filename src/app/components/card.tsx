"use client";

import clsx from "clsx";
import type { FC, PointerEvent, PropsWithChildren } from "react";
import { memo, useCallback, useRef } from "react";
import { ditheredRadialMask } from "./dither/dither-mask";

const RADIUS = 200;

interface CardProps extends PropsWithChildren {
  className?: string;
}

/**
 * Dark card with a dithered spotlight: a 50% Bayer texture revealed through a
 * block-dithered radial mask that follows the pointer.
 */
export const Card: FC<CardProps> = memo(({ children, className }) => {
  const lightRef = useRef<HTMLDivElement>(null);

  const onPointerMove = useCallback((event: PointerEvent<HTMLDivElement>) => {
    const light = lightRef.current;
    if (!light) {
      return;
    }
    if (!light.dataset.ready) {
      const mask = `url(${ditheredRadialMask(RADIUS, 4)})`;
      light.style.maskImage = mask;
      light.style.webkitMaskImage = mask;
      light.dataset.ready = "1";
    }
    const rect = event.currentTarget.getBoundingClientRect();
    const x = Math.round((event.clientX - rect.left - RADIUS) / 4) * 4;
    const y = Math.round((event.clientY - rect.top - RADIUS) / 4) * 4;
    light.style.maskPosition = `${x}px ${y}px`;
    light.style.webkitMaskPosition = `${x}px ${y}px`;
  }, []);

  return (
    <div
      className={clsx(
        "group relative z-0 overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950 transition-colors duration-300 hover:border-zinc-600",
        className
      )}
      onPointerMove={onPointerMove}
    >
      <div
        aria-hidden="true"
        className="bg-dither-50 pointer-events-none absolute inset-0 z-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        ref={lightRef}
        style={{ maskRepeat: "no-repeat", WebkitMaskRepeat: "no-repeat" }}
      />
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
});

export default Card;
