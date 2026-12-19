import { Lock } from "lucide-react";
import { ButtonLink, Card } from "@/components/ui/kit";

/** Shown in place of a Signature feature on a card that is on the free plan. */
export function SignatureLock({ token, title, text, published }: { token: string; title: string; text: string; published: boolean }) {
  return (
    <Card className="flex flex-col gap-4 border-brand/25 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
      <div className="flex items-start gap-3">
        <span className="grid size-11 shrink-0 place-items-center rounded-full border border-brand/30 bg-brand/10 text-brand">
          <Lock size={18} strokeWidth={1.5} aria-hidden />
        </span>
        <div className="max-w-xl">
          <p className="label text-brand">Signature feature</p>
          <h2 className="mt-1.5 font-serif text-2xl leading-tight">{title}</h2>
          <p className="mt-2 text-sm leading-relaxed text-fg/85">{text}</p>
        </div>
      </div>
      <ButtonLink href={`/m/${token}?tab=${published ? "settings" : "overview"}#plan`} className="shrink-0">
        Unlock with a coupon
      </ButtonLink>
    </Card>
  );
}
