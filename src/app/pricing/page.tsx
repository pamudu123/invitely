import { ArrowDown, ArrowRight, Printer } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Faq, type FaqItem } from "@/components/site/Faq";
import { PlanCards, PlanFeatures } from "@/components/site/PlanCards";
import { SiteFooter, SiteHeader } from "@/components/site/chrome";
import { personalisableDesigns } from "@/lib/invitation/personalisation";
import { addOns, formatPrice, getPlan, paymentsMode } from "@/lib/plans";
import { DesignServices } from "./DesignServices";
import "@/components/site/frost/frost.css";
import "./pricing.css";

export const metadata: Metadata = {
  title: "Pricing",
  description: "Compare publishing plans, AI photo personalisation, custom invitation design and printed cards.",
};

const mode = paymentsMode();
const free = mode === "off";
const design = getPlan("free");

const pricingFaq: FaqItem[] = [
  {
    q: "When do I pay?",
    a: free
      ? "The publishing plans above show our standard rates. Right now you can design and publish your own invitation for free. Personalisation and custom design are separate paid services."
      : mode === "online"
        ? "Design and preview for free. When you’re ready to publish, choose Essential or Signature on your invitation’s manage page. You pay once, with no recurring fees."
        : "Design and preview for free. You can publish once our team confirms your payment or you apply a valid coupon.",
  },
  {
    q: "Can I send my own design or photos?",
    a: "Yes. Choose “Use my own design” to have our team recreate your photos in a style you like. For a new layout and original artwork, choose “Request a custom design”. Include a link to your images or share them when our team replies. Sending a request is free.",
  },
  {
    q: "Do I pay more for a larger guest list?",
    a: "No. Essential, Signature and Duo include unlimited guests and RSVPs. The price stays the same as your guest list grows.",
  },
  {
    q: "Where do I enter a coupon?",
    a: "Open your saved invitation’s manage page. Under Publishing, find Plan, enter your coupon code and select Apply coupon. The upgrade applies to that invitation.",
  },
  {
    q: "Can I change the date after sending invitations?",
    a: "Yes. Edit the date, time or venue in the studio. Your guests will see the updated details at the same link.",
  },
  {
    q: "Do you offer refunds?",
    a: "If you haven’t shared your published link with guests yet, write to us within 7 days for a full refund.",
  },
];

export default function PricingPage() {
  return (
    <>
      <SiteHeader />
      <main className="pricing">
        <div className="pricing-landscape" aria-hidden="true" />
        <div className="frost-in">
          <header className="pricing-intro">
            <div className="pricing-ornament" aria-hidden="true"><span className="season-mark size-5" /></div>
            <h1>Plans &amp; <em>pricing</em></h1>
            <p>{free
              ? "Publishing is free right now. Use a coupon to unlock premium features."
              : "Pay once per event. Invite as many guests as you like, with no subscription."}</p>
            <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
              <Link href="/templates" className="frost-btn">Start designing free <ArrowRight size={18} /></Link>
              <a href="#design-services" className="frost-quiet bg-page/90">Design services <ArrowDown size={16} /></a>
            </div>
          </header>
          <PlanCards />
          <div className="pricing-design">
            <h2>{formatPrice(design)} design studio</h2>
            <PlanFeatures plan={design} />
          </div>
        </div>

        <DesignServices designs={personalisableDesigns} />

        {addOns.map((extra) => (
          <section key={extra.id} className="frost-in pricing-print">
            <div>
              <Printer aria-hidden="true" />
              <h2>{extra.name} <em>${extra.usd} <small>per design</small></em></h2>
            </div>
            <div>
              <p>{extra.description}</p>
              <Link href="/print-cards" className="frost-link">Explore printed cards <ArrowRight size={17} /></Link>
            </div>
          </section>
        ))}

        <section className="frost-section frost-in frost-faq">
          <div>
            <h2 className="frost-h2">Pricing <em>questions</em></h2>
            <Link href="/my" className="frost-link">Open my invitations <ArrowRight size={17} /></Link>
          </div>
          <Faq items={pricingFaq} />
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
