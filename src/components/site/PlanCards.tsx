import { Check } from "lucide-react";
import { formatPrice, getPlan, type PlanDef } from "@/lib/plans";

export function planSummary(plan: PlanDef) {
  switch (plan.id) {
    case "essential": return "One invitation with unlimited guests and RSVPs";
    case "signature": return "Personal links, QR check-in and a lasting keepsake";
    case "duo": return "Two Signature invitations with separate guest lists";
    case "atelier": return "A custom invitation created by our designers";
    default: return plan.tagline;
  }
}

export const publishingPlans = [getPlan("essential"), getPlan("signature"), getPlan("duo")];
const signaturePrice = getPlan("signature").usd;
const duoPrice = getPlan("duo").usd;
const saving = signaturePrice !== null && duoPrice !== null ? 2 * signaturePrice - duoPrice : 0;

export function PlanFeatures({ plan }: { plan: PlanDef }) {
  return (
    <ul>
      {plan.features.map((feature) => (
        <li key={feature}><Check aria-hidden="true" size={17} />{feature}</li>
      ))}
    </ul>
  );
}

export function PlanCards() {
  return (
    <section className="pricing-plans" aria-label="Publishing plans">
      {publishingPlans.map((plan) => (
        <article key={plan.id} data-plan={plan.id} className={plan.highlight ? "featured" : undefined}>
          {plan.highlight && (
            <span className="pricing-pick"><span aria-hidden="true" className="season-mark size-4" />Recommended</span>
          )}
          <header>
            <h2>{plan.name}</h2>
            <p><strong>{formatPrice(plan)}</strong> USD {plan.id === "duo" ? "for 2 events" : "per event"}</p>
          </header>
          <PlanFeatures plan={plan} />
          {plan.id === "duo" && saving > 0 && (
            <p className="pricing-saving">Save ${saving} compared with two separate Signature invitations.</p>
          )}
        </article>
      ))}
    </section>
  );
}
