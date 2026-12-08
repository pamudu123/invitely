import "server-only";
import { mockProvider } from "./mock";
import type { PaymentProvider } from "./types";

export type { CheckoutRequest, CheckoutSession, PaymentEvent, PaymentProvider } from "./types";

/**
 * Every gateway the app can use. To add a real one, write an adapter next to mock.ts
 * that implements PaymentProvider and add it here. See docs/PAYMENTS.md.
 */
const providers: Record<string, PaymentProvider> = {
  [mockProvider.id]: mockProvider,
};

export function getProvider(id: string): PaymentProvider | null {
  return Object.hasOwn(providers, id) ? providers[id] : null;
}

/** The gateway new checkouts use, from PAYMENTS_PROVIDER. Defaults to the mock. */
export function activeProvider(): PaymentProvider {
  const id = process.env.PAYMENTS_PROVIDER || mockProvider.id;
  const provider = getProvider(id);
  if (!provider) throw new Error(`PAYMENTS_PROVIDER is "${id}", which is not a known payment gateway.`);
  return provider;
}
