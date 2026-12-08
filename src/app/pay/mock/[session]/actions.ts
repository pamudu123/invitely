"use server";

import { redirect } from "next/navigation";
import { after } from "next/server";
import { deliverWebhook, mockAllowed, openSession, readCard, type CardInput, type MockSession } from "@/lib/server/payments/mock";
import type { PaymentEvent } from "@/lib/server/payments/types";

/*
 * These run on the gateway's side of the fence. They only talk to the merchant (us) through
 * the signed webhook and the return address, the way a real hosted checkout does.
 */

const event = (s: MockSession, status: PaymentEvent["status"], reason?: string): PaymentEvent => ({
  paymentId: s.paymentId,
  providerRef: s.providerRef,
  status,
  amount: s.amount,
  currency: s.currency,
  reason,
});

export async function mockPayAction(token: string, card: CardInput): Promise<{ error: string }> {
  if (!mockAllowed()) return { error: "The test gateway is switched off here." };
  const session = openSession(token);
  if (!session) return { error: "This checkout has expired. Go back and start again." };

  const read = readCard(card);
  if ("error" in read) return read;

  if (read.outcome.kind === "declined") {
    // Like Stripe Checkout, a decline keeps the checkout open for another card, so it is not final and sends no webhook.
    return { error: `${read.outcome.reason} Try another card.` };
  }

  const paid = event(session, "paid");
  if (read.outcome.delayMs > 0) {
    // Like a gateway that confirms a little later, so the merchant's return page has to wait for it.
    const delay = read.outcome.delayMs;
    after(async () => {
      await new Promise((r) => setTimeout(r, delay));
      await deliverWebhook(session, paid);
    });
  } else if (!(await deliverWebhook(session, paid))) {
    return { error: "The card was charged in test mode, but the shop did not answer. Check the server log for the webhook error." };
  }
  redirect(session.returnUrl);
}

export async function mockCancelAction(token: string): Promise<void> {
  const session = openSession(token);
  if (!session) redirect("/");
  await deliverWebhook(session, event(session, "cancelled"));
  redirect(session.cancelUrl);
}
