"use server";

import { headers } from "next/headers";
import { getOccasion } from "@/lib/invitation/occasions";
import { getPlan, isCheckoutPlan, paymentsMode, planCharge } from "@/lib/plans";
import { getInvitationByToken } from "@/lib/server/invitations";
import { activeProvider } from "@/lib/server/payments";
import { createPayment, failPayment, setProviderRef } from "@/lib/server/payments/records";
import { allow, callerKey } from "@/lib/server/ratelimit";

export type CheckoutResult = { ok: true; url: string } | { ok: false; error: string };

const CHECKOUT_LIMIT = 30;
const HOUR = 3600_000;

/** The address the host is using, so they come back to the same site after paying. */
function requestOrigin(h: Headers): string {
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") || host.startsWith("127.") ? "http" : "https");
  return `${proto}://${host}`;
}

/**
 * Start paying for a card. Creates a pending payment, opens a checkout at the gateway and
 * answers with the address to send the host to. The card goes live when the gateway's webhook confirms.
 */
export async function startCheckoutAction(token: string, planId: string): Promise<CheckoutResult> {
  if (paymentsMode() !== "online") return { ok: false, error: "Online payment is not switched on." };
  if (!isCheckoutPlan(planId)) return { ok: false, error: "Choose a plan." };
  const inv = await getInvitationByToken(token);
  if (!inv) return { ok: false, error: "Invitation not found." };
  if (inv.plan !== "free") return { ok: false, error: "This invitation is already paid for. Publish it from the overview." };

  const h = await headers();
  if (!(await allow(`checkout:${callerKey(h)}`, CHECKOUT_LIMIT, HOUR))) {
    return { ok: false, error: "Too many attempts. Please wait a while and try again." };
  }

  const provider = activeProvider();
  const { amount, currency } = planCharge(planId);
  const payment = await createPayment({ invitationId: inv.id, plan: planId, amount, currency, provider: provider.id });

  const origin = requestOrigin(h);
  // A real gateway must reach the webhook from the internet. Point this at a tunnel when testing one locally.
  const hookBase = (process.env.PAYMENTS_WEBHOOK_BASE_URL || origin).replace(/\/+$/, "");
  const back = `${origin}/m/${inv.manageToken}/payment?id=${payment.id}`;

  try {
    const session = await provider.createCheckout({
      paymentId: payment.id,
      amount,
      currency,
      description: `${getPlan(planId).name} plan · ${getOccasion(inv.data.occasion).label} of ${inv.title}`.slice(0, 120),
      customer: { name: inv.ownerName, contact: inv.ownerContact },
      returnUrl: back,
      cancelUrl: `${back}&cancelled=1`,
      notifyUrl: `${hookBase}/api/payments/webhook/${provider.id}`,
    });
    await setProviderRef(payment.id, session.providerRef);
    return { ok: true, url: session.redirectUrl };
  } catch (err) {
    console.error(`Payment ${payment.id}: could not open a checkout`, err);
    await failPayment(payment.id, "Could not reach the payment gateway.");
    return { ok: false, error: "We could not reach the payment gateway. Please try again in a moment." };
  }
}
