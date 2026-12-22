"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, useState, type KeyboardEvent } from "react";
import { Menu, X } from "lucide-react";
import clsx from "clsx";

const NAV_LINKS = [
  { href: "/reading", label: "Reading" },
  { href: "/compatibility", label: "Compatibility" },
  { href: "/forecast", label: "Forecast" },
  { href: "/angel-numbers", label: "Angel numbers" },
  { href: "/numbers", label: "Numbers" },
  { href: "/about", label: "Method" },
];

export function Wordmark({ onClick }: { onClick?: () => void }) {
  return (
    <Link href="/" className="font-display text-[2.5rem] font-bold leading-none text-bone-50" onClick={onClick}>
      Numen
    </Link>
  );
}

export function Navbar() {
  const pathname = usePathname();
  // The sheet remembers the route it was opened on, so it is open only while
  // that route is still current. Any navigation (link tap, back/forward) closes
  // it without needing an effect that writes state on route change.
  const [openedAt, setOpenedAt] = useState<string | null>(null);
  const open = openedAt === pathname;
  const setOpen = (next: boolean) => setOpenedAt(next ? pathname : null);

  const toggle = useRef<HTMLButtonElement>(null);
  function onKeyDown(e: KeyboardEvent) {
    if (e.key !== "Escape" || !open) return;
    setOpen(false);
    toggle.current?.focus();
  }

  return (
    <header onKeyDown={onKeyDown} className="ground-day bg-transparent! absolute inset-x-0 top-0 z-50">
      <nav className="container-page flex h-16 lg:h-20 items-center justify-between gap-6">
        <Wordmark />

        <div className="hidden items-center gap-7 lg:flex">
          {NAV_LINKS.map((link) => {
            const active = pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={clsx(
                  "border-b-2 py-1 transition-colors",
                  active
                    ? "border-gold-300 text-bone-50"
                    : "border-transparent text-bone-200 hover:text-gold-200",
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </div>

        <button
          ref={toggle}
          type="button"
          className="-mr-2.5 flex h-11 w-11 items-center justify-center text-bone-50 lg:hidden"
          onClick={() => setOpen(!open)}
          aria-label="Toggle menu"
          aria-expanded={open}
        >
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </nav>

      {open && (
        <div className="absolute inset-x-0 bg-day-900 lg:hidden">
          <div className="container-page py-3">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                aria-current={pathname.startsWith(link.href) ? "page" : undefined}
                className={clsx(
                  "block py-2.5 text-2xl",
                  pathname.startsWith(link.href) ? "text-gold-200" : "text-bone-100",
                )}
              >
                {link.label}
              </Link>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}
