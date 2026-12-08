import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { formatMoney } from "@/lib/plans";
import { mockAllowed, openSession, testCards } from "@/lib/server/payments/mock";
import { CheckoutForm } from "./CheckoutForm";

export const metadata: Metadata = {
  title: "Test checkout",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

function Frame({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh bg-slate-100 font-sans text-slate-900">
      <div className="bg-amber-400 px-4 py-2 text-center text-xs font-semibold uppercase tracking-[0.14em] text-amber-950">
        Test mode · No real money moves
      </div>
      <div className="mx-auto w-full max-w-md px-4 py-8 sm:py-12">
        <p className="mb-6 flex items-center gap-2 text-sm font-semibold text-slate-700">
          <span aria-hidden className="grid size-7 place-items-center rounded-md bg-indigo-600 text-xs font-bold text-white">
            M
          </span>
          Mock Pay
        </p>
        <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200 sm:p-8">{children}</div>
      </div>
    </div>
  );
}

/** The mock gateway's hosted payment page. A real gateway would serve this from its own domain. */
async function Checkout({ params }: Pick<PageProps<"/pay/mock/[session]">, "params">) {
  await connection();
  const { session: token } = await params;
  const session = mockAllowed() ? openSession(token) : null;

  if (!session) {
    return (
      <Frame>
        <h1 className="text-xl font-semibold">This checkout is not available</h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          It has expired or the link is incomplete. Go back to the shop and start the payment again.
        </p>
      </Frame>
    );
  }

  const total = formatMoney(session.amount, session.currency);
  return (
    <Frame>
      <p className="text-sm text-slate-500">Pay Invitely</p>
      <h1 className="mt-1 text-3xl font-semibold tracking-tight">{total}</h1>
      <p className="mt-2 text-sm leading-relaxed text-slate-600">{session.description}</p>
      <hr className="my-6 border-slate-200" />
      <CheckoutForm token={token} total={total} cards={testCards.map(({ number, label }) => ({ number, label }))} />
    </Frame>
  );
}

export default function Page({ params }: PageProps<"/pay/mock/[session]">) {
  return (
    <Suspense fallback={<div className="min-h-dvh bg-slate-100" />}>
      <Checkout params={params} />
    </Suspense>
  );
}
