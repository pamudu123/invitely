import { ArrowLeft, CheckCircle2, CircleAlert, Clock } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { LinkField } from "@/components/dashboard/LinkField";
import { PaymentWaiter } from "@/components/dashboard/PaymentWaiter";
import { ButtonLink, Card } from "@/components/ui/kit";
import { formatMoney, getPlan } from "@/lib/plans";
import { getInvitationByToken } from "@/lib/server/invitations";
import { getPayment } from "@/lib/server/payments/records";

type Props = PageProps<"/m/[token]/payment">;

/*
 * Where the gateway sends the host back. It never changes anything: only the webhook can mark a
 * payment paid, so a forged or replayed return address shows the true state and nothing more.
 */
async function Content({ params, searchParams }: Props) {
  await connection();
  const [{ token }, sp] = await Promise.all([params, searchParams]);
  const inv = await getInvitationByToken(token);
  if (!inv) notFound();
  const payment = typeof sp.id === "string" ? await getPayment(sp.id) : null;
  if (!payment || payment.invitationId !== inv.id) notFound();

  const overview = `/m/${inv.manageToken}`;
  const price = `${formatMoney(payment.amount, payment.currency)} · ${getPlan(payment.plan).name} plan`;
  const cancelled = payment.status === "cancelled" || (payment.status === "pending" && sp.cancelled === "1");

  return (
    <>
      <Link href={overview} className="inline-flex items-center gap-2 text-sm text-fg/85 hover:text-fg">
        <ArrowLeft size={15} strokeWidth={1.5} aria-hidden /> {inv.title}
      </Link>
      <Card className="mt-7 max-w-xl p-6 sm:p-8">
        {payment.status === "paid" ? (
          <>
            <CheckCircle2 size={32} strokeWidth={1.5} className="text-aqua" aria-hidden />
            <h1 className="display mt-4 text-4xl">Payment received</h1>
            <p className="mt-3 text-sm leading-relaxed text-fg/85">
              Thank you. {price}. {inv.status === "published" ? "Your invitation is live, so you can share it now." : "Publish your invitation from the overview whenever you are ready."}
            </p>
            {inv.status === "published" ? <LinkField slug={inv.slug} className="mt-5" /> : null}
            <ButtonLink href={overview} className="mt-6">
              Go to your invitation
            </ButtonLink>
          </>
        ) : cancelled ? (
          <>
            <CircleAlert size={32} strokeWidth={1.5} className="text-fg/70" aria-hidden />
            <h1 className="display mt-4 text-4xl">Payment cancelled</h1>
            <p className="mt-3 text-sm leading-relaxed text-fg/85">Nothing was charged. Your invitation is still a draft, and you can pay whenever you are ready.</p>
            <ButtonLink href={overview} className="mt-6">
              Back to your invitation
            </ButtonLink>
          </>
        ) : payment.status === "failed" ? (
          <>
            <CircleAlert size={32} strokeWidth={1.5} className="text-red-700" aria-hidden />
            <h1 className="display mt-4 text-4xl">Payment did not go through</h1>
            <p className="mt-3 text-sm leading-relaxed text-fg/85">
              {payment.failure || "The payment was not completed."} Nothing was charged. You can try again with another card.
            </p>
            <ButtonLink href={overview} className="mt-6">
              Try again
            </ButtonLink>
          </>
        ) : (
          <>
            <Clock size={32} strokeWidth={1.5} className="text-brand" aria-hidden />
            <h1 className="display mt-4 text-4xl">Confirming your payment</h1>
            <p className="mt-3 text-sm leading-relaxed text-fg/85">
              {price}. We are waiting for the payment gateway to confirm. This usually takes a few seconds.
            </p>
            <PaymentWaiter />
          </>
        )}
      </Card>
    </>
  );
}

export default function Page({ params, searchParams }: Props) {
  return (
    <Suspense fallback={<div className="h-80 max-w-xl animate-pulse rounded-2xl border border-fg/10 bg-page-2" />}>
      <Content params={params} searchParams={searchParams} />
    </Suspense>
  );
}
