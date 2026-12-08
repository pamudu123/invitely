import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { randomId } from "../ids";
import type { CheckoutRequest, CheckoutSession, PaymentEvent, PaymentProvider } from "./types";

/*
 * A pretend gateway that behaves like a hosted checkout such as PayHere or Stripe Checkout:
 *
 *   1. createCheckout returns the address of its own payment page, /pay/mock/<session>.
 *   2. The payer enters a test card there.
 *   3. A declined card shows an error on that page and the payer may try another.
 *   4. Once paid or cancelled, the gateway POSTs a signed webhook to our notifyUrl and sends the payer back.
 *
 * It keeps no state of its own. A session is a signed token carrying the checkout details,
 * and webhooks carry an HMAC signature, so our webhook route checks them exactly as it
 * would a real gateway's. No money moves, and it refuses to run on a Vercel production deployment.
 */

const SIGNATURE_HEADER = "mock-signature";
/** Webhooks older than this are refused, so a captured delivery cannot be replayed later. */
const WEBHOOK_TOLERANCE_S = 300;
/** A checkout page stays usable for this long. */
const SESSION_TTL_MS = 60 * 60 * 1000;

function secret(): string {
  return process.env.PAYMENTS_MOCK_SECRET || "invitely-mock-gateway-dev-secret";
}

const sign = (text: string): string => createHmac("sha256", secret()).update(text).digest("hex");

function sameText(a: string, b: string): boolean {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

/** The mock must never stand in for a real gateway on the live site. */
export function mockAllowed(): boolean {
  return process.env.VERCEL_ENV !== "production";
}

/* ------------------------------ Sessions ------------------------------ */

export interface MockSession {
  paymentId: string;
  providerRef: string;
  amount: number;
  currency: string;
  description: string;
  customerName: string;
  returnUrl: string;
  cancelUrl: string;
  notifyUrl: string;
  expiresAt: number;
}

function sealSession(session: MockSession): string {
  const body = Buffer.from(JSON.stringify(session)).toString("base64url");
  return `${body}.${sign(`session.${body}`)}`;
}

/** The checkout behind a payment page address, or null if it was tampered with or has expired. */
export function openSession(token: string): MockSession | null {
  const [body, mac] = String(token ?? "").split(".");
  if (!body || !mac || !sameText(mac, sign(`session.${body}`))) return null;
  try {
    const session = JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as MockSession;
    return session.expiresAt > Date.now() ? session : null;
  } catch {
    return null;
  }
}

/* ----------------------------- Test cards ----------------------------- */

export type CardOutcome =
  | { kind: "paid"; delayMs: number }
  | { kind: "declined"; reason: string };

/** Card numbers the mock understands, the same idea as Stripe's test cards. */
export const testCards: { number: string; label: string; outcome: CardOutcome }[] = [
  { number: "4242424242424242", label: "Pays at once", outcome: { kind: "paid", delayMs: 0 } },
  { number: "4000000000000259", label: "Pays, but the gateway confirms 8 seconds later", outcome: { kind: "paid", delayMs: 8000 } },
  { number: "4000000000000002", label: "Declined by the bank", outcome: { kind: "declined", reason: "Your card was declined." } },
  {
    number: "4000000000009995",
    label: "Declined, not enough funds",
    outcome: { kind: "declined", reason: "Your card has insufficient funds." },
  },
];

export interface CardInput {
  number: string;
  expiry: string;
  cvc: string;
  name: string;
}

/** Check a card form the way a gateway would. Returns an error to show on the form, or the outcome. */
export function readCard(card: CardInput, now = new Date()): { error: string } | { outcome: CardOutcome } {
  const number = String(card.number ?? "").replace(/[\s-]/g, "");
  if (!String(card.name ?? "").trim()) return { error: "Enter the name on the card." };
  if (!/^\d{12,19}$/.test(number)) return { error: "Enter a card number." };
  const match = /^(\d{1,2})\s*\/\s*(\d{2}|\d{4})$/.exec(String(card.expiry ?? "").trim());
  if (!match) return { error: "Enter the expiry date as MM/YY." };
  const month = Number(match[1]);
  const year = match[2].length === 2 ? 2000 + Number(match[2]) : Number(match[2]);
  if (month < 1 || month > 12) return { error: "Enter the expiry date as MM/YY." };
  // A card is good until the end of its expiry month.
  if (new Date(year, month, 1) <= now) return { error: "This card has expired." };
  if (!/^\d{3,4}$/.test(String(card.cvc ?? "").trim())) return { error: "Enter the 3 or 4 digit security code." };
  const known = testCards.find((c) => c.number === number);
  if (!known) return { error: "This is a test gateway. Use one of the test cards listed below." };
  return { outcome: known.outcome };
}

/* ------------------------------ Webhooks ------------------------------ */

/** Body and headers of the webhook the mock gateway sends. */
export function signedWebhook(event: PaymentEvent, at = Date.now()): { body: string; headers: Record<string, string> } {
  const body = JSON.stringify({ type: `payment.${event.status}`, data: event });
  const t = Math.floor(at / 1000);
  return {
    body,
    headers: { "content-type": "application/json", [SIGNATURE_HEADER]: `t=${t},v1=${sign(`${t}.${body}`)}` },
  };
}

/** Deliver a webhook to the merchant, as the gateway's servers would. */
export async function deliverWebhook(session: MockSession, event: PaymentEvent): Promise<boolean> {
  const { body, headers } = signedWebhook(event);
  try {
    const res = await fetch(session.notifyUrl, { method: "POST", headers, body, cache: "no-store" });
    if (!res.ok) console.error(`Mock gateway: webhook answered ${res.status} for payment ${event.paymentId}`);
    return res.ok;
  } catch (err) {
    console.error(`Mock gateway: could not deliver the webhook for payment ${event.paymentId}`, err);
    return false;
  }
}

/* ------------------------------ Provider ------------------------------ */

export const mockProvider: PaymentProvider = {
  id: "mock",
  label: "Test gateway",
  test: true,

  async createCheckout(req: CheckoutRequest): Promise<CheckoutSession> {
    if (!mockAllowed()) throw new Error("The mock payment gateway is switched off on production deployments.");
    const providerRef = `mock_${randomId(16)}`;
    const token = sealSession({
      paymentId: req.paymentId,
      providerRef,
      amount: req.amount,
      currency: req.currency,
      description: req.description,
      customerName: req.customer.name,
      returnUrl: req.returnUrl,
      cancelUrl: req.cancelUrl,
      notifyUrl: req.notifyUrl,
      expiresAt: Date.now() + SESSION_TTL_MS,
    });
    const origin = new URL(req.notifyUrl).origin;
    return { providerRef, redirectUrl: `${origin}/pay/mock/${token}` };
  },

  async parseWebhook(req: Request): Promise<PaymentEvent | null> {
    if (!mockAllowed()) return null;
    const header = req.headers.get(SIGNATURE_HEADER) ?? "";
    const parts = Object.fromEntries(header.split(",").map((p) => p.split("=", 2) as [string, string]));
    const t = Number(parts.t);
    if (!Number.isFinite(t) || !parts.v1) return null;
    if (Math.abs(Date.now() / 1000 - t) > WEBHOOK_TOLERANCE_S) return null;
    const body = await req.text();
    if (!sameText(parts.v1, sign(`${t}.${body}`))) return null;
    try {
      const { data } = JSON.parse(body) as { data: PaymentEvent };
      if (typeof data?.paymentId !== "string" || !["paid", "failed", "cancelled"].includes(data.status)) return null;
      if (!Number.isInteger(data.amount) || typeof data.currency !== "string") return null;
      return data;
    } catch {
      return null;
    }
  },
};
