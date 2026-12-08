"use client";

import { CreditCard, Lock } from "lucide-react";
import { useState, useTransition } from "react";
import { mockCancelAction, mockPayAction } from "./actions";

const field =
  "w-full min-h-11 rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-[0.95rem] text-slate-900 placeholder:text-slate-400 outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/25";

/** Groups card digits in fours as the payer types. */
const spaced = (value: string) =>
  value
    .replace(/\D/g, "")
    .slice(0, 19)
    .replace(/(.{4})(?=.)/g, "$1 ");

export function CheckoutForm({ token, total, cards }: { token: string; total: string; cards: { number: string; label: string }[] }) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [card, setCard] = useState({ number: "", expiry: "", cvc: "", name: "" });
  const set = (key: keyof typeof card) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setCard((c) => ({ ...c, [key]: key === "number" ? spaced(e.target.value) : e.target.value }));

  const pay = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      const res = await mockPayAction(token, card);
      // Only reached when the payment did not go through. Success redirects.
      if (res?.error) setError(res.error);
    });
  };

  const cancel = () => startTransition(() => mockCancelAction(token));

  const fillCard = (number: string) => {
    const nextYear = String((new Date().getFullYear() + 3) % 100).padStart(2, "0");
    setCard((c) => ({ number: spaced(number), expiry: c.expiry || `12/${nextYear}`, cvc: c.cvc || "123", name: c.name || "Test Payer" }));
    setError(null);
  };

  return (
    <>
      <form onSubmit={pay} className="grid gap-4" noValidate>
        <label className="grid gap-1.5">
          <span className="text-sm font-medium text-slate-700">Card number</span>
          <div className="relative">
            <input
              className={`${field} pl-10 font-mono tracking-wide`}
              inputMode="numeric"
              autoComplete="off"
              placeholder="4242 4242 4242 4242"
              value={card.number}
              onChange={set("number")}
            />
            <CreditCard size={18} strokeWidth={1.5} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" aria-hidden />
          </div>
        </label>
        <div className="grid grid-cols-2 gap-3">
          <label className="grid gap-1.5">
            <span className="text-sm font-medium text-slate-700">Expiry</span>
            <input className={field} inputMode="numeric" autoComplete="off" placeholder="MM/YY" value={card.expiry} onChange={set("expiry")} />
          </label>
          <label className="grid gap-1.5">
            <span className="text-sm font-medium text-slate-700">Security code</span>
            <input className={field} inputMode="numeric" autoComplete="off" placeholder="123" maxLength={4} value={card.cvc} onChange={set("cvc")} />
          </label>
        </div>
        <label className="grid gap-1.5">
          <span className="text-sm font-medium text-slate-700">Name on card</span>
          <input className={field} autoComplete="off" placeholder="Name as printed" value={card.name} onChange={set("name")} />
        </label>

        {error ? (
          <p role="alert" className="rounded-lg border border-red-300 bg-red-50 px-3.5 py-2.5 text-sm text-red-800">
            {error}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={pending}
          className="mt-1 inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-indigo-600 px-5 text-[0.98rem] font-semibold text-white transition-colors hover:bg-indigo-700 disabled:opacity-60"
        >
          <Lock size={16} strokeWidth={2} aria-hidden />
          {pending ? "Processing…" : `Pay ${total}`}
        </button>
        <button
          type="button"
          onClick={cancel}
          disabled={pending}
          className="min-h-11 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 disabled:opacity-60"
        >
          Cancel and return to the shop
        </button>
      </form>

      <section className="mt-8 rounded-xl border border-amber-300 bg-amber-50 p-4" aria-labelledby="test-cards">
        <h2 id="test-cards" className="text-sm font-semibold text-amber-900">
          Test cards
        </h2>
        <p className="mt-1 text-xs leading-relaxed text-amber-900/80">Any future expiry date and any 3 digit code. Tap a card to fill it in.</p>
        <ul className="mt-3 grid gap-1.5">
          {cards.map((c) => (
            <li key={c.number}>
              <button
                type="button"
                onClick={() => fillCard(c.number)}
                className="flex min-h-11 w-full flex-wrap items-center justify-between gap-x-3 gap-y-0.5 rounded-lg px-2.5 py-1.5 text-left hover:bg-amber-100"
              >
                <span className="font-mono text-sm text-slate-900">{spaced(c.number)}</span>
                <span className="text-xs text-amber-900/90">{c.label}</span>
              </button>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
