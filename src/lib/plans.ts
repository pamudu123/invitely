export type PlanId = "free" | "essential" | "signature" | "duo" | "atelier";

export interface PlanDef {
  id: PlanId;
  name: string;
  tagline: string;
  usd: number | null;
  /** Shown as "from" pricing */
  from?: boolean;
  highlight?: boolean;
  features: string[];
  cta: string;
}

/**
 * Pricing is a starting proposal based on the market research in docs/PLAN.md.
 * Change the numbers here and every page updates.
 */
export const plans: PlanDef[] = [
  {
    id: "free",
    name: "Design",
    tagline: "Build and preview. Pay only when you publish.",
    usd: 0,
    features: [
      "Every template and opening",
      "Full studio with live phone preview",
      "Private preview link",
      "No account and no payment details",
    ],
    cta: "Start designing",
  },
  {
    id: "essential",
    name: "Essential",
    tagline: "One beautiful invitation with everything guests need.",
    usd: 19,
    features: [
      "One published invitation",
      "Unlimited guests and RSVPs",
      "Every opening and soundscape",
      "Countdown, schedule, map and gallery",
      "Image card to send on WhatsApp",
      "Live reply tracking with CSV export",
      "Live for 12 months",
    ],
    cta: "Choose Essential",
  },
  {
    id: "signature",
    name: "Signature",
    tagline: "The full living invitation, personal to every guest.",
    usd: 35,
    highlight: true,
    features: [
      "Everything in Essential",
      "Personal link for every guest or family",
      "Key moments with live countdowns",
      "Day-of live view and after-event thank you",
      "QR check-in at the door",
      "Wishes wall",
      "Link never expires",
    ],
    cta: "Choose Signature",
  },
  {
    id: "duo",
    name: "Duo",
    tagline: "Two events, two invitations, one price.",
    usd: 49,
    features: [
      "Two Signature invitations",
      "Separate guest lists and RSVPs",
      "Matching or different designs",
    ],
    cta: "Choose Duo",
  },
  {
    id: "atelier",
    name: "Custom design",
    tagline: "Start with a sketch, a mood board or just an idea. Our designers create the artwork, lettering and layout from scratch.",
    usd: 150,
    features: [
      "Everything in Signature",
      "Designed for you in 3 working days",
      "Custom monogram and colour story",
      "Three rounds of changes",
    ],
    cta: "Request a custom design",
  },
];

// Design requests are reviewed by the team, separately from publishing checkout.
export const designServices = {
  personalisation: {
    name: "AI photo personalisation",
    usd: 150,
    tagline: "We use AI to recreate your original photos as invitation artwork. Choose a design below or bring your own, then tell us how to personalise the outfits, setting and colours.",
  },
  custom: getPlan("atelier"),
};
export type DesignService = keyof typeof designServices;

export interface AddOnDef {
  id: string;
  name: string;
  description: string;
  usd: number;
}

/** Optional extras bought on top of a published card. Prices are a starting proposal. */
export const addOns: AddOnDef[] = [
  {
    id: "print",
    name: "Printed card design",
    description:
      "A design for a physical card, in a shape of your choice, matched to your web card. You get a print-ready PDF with bleed and a cut line, and the back carries a QR code to your invitation. Printing itself is done by your own print shop.",
    usd: 7,
  },
];

export function getPlan(id: string): PlanDef {
  return plans.find((p) => p.id === id) ?? plans[0];
}

export function formatPrice(plan: PlanDef): string {
  if (plan.usd === null) return "Custom";
  if (plan.usd === 0) return "Free";
  return plan.from ? `From $${plan.usd}` : `$${plan.usd}`;
}

export type PaymentsMode = "off" | "manual" | "online";

/**
 * off: publishing is free (launch and testing mode).
 * manual: a published invitation waits for an admin to confirm payment.
 * online: the host pays through the gateway named by PAYMENTS_PROVIDER, and the card goes live once it confirms.
 */
export function paymentsMode(): PaymentsMode {
  const mode = process.env.PAYMENTS_MODE;
  return mode === "manual" || mode === "online" ? mode : "off";
}

/** Plans a host can buy when publishing a single card. */
export const checkoutPlanIds = ["essential", "signature"] as const;
export type CheckoutPlanId = (typeof checkoutPlanIds)[number];

export const isCheckoutPlan = (id: unknown): id is CheckoutPlanId => checkoutPlanIds.includes(id as CheckoutPlanId);

/** Price to charge for a plan, in the currency's smallest unit. */
export function planCharge(id: CheckoutPlanId): { amount: number; currency: "USD" } {
  return { amount: Math.round((getPlan(id).usd ?? 0) * 100), currency: "USD" };
}

export function formatMoney(amount: number, currency: string): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency }).format(amount / 100);
}

/** A card reaches a paid plan by paying at publish time, or with a coupon. See src/lib/server/coupons.ts. */
export function isPaidPlan(id: string): boolean {
  return id !== "free" && plans.some((p) => p.id === id);
}

/** Plans that include the Signature features. */
const signaturePlans: readonly string[] = ["signature", "duo", "atelier"];

/**
 * Personal guest links, door check-in, the wishes wall and the day-of and after views.
 * Locked on the free and Essential plans. Paying for Signature or a coupon unlocks them.
 */
export function hasSignature(plan: string): boolean {
  return signaturePlans.includes(plan);
}
