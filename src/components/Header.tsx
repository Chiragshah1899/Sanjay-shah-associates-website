"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { NAV } from "@/lib/site";
import { useEnquiry } from "@/lib/stores";
import { LightSwitch } from "./LightSwitch";

export function Header() {
  const pathname = usePathname();
  const items = useEnquiry();
  const [open, setOpen] = useState(false);
  

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-bg/92 backdrop-blur-[2px]">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center gap-2 px-3 sm:gap-4 sm:px-6 lg:px-10">
        <Link href="/" className="flex min-w-0 shrink items-center gap-2 sm:gap-3" aria-label="Sanjay Shah & Associates, home">
          <Image src="/brand/ssa-logo.png" alt="" width={28} height={31} priority />
          <span className="leading-none">
            <span className="block font-display text-[13px] font-semibold sm:text-[15px]">Sanjay Shah &amp; Associates</span>
            <span className="mt-1 block text-[11px] uppercase tracking-[0.16em] text-muted">Test Fab India</span>
          </span>
        </Link>

        <nav aria-label="Main" className="ml-6 hidden flex-1 lg:block">
          <ul className="flex flex-wrap items-center gap-x-5 text-[14px]">
            {NAV.slice(0, 6).map((n) => {
              const active = pathname === n.href || pathname.startsWith(n.href + "/");
              return (
                <li key={n.href}>
                  <Link
                    href={n.href}
                    aria-current={active ? "page" : undefined}
                    className={`py-2 underline-offset-[6px] hover:underline ${active ? "underline decoration-2" : ""}`}
                  >
                    {n.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="ml-auto flex items-center gap-2 sm:gap-3">
          <div className="hidden sm:block">
            <LightSwitch />
          </div>
          <Link
            href="/enquiry"
            className="flex min-h-10 items-center gap-2 bg-accent px-2.5 text-sm font-semibold text-accent-ink sm:px-3"
          >
            Enquiry
            <span className="tnum min-w-5 rounded-sm bg-accent-ink/15 px-1 text-center" aria-label={`${items.length} items`}>
              {items.length}
            </span>
          </Link>
          <button
            type="button"
            className="min-h-10 border border-line-strong px-2.5 text-sm lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((o) => !o)}
          >
            Menu
          </button>
        </div>
      </div>

      {open && (
        <div id="mobile-menu" className="border-t border-line bg-bg lg:hidden" onClick={(e) => (e.target as HTMLElement).closest("a") && setOpen(false)}>
          <nav aria-label="Mobile" className="mx-auto max-w-[1440px] px-4 py-4 sm:px-6">
            <ul className="grid gap-1">
              {NAV.map((n) => (
                <li key={n.href}>
                  <Link href={n.href} className="block border-b border-line py-3 font-display text-lg">
                    {n.label}
                  </Link>
                </li>
              ))}
            </ul>
            <div className="mt-4 sm:hidden">
              <LightSwitch />
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
