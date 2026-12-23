"use client";

import Image from "next/image";
import type React from "react";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { PixelIcon } from "../icons/pixel-icon";
import { DitherImage } from "./dither/dither-image";

interface LightboxProps {
  alt: string;
  onClose: () => void;
  src: string;
}

// A native modal dialog: the browser moves focus in, keeps it there, closes on
// Escape and gives focus back to the image afterwards.
const Lightbox: React.FC<LightboxProps> = ({ alt, onClose, src }) => {
  const ref = useRef<HTMLDialogElement>(null);
  const close = () => ref.current?.close();

  useEffect(() => {
    const dialog = ref.current;
    // Not closed on cleanup: React's dev-only double effect would fire onClose
    // straight away, and unmounting removes the dialog anyway.
    if (!dialog?.open) {
      dialog?.showModal();
    }
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, []);

  return (
    <dialog
      aria-label={`Image preview: ${alt}`}
      className="fixed inset-0 m-0 flex h-dvh max-h-none w-screen max-w-none items-center justify-center bg-transparent p-0 backdrop:bg-black/80 backdrop:backdrop-blur-sm"
      onClose={onClose}
      ref={ref}
    >
      <button
        aria-label="Close"
        className="absolute top-4 right-4 z-20 flex h-9 w-9 cursor-pointer items-center justify-center rounded-md bg-zinc-900/60 text-zinc-400 ring-1 ring-zinc-700/60 backdrop-blur transition-colors hover:bg-zinc-800 hover:text-white"
        onClick={close}
        type="button"
      >
        <PixelIcon name="close" size={16} />
      </button>
      {/* Click anywhere to close; keyboard users have Escape and the button above. */}
      <button
        aria-hidden="true"
        className="absolute inset-0 cursor-zoom-out"
        onClick={close}
        tabIndex={-1}
        type="button"
      />
      <Image
        alt={alt}
        className="pointer-events-none relative z-10 h-auto max-h-[92vh] w-auto max-w-[95vw] object-contain"
        height={1200}
        sizes="100vw"
        src={src}
        unoptimized
        width={1600}
      />
    </dialog>
  );
};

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

  return (
    <>
      <button
        aria-label={`Open image preview: ${alt}`}
        className={`not-prose block cursor-zoom-in overflow-hidden rounded-md border border-zinc-200 p-0 leading-none dark:border-zinc-800${dither ? "" : "mx-auto"}`}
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
      {show &&
        createPortal(
          <Lightbox alt={alt} onClose={() => setShow(false)} src={src} />,
          document.body
        )}
    </>
  );
};

export default ClickableImage;
