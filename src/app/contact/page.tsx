// app/contact/page.tsx
"use client";
import Link from "next/link";
import type { ReactElement } from "react";
import { Card } from "../components/card";
import { PixelIcon } from "../icons/pixel-icon";

// Define a proper interface for the social links with strict typing
interface SocialLinkProps {
  readonly handle: string;
  readonly href: string;
  readonly icon: ReactElement;
  readonly label: string;
}

const socials: readonly SocialLinkProps[] = [
  {
    handle: "@DecryptTV",
    href: "https://x.com/decrypttv",
    icon: <PixelIcon name="x" size={22} />,
    label: "X (Twitter)",
  },
  {
    handle: "louis.vicomte@proton.me",
    href: "mailto:louis.vicomte@protonmail.com",
    icon: <PixelIcon name="mail" size={22} />,
    label: "Email",
  },
  {
    handle: "Decryptu",
    href: "https://github.com/Decryptu",
    icon: <PixelIcon name="github" size={22} />,
    label: "GitHub",
  },
] as const;

const containerClasses =
  "px-4 py-10 flex flex-col items-center gap-4 duration-700 group md:gap-8 md:py-24 lg:pb-48 lg:px-6" as const;
const iconContainerClasses =
  "relative z-10 flex items-center justify-center w-14 h-14 duration-300 border rounded-md text-zinc-300 group-hover:text-white bg-zinc-950 border-zinc-700 group-hover:border-zinc-300 group-hover:bg-dither-50" as const;
const handleClasses =
  "text-xl whitespace-nowrap duration-150 xl:text-2xl text-zinc-200 group-hover:text-white font-display text-center" as const;
const labelClasses =
  "mt-3 font-mono text-[11px] text-center duration-300 text-zinc-500 group-hover:text-zinc-300" as const;

const SocialLink = ({
  icon,
  href,
  handle,
  label,
}: SocialLinkProps): ReactElement => (
  <Card>
    <Link className="relative" href={href} target="_blank">
      <div className={containerClasses}>
        <span
          aria-hidden="true"
          className="bg-dither-50 absolute h-2/3 w-0.5 [mask-image:linear-gradient(black,transparent)]"
        />
        <span className={iconContainerClasses}>{icon}</span>
        <div className="z-10 flex flex-col items-center">
          <span className={handleClasses}>{handle}</span>
          <span className={labelClasses}>{label}</span>
        </div>
      </div>
    </Link>
  </Card>
);

export default function ContactPage(): ReactElement {
  return (
    <div className="relative">
      <h1 className="sr-only">Contact</h1>
      <div className="relative container mx-auto flex min-h-screen items-center justify-center px-4 pb-24">
        <div className="mx-auto mt-16 grid w-full max-w-6xl grid-cols-1 gap-4 sm:mt-0 lg:grid-cols-3 lg:gap-6">
          {socials.map((social) => (
            <SocialLink key={social.handle} {...social} />
          ))}
        </div>
      </div>
    </div>
  );
}
