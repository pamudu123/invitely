import Link from "next/link";
import { ButtonLink, Logo } from "@/components/ui/kit";
import { occasions } from "@/lib/invitation/occasions";
import { SiteNav } from "./SiteNav";

export function SiteHeader() {
  return <SiteNav account={<ButtonLink href="/my" variant="ghost" size="sm">My cards</ButtonLink>} />;
}

const product = [
  { href: "/templates", label: "Designs" },
  { href: "/print-cards", label: "Printed cards" },
  { href: "/#openings", label: "Openings" },
  { href: "/#features", label: "Features" },
  { href: "/pricing", label: "Pricing" },
];
const yours = [
  { href: "/my", label: "My cards" },
  { href: "/my", label: "Find a card with a PIN" },
  { href: "/templates", label: "Create a card" },
];

/** A colophon: the wordmark and one line, then each group of links as one line of its own */
export function SiteFooter() {
  const groups = [
    { name: "Product", links: product },
    { name: "Occasions", links: occasions.slice(0, 6).map((o) => ({ href: `/templates?occasion=${o.id}`, label: o.plural })) },
    { name: "Your cards", links: yours },
  ];
  return (
    <footer className="border-t border-fg/10 bg-page px-4 pb-10 pt-20 sm:px-6 lg:px-16">
      <div className="mx-auto grid max-w-[82rem] gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div>
          <Logo size={28} />
          <p className="mt-5 max-w-sm text-[1.06rem] font-medium leading-relaxed text-fg-2">
            Living digital invitations that open like a ceremony. Made for celebrations everywhere.
          </p>
        </div>
        <nav aria-label="Footer" className="grid gap-6">
          {groups.map((g) => (
            <p key={g.name} className="text-[0.98rem] leading-loose">
              <b className="mr-3 font-bold">{g.name}</b>
              {g.links.map((l, i) => (
                <span key={l.label}>
                  <Link href={l.href} className="whitespace-nowrap font-medium text-fg-2 underline-offset-4 hover:text-fg hover:underline focus-visible:outline-2 focus-visible:outline-brand">{l.label}</Link>
                  {i < g.links.length - 1 ? <span className="px-2 text-fg/30" aria-hidden="true">/</span> : null}
                </span>
              ))}
            </p>
          ))}
        </nav>
      </div>
      <p className="mx-auto mt-16 max-w-[82rem] border-t border-fg/10 pt-6 text-[0.9rem] font-medium text-fg-2">© Invitely</p>
    </footer>
  );
}
