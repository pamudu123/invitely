"use client";

import Link, { useLinkStatus } from "next/link";
import { ChevronDown } from "lucide-react";

export interface TabItem {
  id: string;
  label: string;
  href: string;
  count?: number;
}

function Pending() {
  const { pending } = useLinkStatus();
  return (
    <span
      aria-hidden
      className={`absolute right-1 top-2.5 size-1.5 rounded-full bg-brand transition-opacity duration-300 ${pending ? "animate-pulse opacity-100" : "opacity-0"}`}
    />
  );
}

/** Keep the current section visible even when opened from More or a bookmark. */
export function TabBar({ tabs, active, primary }: { tabs: TabItem[]; active: string; primary: string[] }) {
  const visible = primary.includes(active) ? primary : [...primary.slice(0, 2), active];
  const more = tabs.filter((tab) => !visible.includes(tab.id));

  return (
    <nav aria-label="Invitation sections" className="flex items-center gap-1 border-b border-fg/15 sm:gap-3">
      {visible.map((id) => {
        const tab = tabs.find((item) => item.id === id);
        if (!tab) return null;
        return (
          <Link
            key={id}
            href={tab.href}
            scroll={tab.href.includes("?tab=") ? false : undefined}
            aria-current={active === id ? "page" : undefined}
            className="relative flex min-h-12 items-center gap-2 border-b-2 border-transparent px-1.5 text-sm text-fg/85 hover:text-brand aria-[current=page]:border-brand aria-[current=page]:font-semibold aria-[current=page]:text-brand sm:px-3.5 sm:text-base"
          >
            {tab.label}
            {typeof tab.count === "number" && (
              <span className="hidden rounded-full bg-fg/8 px-2 py-1 font-mono text-xs leading-none sm:block">{tab.count}</span>
            )}
            <Pending />
          </Link>
        );
      })}
      <details key={active} className="group relative ml-auto" onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) event.currentTarget.open = false;
      }} onKeyDown={(event) => {
        if (event.key === "Escape") {
          event.currentTarget.open = false;
          event.currentTarget.querySelector("summary")?.focus();
        }
      }}>
        <summary className="flex min-h-12 cursor-pointer list-none items-center gap-1 text-sm font-medium hover:text-brand sm:px-3 [&::-webkit-details-marker]:hidden">
          More <ChevronDown size={15} aria-hidden className="group-open:rotate-180" />
        </summary>
        <div className="absolute right-0 z-20 mt-2 grid w-52 rounded-2xl border border-fg/15 bg-page-2 p-2 shadow-lg">
          {more.map((tab) => (
            <Link key={tab.id} href={tab.href} className="flex min-h-11 items-center rounded-xl px-3 text-sm hover:bg-brand/10 focus-visible:bg-brand/10">
              {tab.label}
            </Link>
          ))}
        </div>
      </details>
    </nav>
  );
}
