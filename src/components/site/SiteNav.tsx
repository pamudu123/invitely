"use client";

import { ArrowUpRight, Menu, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { ButtonLink, Logo } from "@/components/ui/kit";

const links = [
  { href: "/templates", label: "Designs" },
  { href: "/#how-it-works", label: "How it works" },
  { href: "/print-cards", label: "Printed cards" },
  { href: "/pricing", label: "Pricing" },
];

export function SiteNav({ account }: { account: ReactNode }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [open]);

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-50 border-b border-fg/10 bg-page">
        <div className="mx-auto flex h-[4.5rem] max-w-[90rem] items-center justify-between gap-2 px-4 sm:px-6 lg:px-[min(6vw,88px)]">
          <Link href="/" aria-label="Invitely home" className="text-fg" onClick={() => setOpen(false)}>
            <Logo size={36} />
          </Link>
          <nav className="hidden items-center gap-6 whitespace-nowrap lg:flex xl:gap-10" aria-label="Main">
            {links.map((l) => (
              <Link key={l.href} href={l.href} className="text-[0.95rem] font-medium text-fg transition-colors hover:text-brand focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand">
                {l.label}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-1 sm:gap-2">
            <div className="hidden sm:block">{account}</div>
            <ButtonLink href="/templates" onClick={() => setOpen(false)} size="md" className="max-sm:h-10 max-sm:px-4 max-sm:text-[.8rem]">
              <span className="max-sm:hidden">Create invitation</span><span className="sm:hidden">Create</span>
              <ArrowUpRight size={16} aria-hidden="true" />
            </ButtonLink>
            <button
              type="button"
              className="flex h-11 w-11 items-center justify-center rounded-full text-fg lg:hidden"
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              onClick={() => setOpen((v) => !v)}
            >
              {open ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
      </header>

      {open ? (
        <div className="fixed inset-0 z-40 flex flex-col overflow-y-auto bg-page px-6 pb-8 pt-24 lg:hidden">
          <nav className="flex flex-col" aria-label="Mobile">
            {links.map((l, i) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className="display animate-fade-up border-b border-fg/10 py-5 text-4xl"
                style={{ animationDelay: `${i * 60}ms` }}
              >
                {l.label}
              </Link>
            ))}
          </nav>
          <div className="mt-auto grid gap-3" onClick={() => setOpen(false)}>
            <ButtonLink href="/templates" size="lg">Create invitation</ButtonLink>
            <div className="flex justify-center">{account}</div>
          </div>
        </div>
      ) : null}
    </>
  );
}
