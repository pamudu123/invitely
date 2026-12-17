import type { Metadata } from "next";
import Link from "next/link";
import { Faq, type FaqItem } from "@/components/site/Faq";
import { PlanCards } from "@/components/site/PlanCards";
import { SiteFooter, SiteHeader } from "@/components/site/chrome";
import { addOns, paymentsMode } from "@/lib/plans";

export const metadata: Metadata = {
  title: "Pricing",
  description: "Design your invitation for free and compare publishing plans, guest features and printed card options.",
};

const mode = paymentsMode();
const free = mode === "off";
const pricingFaq: FaqItem[] = [
  {
    q: "When do I pay?",
    a: free
      ? "You can design and publish for free right now. If you have a coupon, enter it on your card’s manage page to unlock the features of that plan."
      : mode === "online"
        ? "Choose Essential or Signature from your card’s manage page when you’re ready to publish. You pay once, with no recurring fees."
        : "You can design and preview for free. Publishing requires payment confirmation from our team or a valid coupon.",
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
        <div className="frost-in frost-pricing">
          <header className="frost-page-head">
            <h1>Plans and <em>pricing</em></h1>
            <p className="frost-lede">
              {free
                ? "You can publish for free right now. A coupon unlocks premium features. The prices shown are our standard rates in USD."
                : "Design and preview for free. Pay once per event when you publish, with no charge per guest. Prices are in USD."}
            </p>
            <Link href="/templates" className="frost-btn">Start designing free</Link>
          </header>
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
            <h2 className="frost-h2">Pricing questions</h2>
            <Faq items={pricingFaq} />
          </div>
        </section>
        <section className="frost-close">
          <div className="frost-in">
            <h2 className="frost-h2">Make it yours</h2>
            <p className="frost-lede">Preview your invitation with your own names, date and venue.</p>
            <Link href="/templates" className="frost-btn">Browse the designs</Link>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
