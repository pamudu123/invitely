# Payments

Hosts design for free and pay when they publish. Payment runs through a gateway adapter. A mock gateway is built in, so the whole flow works today. A real gateway such as PayHere or Stripe plugs into the same slot.

A coupon is the other way to a paid plan. The Publishing box on the manage page takes a code, and `src/lib/server/coupons.ts` lists them: `pamudu` gives Signature. Once a card is on a paid plan it publishes without paying. A coupon only ever moves a card up, never below a plan that was paid for.

## Try it

Add this to `.env.local`:

```bash
PAYMENTS_MODE=online
```

Restart `npm run dev`, then create a card, open its manage page and press **Pay and publish**. You land on the Mock Pay checkout. Tap a test card to fill it in.

| Card | What happens |
| --- | --- |
| `4242 4242 4242 4242` | Pays at once. The card goes live. |
| `4000 0000 0000 0259` | Pays, but the gateway confirms 8 seconds later. The return page waits, then updates. |
| `4000 0000 0000 0002` | Declined. The checkout stays open for another card. |
| `4000 0000 0000 9995` | Declined for insufficient funds. |

Use any future expiry and any 3 digit code. **Cancel and return to the shop** tests the cancel path.

The mock refuses to run on a Vercel production deployment, so a test card can never publish a card on the live site.

## How it works

```
Host                     Invitely                                    Gateway
 |  Pay and publish  ->  startCheckoutAction
 |                         creates a pending row in payments
 |                         provider.createCheckout()  ------------->  hosted checkout page
 |  <------------------------------ redirect to the gateway's page
 |  enters a card  -------------------------------------------------> charges it
 |                       POST /api/payments/webhook/<provider>  <---  signed webhook
 |                         provider.parseWebhook() checks the signature
 |                         applyPaymentEvent(): row paid, card upgraded and published
 |  <------------------------------ redirect to /m/<token>/payment?id=...
 |  return page reads the row, and waits while it is still pending
```

Two rules keep this safe:

1. **Only the webhook marks a payment paid.** The return page only reads. Anyone can type a return address, so it proves nothing.
2. **The webhook is checked before anything is trusted.** The signature must match, the amount and currency must match the stored row, and the gateway's checkout reference must match. Repeat deliveries are harmless, and a late failure or cancel never undoes a payment.

## Files

| File | Role |
| --- | --- |
| `src/lib/server/payments/types.ts` | The `PaymentProvider` interface every gateway implements |
| `src/lib/server/payments/index.ts` | The list of gateways, and `PAYMENTS_PROVIDER` selection |
| `src/lib/server/payments/mock.ts` | The mock gateway |
| `src/lib/server/payments/records.ts` | The `payments` table, and applying a webhook |
| `src/app/actions/payments.ts` | Starts a checkout |
| `src/app/api/payments/webhook/[provider]/route.ts` | Receives webhooks |
| `src/app/m/[token]/payment/page.tsx` | Where the host returns after paying |
| `src/app/pay/mock/[session]/` | The mock gateway's checkout page |
| `src/lib/plans.ts` | Prices. `planCharge()` turns a plan into an amount |
| `supabase/migrations/20261208000000_payments.sql` | The `payments` table |

## Plugging in a real gateway

1. Create `src/lib/server/payments/<name>.ts` that exports a `PaymentProvider`:

   ```ts
   export const payhereProvider: PaymentProvider = {
     id: "payhere",
     label: "PayHere",
     test: process.env.PAYHERE_SANDBOX === "1",
     async createCheckout(req) {
       // Send req.paymentId as the gateway's order id, so its webhook can name it.
       // Pass req.amount (smallest unit), req.currency, req.returnUrl, req.cancelUrl and req.notifyUrl.
       // Return the gateway's checkout id and the address to send the host to.
       return { providerRef, redirectUrl };
     },
     async parseWebhook(req) {
       // Read the body exactly as the gateway sent it, check its signature with your secret,
       // and return null if it does not match. Then map it to a PaymentEvent.
     },
   };
   ```

2. Add it to the `providers` list in `src/lib/server/payments/index.ts`.
3. Set `PAYMENTS_PROVIDER=<name>` and the gateway's keys in the environment. Keys stay on the server.
4. In the gateway's dashboard, set the webhook address to `https://<your site>/api/payments/webhook/<name>`.
5. Test with the gateway's sandbox. A real gateway cannot reach `localhost`, so run a tunnel such as `ngrok http 3000` and set `PAYMENTS_WEBHOOK_BASE_URL` to the tunnel's address.

Notes for the likely gateways:

- **PayHere** posts the webhook as a form, not JSON. Its signature is `md5sig`, an MD5 of the merchant id, order id, amount, currency and status code together with the MD5 of your merchant secret. `status_code` 2 means paid, 0 pending, -1 cancelled, -2 failed. PayHere wants a form POST from the browser rather than a redirect, so its `redirectUrl` can point at a small page of ours that auto-submits that form. It charges in LKR, so add an LKR price to `planCharge()`.
- **Stripe** Checkout fits the redirect flow as is. Use `client_reference_id` for our payment id, and listen for `checkout.session.completed`. Check the `Stripe-Signature` header against the raw body with the webhook signing secret.

Check each gateway's current documentation when you build the adapter, because details change.

## Settings

| Variable | Purpose |
| --- | --- |
| `PAYMENTS_MODE` | `off` (publishing is free), `manual` (the team confirms payment) or `online` (pay through the gateway) |
| `PAYMENTS_PROVIDER` | Which gateway `online` uses. Defaults to `mock` |
| `PAYMENTS_MOCK_SECRET` | Signs the mock's sessions and webhooks. Has a development default |
| `PAYMENTS_WEBHOOK_BASE_URL` | Public address the gateway sends webhooks to, when it differs from the site address, for example a tunnel |

## Not built yet

- Refunds. The `payments` table keeps the gateway's reference for each payment, which a refund needs.
- A payments list in the team area at `/admin`.
- LKR prices. Plans are priced in USD only.
- Expiring abandoned checkouts. A checkout the host walks away from stays `pending`. It does no harm.
