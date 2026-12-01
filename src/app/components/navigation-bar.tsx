"use client";

import {
  ArrowUpRight,
  BriefcaseBusiness,
  Contact,
  Ellipsis,
  Home,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

const navItems = [
  { Icon: Home, label: "Home", path: "/" },
  { Icon: BriefcaseBusiness, label: "Projects", path: "/projects" },
  { Icon: Contact, label: "Contact", path: "/contact" },
] as const;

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
  "group relative flex h-8 w-8 items-center justify-center rounded-md transition-colors hover:bg-zinc-700/75";

// Tooltip shown on hover for mouse users only (no sticky tooltips on touch).
const Tooltip = ({ label }: { label: string }) => (
  <span className="pointer-events-none absolute -top-10 left-1/2 hidden -translate-x-1/2 rounded bg-zinc-800 px-2 py-1 text-xs whitespace-nowrap text-zinc-50 opacity-0 shadow-lg transition-opacity [@media(hover:hover)]:block [@media(hover:hover)]:group-hover:opacity-100">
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
      <div className="rounded-lg bg-gradient-to-br from-zinc-500 from-0% to-zinc-800 to-50% p-px shadow-lg">
        <div className="flex items-center space-x-2 rounded-lg bg-zinc-800 p-1">
          {navItems.map(({ path, Icon, label }) => {
            const active = isActive(pathname, path);
            return (
              <Link
                aria-current={active ? "page" : undefined}
                aria-label={label}
                className={`${itemClassName} ${active ? "bg-zinc-700/75" : ""}`}
                href={path}
                key={path}
              >
                <Icon
                  className={`h-6 w-6 ${active ? "stroke-zinc-200" : "stroke-zinc-50"}`}
                  strokeWidth={1.25}
                />
                <Tooltip label={label} />
              </Link>
            );
          })}
          <div className="h-6 w-px bg-zinc-400" />
          <button
            aria-expanded={isMenuOpen}
            aria-haspopup="menu"
            aria-label="More"
            className={itemClassName}
            onClick={() => setMenuOpen((open) => !open)}
            ref={toggleRef}
            type="button"
          >
            <Ellipsis className="h-6 w-6 stroke-zinc-50" strokeWidth={1.5} />
            {isMenuOpen ? null : <Tooltip label="More" />}
          </button>
        </div>
      </div>

      {isMenuOpen && (
        <div className="absolute bottom-14 left-1/2 translate-x-6 shadow-lg">
          <div className="rounded-lg bg-gradient-to-br from-zinc-600 from-0% to-zinc-800 to-35% p-px">
            <div
              className="rounded-lg bg-zinc-800 py-2 text-zinc-50"
              ref={menuRef}
              role="menu"
            >
              {externalLinks.map(({ href, label }) => (
                <a
                  className="mx-2 flex items-center justify-center rounded-md px-2 py-2 transition-colors hover:bg-zinc-700/75"
                  href={href}
                  key={href}
                  rel="noopener noreferrer"
                  role="menuitem"
                  target="_blank"
                >
                  {label}
                  <ArrowUpRight className="ml-1 h-4 w-4" strokeWidth={1.25} />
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
