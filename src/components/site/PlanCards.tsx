import { Check, Plus } from "lucide-react";
import { formatPrice, paymentsMode, plans, type PlanDef } from "@/lib/plans";
import "./frost/frost.css";

export function planSummary(plan: PlanDef) {
  switch (plan.id) {
    case "essential": return "One invitation with unlimited guests and RSVPs";
    case "signature": return "Personal links, QR check-in and a lasting keepsake";
    case "duo": return "Two Signature invitations with separate guest lists";
    case "atelier": return "A custom invitation created by our designers";
    default: return plan.tagline;
  }
}

export function PlanCards() {
  const free = paymentsMode() === "off";
  return (
    <div className="frost-plans">
      {plans.map((plan) => (
        <details key={plan.id} className="frost-plan">
          <summary>
            <span>
              <strong>{plan.name}</strong>
              <span>{plan.id === "free" && free ? "Design, preview and publish a digital invitation" : planSummary(plan)}</span>
            </span>
            <span className="frost-price">{formatPrice(plan)}</span>
            <Plus size={20} strokeWidth={1.5} />
          </summary>
          <ul>
            {plan.features.map((f) => (
              <li key={f}><Check size={16} />{f}</li>
            ))}
          </ul>
        </details>
      ))}
    </div>
  );
}
