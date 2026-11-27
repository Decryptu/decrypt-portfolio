import type { Metadata } from "next";
import Link from "next/link";
import { lazy, Suspense } from "react";
import { Meteors } from "./components/meteors";

const Particles = lazy(() => import("./components/particles"));
const linkClassName = "underline duration-500 hover:text-zinc-300";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default function Home() {
  return (
    <div className="flex h-screen w-screen flex-col items-center justify-center overflow-hidden bg-linear-to-tl from-black via-zinc-600/20 to-black">
      <div className="animate-fade-left animate-glow hidden h-px w-screen bg-linear-to-r from-zinc-300/0 via-zinc-300/50 to-zinc-300/0 md:block" />
      <Suspense fallback={<div>Loading...</div>}>
        <Particles
          className="animate-fade-in absolute inset-0 -z-10"
          quantity={100}
        />
        <Meteors number={10} />
      </Suspense>
      <h1
        className="animate-title font-display text-edge-outline z-10 cursor-default bg-white bg-clip-text pb-4 text-6xl whitespace-nowrap text-transparent duration-1000 sm:text-8xl md:text-9xl"
        style={{ fontFamily: "var(--font-calsans)" }}
      >
        Decrypt
      </h1>
      <div className="animate-fade-right animate-glow hidden h-px w-screen bg-linear-to-r from-zinc-300/0 via-zinc-300/50 to-zinc-300/0 md:block" />
      <div className="animate-fade-in my-16 text-center">
        <h2 className="mx-8 text-base text-zinc-500 md:mx-32 lg:mx-80">
          Hello, I am Decrypt, an independent designer and full-stack developer
          with 10+ years of experience across graphic design, web design, UI/UX,
          and web/mobile app development. I currently work with{" "}
          <Link
            className={linkClassName}
            href="https://decrypt.im/projects/defillama"
          >
            DefiLlama
          </Link>
          , and have ongoing collaborations with{" "}
          <Link
            className={linkClassName}
            href="https://decrypt.im/projects/cryptoast"
          >
            Cryptoast
          </Link>
          {" and "}
          <Link
            className={linkClassName}
            href="https://decrypt.im/projects/adan"
          >
            Adan
          </Link>
          . I am CTO of{" "}
          <Link
            className={linkClassName}
            href="https://decrypt.im/projects/oak"
          >
            OAK Research
          </Link>{" "}
          and founder of{" "}
          <Link
            className={linkClassName}
            href="https://decrypt.im/projects/pandia"
          >
            PandIA
          </Link>
          ,{" "}
          <Link
            className={linkClassName}
            href="https://decrypt.im/projects/ipotracker"
          >
            IPO Tracker
          </Link>
          ,{" "}
          <Link
            className={linkClassName}
            href="https://decrypt.im/projects/lutincognito"
          >
            Lutincognito
          </Link>
          ,{" "}
          <Link
            className={linkClassName}
            href="https://decrypt.im/projects/pokerestore"
          >
            PokéRestore
          </Link>
          ,{" "}
          <Link
            className={linkClassName}
            href="https://decrypt.im/projects/pokerecomp"
          >
            PokeRecomp
          </Link>
          {" and "}
          <Link
            className={linkClassName}
            href="https://decrypt.im/projects/pokeldn"
          >
            PokeLDN
          </Link>
          .
        </h2>
      </div>
    </div>
  );
}
