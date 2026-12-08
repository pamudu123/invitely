/*
 * The contract every payment gateway adapter fulfils. The rest of the app only
 * talks to this interface, so adding PayHere or Stripe means writing one file
 * that implements PaymentProvider and listing it in ./index.ts.
 */

export interface CheckoutRequest {
  /** Our payment id. Send it to the gateway as the order or reference id, so its webhook can name it. */
  paymentId: string;
  /** In the currency's smallest unit, e.g. cents. */
  amount: number;
  /** ISO 4217 code, e.g. USD or LKR. */
  currency: string;
  /** Shown to the payer, e.g. "Signature plan for Nimal and Kavya". */
  description: string;
  customer: { name: string; contact: string };
  /** Absolute address the payer returns to after paying. */
  returnUrl: string;
  /** Absolute address the payer returns to after giving up. */
  cancelUrl: string;
  /** Absolute address of our webhook for this provider. */
  notifyUrl: string;
}

export interface CheckoutSession {
  /** The gateway's own id for this checkout, kept for support and refunds. */
  providerRef: string;
  /** Where to send the payer's browser. */
  redirectUrl: string;
}

/** What a verified webhook tells us. */
export interface PaymentEvent {
  /** Our payment id, echoed back by the gateway. */
  paymentId: string;
  providerRef: string;
  status: "paid" | "failed" | "cancelled";
  amount: number;
  currency: string;
  /** Why a payment failed, in words a host can read. */
  reason?: string;
}

export interface PaymentProvider {
  /** Short name used in the webhook address, /api/payments/webhook/<id>. */
  readonly id: string;
  /** Shown to hosts next to the pay button. */
  readonly label: string;
  /** True for gateways that move no real money. The app then says so on screen. */
  readonly test: boolean;
  /** Open a checkout at the gateway. */
  createCheckout(req: CheckoutRequest): Promise<CheckoutSession>;
  /**
   * Read a webhook delivery and check it really came from the gateway.
   * Return null for anything forged, stale or unreadable. Never trust a field before checking its signature.
   */
  parseWebhook(req: Request): Promise<PaymentEvent | null>;
}
