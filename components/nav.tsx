"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const LINKS = [
  { href: "/work", label: "work" },
  { href: "/writing", label: "writing" },
  { href: "/travel", label: "travel" },
  { href: "/about", label: "about" },
];

export function Nav() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-50 border-b border-rule bg-background/80 backdrop-blur-md">
      <nav className="mx-auto flex max-w-5xl items-center justify-between px-5 py-3.5 sm:px-8">
        <Link
          href="/"
          className="text-xs font-bold tracking-[0.22em] transition-colors hover:text-brand"
        >
          {/* Four nav items plus the full name won't fit at 320px. */}
          <span className="sm:hidden">J.T</span>
          <span className="hidden sm:inline">JOHN&nbsp;THARIAN</span>
        </Link>

        <ul className="flex items-center gap-3.5 text-xs sm:gap-6">
          {LINKS.map(({ href, label }) => {
            const active = pathname === href || pathname.startsWith(`${href}/`);
            return (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "transition-colors hover:text-brand",
                    active ? "text-brand" : "text-dim",
                  )}
                >
                  {active && <span aria-hidden>/</span>}
                  {label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </header>
  );
}
