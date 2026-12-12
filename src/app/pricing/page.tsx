import type { Metadata } from "next";
import Link from "next/link";
import { Faq, type FaqItem } from "@/components/site/Faq";
import { PlanCards } from "@/components/site/PlanCards";
import { SiteFooter, SiteHeader } from "@/components/site/chrome";
import { addOns } from "@/lib/plans";

export const metadata: Metadata = {
  title: "Pricing",
  description: "Design your invitation free. Pay once per event to publish. No subscription and no charge per guest.",
};

const pricingFaq: FaqItem[] = [
  {
    q: "Is it really one payment?",
    a: "Yes. You pay once for each event you publish. There is no monthly fee and no charge per guest, however many people you invite.",
  },
  {
    q: "How do I pay?",
    a: "Payments are not switched on yet, so publishing is free for now. If you were given a coupon, enter it on your card's manage page to unlock the paid features.",
  },
  {
    q: "Can I upgrade later?",
    a: "Yes. Start on Essential and move to Signature when you want personal guest links. You only pay the difference.",
  },
  {
    q: "What if my date changes?",
    a: "Change it in the studio as often as you need. Your link stays the same and every guest sees the new details.",
  },
  {
    q: "Do you offer refunds?",
    a: "If you have not shared your published link with guests yet, write to us within 7 days and we will refund you in full.",
  },
];

export default function PricingPage() {
  return (
    <>
      <SiteHeader />
      <main className="frost-page">
        <header className="frost-in frost-page-head">
          <h1>Design free. Pay once to publish.</h1>
          <p className="frost-lede">
            Build your whole invitation and preview it on your phone before you spend anything. One payment per event,
            with unlimited guests.
          </p>
        </header>
        <div className="frost-in">
          <PlanCards />
        </div>
        <section className="frost-section frost-band frost-section-gap">
          <div className="frost-in">
            <h2 className="frost-h2 frost-head">Optional extras</h2>
            {addOns.map((a) => (
              <div key={a.id} className="frost-extra">
                <div>
                  <h3>{a.name}</h3>
                  <p>{a.description}</p>
                </div>
                <div className="frost-extra-price">
                  <b>${a.usd}</b>
                  <small>per design</small>
                  <Link href="/print-cards" className="frost-quiet">See the card shapes</Link>
                </div>
              </div>
            ))}
          </div>
        </section>
        <section className="frost-section">
          <div className="frost-in frost-faq">
            <h2 className="frost-h2">About paying.</h2>
            <Faq items={pricingFaq} />
          </div>
        </section>
        <section className="frost-close">
          <div className="frost-in">
            <h2 className="frost-h2">See your names on it first.</h2>
            <p className="frost-lede">Choose a design and start customising. It takes less than a minute to see your own invitation.</p>
            <Link href="/templates" className="frost-btn">Browse the designs</Link>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
