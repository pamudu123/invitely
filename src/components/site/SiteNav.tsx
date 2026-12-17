"use client";

import { ArrowUpRight, Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Fragment, useEffect, useState, type ReactNode } from "react";
import { ButtonLink, Logo } from "@/components/ui/kit";

const links = [
  { href: "/templates", label: "Designs" },
  { href: "/print-cards", label: "Printed cards" },
];

export function SiteNav({ account }: { account: ReactNode }) {
  const pathname = usePathname();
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
          <nav className="hidden items-center gap-1 whitespace-nowrap lg:flex xl:absolute xl:left-1/2 xl:-translate-x-1/2" aria-label="Main">
            {links.map(({ href, label }, i) => (
              <Fragment key={href}>
                {i > 0 && (
                  <span aria-hidden="true" className="flex items-center gap-2 text-[#a4834b]">
                    <span className="h-px w-4 bg-linear-to-r from-transparent to-current xl:w-6" />
                    <span className="season-mark size-4" />
                    <span className="h-px w-4 bg-linear-to-l from-transparent to-current xl:w-6" />
                  </span>
                )}
                <Link
                  href={href}
                  aria-current={pathname === href ? "page" : undefined}
                  className="flex h-11 items-center rounded-full px-4 font-semibold text-fg transition-colors hover:bg-brand/7 hover:text-brand focus-visible:outline-2 focus-visible:outline-brand aria-[current=page]:bg-brand/10 aria-[current=page]:text-brand"
                >
                  {label}
                </Link>
              </Fragment>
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
            {links.map(({ href, label }, i) => (
              <Link
                key={href}
                href={href}
                aria-current={pathname === href ? "page" : undefined}
                onClick={() => setOpen(false)}
                className="display border-b border-fg/10 py-5 text-3xl motion-safe:animate-fade-up aria-[current=page]:text-brand"
                style={{ animationDelay: `${i * 60}ms` }}
              >
                {label}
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
