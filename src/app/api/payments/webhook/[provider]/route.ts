import { getProvider } from "@/lib/server/payments";
import { applyPaymentEvent } from "@/lib/server/payments/records";

/*
 * Gateways call this server to server when a payment settles: /api/payments/webhook/<provider>.
 * It is the only thing that can mark a payment paid. The return page the payer lands on only reads.
 */
export async function POST(req: Request, ctx: RouteContext<"/api/payments/webhook/[provider]">) {
  const { provider: id } = await ctx.params;
  const provider = getProvider(id);
  if (!provider) return new Response("Unknown gateway", { status: 404 });

  const event = await provider.parseWebhook(req);
  if (!event) return new Response("Invalid signature", { status: 400 });

  const result = await applyPaymentEvent(provider.id, event);
  // A gateway retries anything but a 2xx. Retrying an unknown or mismatched payment will not help, so say so plainly.
  if (result === "unknown") return new Response("Unknown payment", { status: 404 });
  if (result === "mismatch") return new Response("Payment details do not match", { status: 409 });
  return Response.json({ received: true, result });
}
