"use client";

import Image from "next/image";
import type React from "react";
import { useEffect, useState } from "react";
import ReactDOM from "react-dom";
import { PixelIcon } from "../icons/pixel-icon";
import { DitherImage } from "./dither/dither-image";

interface ClickableImageProps {
  alt?: string;
  dither?: boolean;
  src: string;
}

const ClickableImage: React.FC<ClickableImageProps> = ({
  src,
  alt = "image",
  dither = true,
}) => {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setShow(false);
      }
    };

    if (show) {
      document.body.style.overflow = "hidden";
      window.addEventListener("keydown", handleKeyDown);
    }
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [show]);

  const lightboxElement = (
    <div
      aria-labelledby="lightboxImage"
      aria-modal="true"
      className="fixed inset-0 z-[1100] flex items-center justify-center"
      role="dialog"
      tabIndex={-1}
    >
      <button
        aria-label="Close image preview"
        className="absolute inset-0 cursor-zoom-out bg-black/80 backdrop-blur-sm"
        onClick={() => setShow(false)}
        type="button"
      />
      <button
        aria-label="Close"
        className="absolute top-4 right-4 z-20 flex h-9 w-9 cursor-pointer items-center justify-center rounded-md bg-zinc-900/60 text-zinc-400 ring-1 ring-zinc-700/60 backdrop-blur transition-colors hover:bg-zinc-800 hover:text-white"
        onClick={() => setShow(false)}
        type="button"
      >
        <PixelIcon name="close" size={16} />
      </button>
      <Image
        alt={alt}
        className="pointer-events-none relative z-10 h-auto max-h-[92vh] w-auto max-w-[95vw] object-contain"
        height={1200}
        id="lightboxImage"
        sizes="100vw"
        src={src}
        unoptimized
        width={1600}
      />
    </div>
  );

  const lightbox =
    show && ReactDOM.createPortal(lightboxElement, document.body);

  return (
    <>
      <button
        aria-label={`Open image preview: ${alt}`}
        className={`not-prose block cursor-zoom-in overflow-hidden rounded-md border border-zinc-200 p-0 leading-none dark:border-zinc-800${dither ? "" : " mx-auto"}`}
        onClick={() => setShow(true)}
        type="button"
      >
        {dither ? (
          <DitherImage
            adaptive
            alt={alt}
            fit="fill"
            height={900}
            imgClassName="!m-0 duration-75!"
            sizes="(min-width: 768px) 896px, 100vw"
            src={src}
            stepMs={8}
            width={1200}
          />
        ) : (
          <Image
            alt={alt}
            className="m-0 block h-auto w-full"
            height={900}
            sizes="(min-width: 768px) 896px, 100vw"
            src={src}
            width={1200}
          />
        )}
      </button>
      {lightbox}
    </>
  );
};

export default ClickableImage;
