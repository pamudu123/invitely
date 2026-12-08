"use client";

import { CreditCard, ExternalLink, Rocket, Ticket } from "lucide-react";
import { useState, useTransition, type FormEvent } from "react";
import { applyCouponAction, publishAction, unpublishAction } from "@/app/actions/invitations";
import { startCheckoutAction } from "@/app/actions/payments";
import { Badge, Button, Card, Input, buttonClass } from "@/components/ui/kit";
import { getPlan, hasSignature, isPaidPlan } from "@/lib/plans";
import { LinkField } from "./LinkField";

/** Set when the host has to pay before publishing. */
export interface CheckoutOffer {
  plans: { id: string; name: string; tagline: string; price: string }[];
  /** The gateway moves no real money. */
  test: boolean;
}

/** The card's plan, and a coupon box. A coupon moves the card to a paid plan without paying. */
function PlanBox({ id, plan, payToPublish }: { id: string; plan: string; payToPublish: boolean }) {
  const [code, setCode] = useState("");
  const [note, setNote] = useState<{ tone: "ok" | "error"; text: string } | null>(null);
  const [pending, startTransition] = useTransition();
  const paid = isPaidPlan(plan);
  const signature = hasSignature(plan);

  const apply = (e: FormEvent) => {
    e.preventDefault();
    setNote(null);
    startTransition(async () => {
      try {
        const res = await applyCouponAction(id, code);
        if (res.ok) {
          setCode("");
          setNote({ tone: "ok", text: `Coupon applied. This card is now on ${res.plan}.` });
        } else setNote({ tone: "error", text: res.error ?? "That coupon could not be applied." });
      } catch {
        setNote({ tone: "error", text: "Something went wrong. Please try again." });
      }
    });
  };

  return (
    <div id="plan" className="mt-6 scroll-mt-24 border-t border-fg/10 pt-5">
      <div className="flex flex-wrap items-center gap-2">
        <p className="text-sm text-fg/85">Plan</p>
        <Badge tone={paid ? "teal" : "neutral"}>{paid ? getPlan(plan).name : "Free"}</Badge>
      </div>
      <p className="mt-2 text-sm leading-relaxed text-fg/85">
        {signature
          ? "The Signature features are unlocked for this card."
          : payToPublish
            ? "Have a coupon? Enter it to publish without paying."
            : "Personal guest links, door check-in, the wishes wall and the day-of and thank you views come with Signature. If you have a coupon, enter it to unlock them."}
      </p>
      {signature ? null : (
        <form onSubmit={apply} className="mt-3 flex flex-col gap-2 sm:max-w-md sm:flex-row">
          <label className="min-w-0 flex-1">
            <span className="sr-only">Coupon code</span>
            <Input
              value={code}
              onChange={(e) => {
                setCode(e.target.value);
                setNote(null);
              }}
              placeholder="Coupon code"
              maxLength={40}
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              aria-invalid={note?.tone === "error" ? true : undefined}
            />
          </label>
          <Button type="submit" variant="secondary" disabled={pending || !code.trim()}>
            <Ticket size={16} strokeWidth={1.5} aria-hidden />
            {pending ? "Checking…" : "Apply coupon"}
          </Button>
        </form>
      )}
      <p role={note?.tone === "error" ? "alert" : "status"} className={`text-sm ${note ? "mt-2" : ""} ${note?.tone === "error" ? "text-red-700" : "text-aqua"}`}>
        {note?.text}
      </p>
    </div>
  );
}

export function PublishPanel({
  id,
  slug,
  published,
  plan,
  checkout,
}: {
  id: string;
  slug: string;
  published: boolean;
  plan: string;
  checkout?: CheckoutOffer | null;
}) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<"payment" | string | null>(null);
  const [choice, setChoice] = useState(checkout?.plans.at(-1)?.id ?? "");
  const chosen = checkout?.plans.find((p) => p.id === choice);

  const pay = () => {
    setError(null);
    startTransition(async () => {
      try {
        const res = await startCheckoutAction(id, choice);
        // The gateway's page is usually on another site, so leave the app entirely.
        if (res.ok) window.location.assign(res.url);
        else setError(res.error);
      } catch {
        setError("Something went wrong. Please try again.");
      }
    });
  };

  const publish = () => {
    setError(null);
    startTransition(async () => {
      try {
        const res = await publishAction(id);
        if (!res.ok) setError(res.error ?? "Something went wrong. Please try again.");
      } catch {
        setError("Something went wrong. Please try again.");
      }
    });
  };

  const unpublish = () => {
    setError(null);
    startTransition(async () => {
      try {
        await unpublishAction(id);
      } catch {
        setError("Something went wrong. Please try again.");
      }
    });
  };

  if (published) {
    return (
      <Card className="p-5 sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <p className="label text-fg/85">Publishing</p>
          <Badge tone="teal">
            <span aria-hidden className="size-1.5 rounded-full bg-aqua" />
            Live
          </Badge>
        </div>
        <h2 className="display mt-4 text-3xl">Your invitation is live</h2>
        <p className="mt-3 text-sm leading-relaxed text-fg/85">Anyone with this link can open it and reply.</p>
        <LinkField slug={slug} className="mt-5" />
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <a href={`/i/${slug}`} target="_blank" rel="noopener" className={buttonClass("secondary", "md")}>
            Open invitation
            <ExternalLink size={15} strokeWidth={1.5} aria-hidden />
          </a>
          <Button type="button" variant="ghost" onClick={unpublish} disabled={pending}>
            {pending ? "One moment…" : "Unpublish"}
          </Button>
        </div>
        {error ? (
          <p role="alert" className="mt-4 rounded-xl border border-red-600/50 bg-red-600/8 px-3.5 py-2.5 text-sm text-red-700">
            {error}
          </p>
        ) : null}
        <PlanBox id={id} plan={plan} payToPublish={false} />
      </Card>
    );
  }

  return (
    <Card className="border-brand/25 p-5 sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <p className="label text-brand">Publishing</p>
        <Badge>Draft</Badge>
      </div>
      <h2 className="display mt-4 text-3xl">Ready when you are</h2>
      <p className="mt-3 text-sm leading-relaxed text-fg/85">
        This invitation is a draft, so only you can see it. Publish it to switch on the public link, personal guest links and replies.
      </p>
      {checkout ? (
        <>
          <fieldset className="mt-6 grid gap-2.5 sm:grid-cols-2">
            <legend className="mb-2.5 text-[0.78rem] font-medium text-fg/90">Choose a plan</legend>
            {checkout.plans.map((p) => (
              <label
                key={p.id}
                className={`flex cursor-pointer flex-col gap-1 rounded-2xl border p-4 transition-colors ${
                  choice === p.id ? "border-brand bg-brand/8" : "border-fg/15 hover:border-fg/40"
                }`}
              >
                <span className="flex items-baseline justify-between gap-3">
                  <span className="flex items-center gap-2 font-medium text-fg">
                    <input type="radio" name="plan" value={p.id} checked={choice === p.id} onChange={() => setChoice(p.id)} className="accent-[var(--color-brand)]" />
                    {p.name}
                  </span>
                  <span className="font-semibold text-fg">{p.price}</span>
                </span>
                <span className="text-xs leading-snug text-fg/85">{p.tagline}</span>
              </label>
            ))}
          </fieldset>
          <Button type="button" size="lg" onClick={pay} disabled={pending || !chosen} className="mt-5 w-full sm:w-auto">
            <CreditCard size={18} strokeWidth={1.5} aria-hidden />
            {pending ? "Opening checkout…" : `Pay ${chosen?.price ?? ""} and publish`}
          </Button>
          {checkout.test ? (
            <p className="mt-3 text-xs text-fg/85">
              <Badge>Test mode</Badge> <span className="ml-1">Payments go to a test gateway. No real money moves.</span>
            </p>
          ) : null}
        </>
      ) : (
        <Button type="button" size="lg" onClick={publish} disabled={pending} className="mt-6 w-full sm:w-auto">
          <Rocket size={18} strokeWidth={1.5} aria-hidden />
          {pending ? "Publishing…" : "Publish invitation"}
        </Button>
      )}
      {error === "payment" ? (
        <p role="alert" className="mt-4 rounded-xl border border-brand/30 bg-brand/10 px-3.5 py-3 text-sm leading-relaxed text-fg/85">
          We need to confirm your payment before this invitation can go live. Pay for a plan or enter a coupon below, or contact support and we will get it published for you.
        </p>
      ) : error ? (
        <p role="alert" className="mt-4 rounded-xl border border-red-600/50 bg-red-600/8 px-3.5 py-2.5 text-sm text-red-700">
          {error}
        </p>
      ) : null}
      <PlanBox id={id} plan={plan} payToPublish={!!checkout} />
    </Card>
  );
}
