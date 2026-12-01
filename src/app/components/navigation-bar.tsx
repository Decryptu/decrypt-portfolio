"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { PixelIconName } from "../icons/pixel-icon";
import { PixelIcon } from "../icons/pixel-icon";

const navItems: { icon: PixelIconName; label: string; path: string }[] = [
  { icon: "home", label: "Home", path: "/" },
  { icon: "briefcase", label: "Projects", path: "/projects" },
  { icon: "contact", label: "Contact", path: "/contact" },
];

const externalLinks = [
  { href: "https://twitter.com/DecryptTV", label: "Twitter" },
  { href: "https://github.com/Decryptu", label: "GitHub" },
  { href: "https://dribbble.com/Decrypt", label: "Dribbble" },
] as const;

// "/" only matches the homepage; other items also match their sub-routes,
// so /projects/oak keeps "Projects" active.
const isActive = (pathname: string, path: string) =>
  path === "/"
    ? pathname === "/"
    : pathname === path || pathname.startsWith(`${path}/`);

const itemClassName =
  "group relative flex h-9 w-9 items-center justify-center rounded-md text-zinc-400 transition-colors hover:bg-zinc-800 hover:text-zinc-50";

// Tooltip shown on hover for mouse users only (no sticky tooltips on touch).
const Tooltip = ({ label }: { label: string }) => (
  <span className="pointer-events-none absolute -top-10 left-1/2 hidden -translate-x-1/2 rounded-sm border border-zinc-700 bg-zinc-900 px-2 py-1 font-mono text-[11px] whitespace-nowrap text-zinc-100 opacity-0 shadow-lg transition-opacity duration-150 [@media(hover:hover)]:block [@media(hover:hover)]:group-hover:opacity-100">
    {label}
  </span>
);

const NavigationBar = () => {
  const pathname = usePathname() ?? "/";
  const [isMenuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  // Close the menu whenever the route changes.
  // biome-ignore lint/correctness/useExhaustiveDependencies: pathname is the trigger, not a value read inside.
  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!isMenuOpen) {
      return;
    }
    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (
        !(
          menuRef.current?.contains(target) ||
          toggleRef.current?.contains(target)
        )
      ) {
        setMenuOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
      }
    };
    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isMenuOpen]);

  return (
    <nav
      aria-label="Main"
      className="animate-fade-in fixed inset-x-0 bottom-4 flex items-center justify-center"
      style={{ zIndex: 1000 }}
    >
      <div className="rounded-lg border border-zinc-700/80 bg-zinc-950/90 p-1 shadow-[0_8px_32px_rgba(0,0,0,0.6)] backdrop-blur-md">
        <div className="flex items-center gap-1">
          {navItems.map(({ path, icon, label }) => {
            const active = isActive(pathname, path);
            return (
              <Link
                aria-current={active ? "page" : undefined}
                aria-label={label}
                className={`${itemClassName} ${active ? "bg-dither-50 text-zinc-50 ring-1 ring-zinc-600" : ""}`}
                href={path}
                key={path}
              >
                <PixelIcon name={icon} size={20} />
                <Tooltip label={label} />
              </Link>
            );
          })}
          <div className="bg-dither-50 mx-1 h-5 w-0.5" />
          <button
            aria-expanded={isMenuOpen}
            aria-haspopup="menu"
            aria-label="More"
            className={itemClassName}
            onClick={() => setMenuOpen((open) => !open)}
            ref={toggleRef}
            type="button"
          >
            <PixelIcon name="more-horizontal" size={20} />
            {isMenuOpen ? null : <Tooltip label="More" />}
          </button>
        </div>
      </div>

      {isMenuOpen && (
        <div className="absolute bottom-16 left-1/2 translate-x-6">
          <div className="rounded-lg border border-zinc-700/80 bg-zinc-950/95 shadow-[0_8px_32px_rgba(0,0,0,0.6)] backdrop-blur-md">
            <div className="py-1 text-zinc-300" ref={menuRef} role="menu">
              {externalLinks.map(({ href, label }) => (
                <a
                  className="mx-1 flex items-center justify-between gap-6 rounded-md px-3 py-2 font-mono text-xs transition-colors hover:bg-zinc-800 hover:text-white"
                  href={href}
                  key={href}
                  rel="noopener noreferrer"
                  role="menuitem"
                  target="_blank"
                >
                  {label}
                  <PixelIcon name="arrow-up-right" size={14} />
                </a>
              ))}
            </div>
          </div>
        </div>
      )}
    </nav>
  );
};

export default NavigationBar;
