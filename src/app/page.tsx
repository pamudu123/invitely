import { ArrowRight, ArrowUpRight, BriefcaseBusiness, CalendarHeart, GraduationCap, Heart, House, MailOpen, PartyPopper, Plus, Sparkles } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Faq } from "@/components/site/Faq";
import { planSummary } from "@/components/site/PlanCards";
import { MoreOccasions } from "@/components/site/MoreOccasions";
import { SiteFooter, SiteHeader } from "@/components/site/chrome";
import { FrostHero } from "@/components/site/frost/Hero";
import { FrostOpenings } from "@/components/site/frost/Openings";
import { PrintedRow, ShowcaseRail } from "@/components/site/season/Showcase";
import { getOccasion, occasions } from "@/lib/invitation/occasions";
import { templates } from "@/lib/invitation/templates";
import { formatPrice, getPlan, paymentsMode } from "@/lib/plans";
import "@/components/site/frost/frost.css";
import "@/components/site/home.css";

const featured = [
  { id: "wedding", position: "0% 0%" },
  { id: "birthday", position: "100% 0%" },
  { id: "engagement", position: "0% 100%" },
  { id: "baby-shower", position: "100% 100%" },
] as const;

const shortcuts = [
  { id: "anniversary", icon: Heart },
  { id: "homecoming", icon: PartyPopper },
  { id: "graduation", icon: GraduationCap },
  { id: "housewarming", icon: House },
  { id: "corporate", icon: BriefcaseBusiness },
] as const;

const remaining = occasions.filter(({ id }) =>
  !featured.some((item) => item.id === id) &&
  !shortcuts.some((item) => item.id === id) &&
  templates.some((item) => item.occasion === id || item.alsoFor.includes(id))
);

const steps = [
  { title: "Choose a design", text: "Try a few invitations and see each one as your guests will." },
  { title: "Make it yours", text: "Add your names, photos and plans. See every change as you make it." },
  { title: "Send your invitation", text: "Share a link by WhatsApp, text or email and watch the replies come in." },
];

const features = [
  { icon: MailOpen, title: "Before the day", text: "Welcome guests with music and a live countdown. Collect RSVPs and meal choices in one place, then export your guest list." },
  { icon: CalendarHeart, title: "On the day", text: "Guests can open directions and check the schedule on their phones. Signature adds live updates on what’s next and QR check-in at the door." },
  { icon: Sparkles, title: "After the celebration", text: "With Signature, the same link becomes a keepsake with your thank you note, photos and your guests’ wishes. It never expires." },
];

export default function Home() {
  const free = paymentsMode() === "off";
  return (
    <>
      <SiteHeader />
      <main className="home overflow-x-clip">
        <FrostHero />

        <section className="frost-in home-occasions" aria-labelledby="occasion-heading">
          <div className="home-row">
            <h2 id="occasion-heading" className="home-title">Browse by <em>occasion</em></h2>
            <Link href="/templates" className="home-link">View all designs <ArrowRight /></Link>
          </div>
          <ul>
            {featured.map(({ id, position }) => (
              <li key={id}>
                <Link href={`/templates?occasion=${id}`}>
                  <span className="occasion-image" style={{ backgroundPosition: position }} />
                  <span className="occasion-label">{getOccasion(id).plural}<ArrowUpRight /></span>
                </Link>
              </li>
            ))}
          </ul>
          <nav className="occasion-shortcuts" aria-label="More occasions">
            {shortcuts.map(({ id, icon: Icon }) => (
              <Link key={id} href={`/templates?occasion=${id}`}>
                <Icon aria-hidden="true" />{getOccasion(id).plural}
              </Link>
            ))}
            <MoreOccasions count={remaining.length}>
              {remaining.map(({ id, plural }) => (
                <Link key={id} href={`/templates?occasion=${id}`}>{plural}</Link>
              ))}
            </MoreOccasions>
          </nav>
        </section>

        <section id="how-it-works" className="home-section home-steps">
          <div className="frost-in">
            <p className="home-caption">How it works</p>
            <h2 className="home-title">From first look to <em>first reply</em></h2>
            <ol>
              {steps.map((step, index) => (
                <li key={step.title}>
                  <div className="step-art" aria-hidden="true" style={{ backgroundPosition: `${index * 50}% center` }} />
                  <h3><span aria-hidden="true">0{index + 1}</span>{step.title}</h3>
                  <p>{step.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <FrostOpenings />
        <ShowcaseRail />

        <section id="features" className="home-features">
          <div className="frost-in home-pair">
            <div className="home-copy">
              <p className="home-caption">Guest experience</p>
              <h2 className="home-title">One link for <em>every moment</em></h2>
              {features.map(({ icon: Icon, title, text }, index) => (
                <details key={title} name="moments" open={index === 0}>
                  <summary><Icon />{title}<Plus /></summary>
                  <p>{text}</p>
                </details>
              ))}
            </div>
            <div className="home-table">
              <Image src="/collection/table.webp" fill alt="" sizes="(max-width: 760px) 100vw, 50vw" className="object-cover" />
            </div>
          </div>
        </section>

        <section className="frost-in home-section home-pair home-print">
          <PrintedRow />
          <div className="home-copy">
            <p className="home-caption">Printed invitations</p>
            <h2 className="home-title">Something <em>to hold</em></h2>
            <p>Pair your digital invitation with a printed card in the same colours and lettering. A QR code on the back takes guests straight to your invitation.</p>
            <p>Choose a shape and download a print-ready PDF for your local print shop.</p>
            <Link href="/print-cards" className="home-link">Explore printed cards <ArrowRight /></Link>
          </div>
        </section>

        <section className="home-section home-plans">
          <div className="frost-in home-pair">
            <div className="home-copy">
              <p className="home-caption">Plans &amp; pricing</p>
              <h2 className="home-title">Start designing <em>for free</em></h2>
              <p>{free
                ? "Publishing is currently free. These are our standard prices. A coupon unlocks premium features."
                : "Preview every detail before you pay. One payment covers your event, however many guests you invite."}</p>
              <Link href="/pricing" className="home-link">Compare all plans <ArrowRight /></Link>
            </div>
            <ul>
              {["essential", "signature", "duo"].map((id) => {
                const plan = getPlan(id);
                return (
                  <li key={id}>
                    <div>
                      <h3>{plan.name}</h3>
                      <p>{planSummary(plan)}</p>
                    </div>
                    <span>{formatPrice(plan)}</span>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>

        <section className="frost-in home-section home-questions">
          <div>
            <p className="home-caption">FAQs</p>
            <h2 className="home-title">Good to <em>know</em></h2>
          </div>
          <Faq />
        </section>

        <section className="home-finale">
          <div className="frost-in">
            <h2 className="home-title">Make it <em>yours</em></h2>
            <p>See your names on a design you love. No account needed.</p>
            <Link href="/templates" className="frost-btn">Start designing free <ArrowRight size={18} /></Link>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
