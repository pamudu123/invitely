import Link from "next/link";
import { Logo } from "@/components/ui/kit";
import { occasions } from "@/lib/invitation/occasions";
import { SiteNav } from "./SiteNav";

export function SiteHeader() {
  return <SiteNav />;
}

const product = [
  { href: "/templates", label: "Designs" },
  { href: "/print-cards", label: "Printed cards" },
  { href: "/#openings", label: "Openings" },
  { href: "/#features", label: "Features" },
  { href: "/pricing", label: "Pricing" },
];
const yours = [
  { href: "/my", label: "My invitations" },
  { href: "/my?find=1", label: "Find a card with a PIN" },
  { href: "/templates", label: "Create a card" },
];

export function SiteFooter() {
  const groups = [
    { name: "Product", links: product },
    { name: "Occasions", links: occasions.slice(0, 6).map((o) => ({ href: `/templates?occasion=${o.id}`, label: o.plural })) },
    { name: "Your cards", links: yours },
  ];
  return (
    <footer className="border-t border-fg/10 bg-page px-4 pb-10 pt-20 sm:px-6 lg:px-16">
      <div className="mx-auto grid max-w-[82rem] gap-10 lg:grid-cols-[2fr_3fr]">
        <div>
          <Logo size={34} />
          <p className="mt-4 max-w-xs leading-relaxed text-fg-2">
            Personalised digital invitations for weddings, birthdays and every celebration.
          </p>
        </div>
        <nav aria-label="Footer" className="grid grid-cols-2 gap-6 sm:grid-cols-3">
          {groups.map((g) => (
            <div key={g.name}>
              <h2 className="mb-3 font-semibold">{g.name}</h2>
              {g.links.map((l) => (
                <Link key={l.label} href={l.href} className="block w-fit py-1.5 text-sm text-fg-2 underline-offset-4 hover:text-fg hover:underline">{l.label}</Link>
              ))}
            </div>
          ))}
        </nav>
      </div>
      <p className="mx-auto mt-16 max-w-[82rem] border-t border-fg/10 pt-6 text-[0.9rem] font-medium text-fg-2">© Invitely</p>
    </footer>
  );
}
