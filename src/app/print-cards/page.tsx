import "@/components/site/frost/frost.css";
import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { PrintDetail } from "@/components/cards/PrintDetail";
import { PrintPreview } from "@/components/cards/PrintPreview";
import { SiteFooter, SiteHeader } from "@/components/site/chrome";
import { LikeButton, UnlikeButton } from "@/components/site/LikeButton";
import { ButtonLink } from "@/components/ui/kit";
import { printDesigns } from "@/lib/invitation/cards";
import { printLikeId } from "@/lib/invitation/likes";
import { getShape } from "@/lib/invitation/shapes";
import { isStationery } from "@/lib/invitation/stationery";
import { createFromTemplate } from "@/lib/invitation/templates";

export const metadata: Metadata = {
  title: "Printed invitation cards",
  description:
    "Designs for physical invitation cards that are not plain rectangles: temple arches, a betel leaf, a moonstone, round and scalloped cards. Each carries a QR code that opens your web invitation.",
};

// Each design is shown with the web card it suits best.
const pairing: Record<string, string> = {
  thorana: "mahanuwara",
  "bulath-kole": "bulath",
  archway: "atelier",
  sanda: "tharu",
  sandakada: "pahana",
  araliya: "nelum",
  "nelum-pethi": "piyum",
  ola: "dorakada",
  deco: "monara",
  kavaya: "pihatu",
  journey: "first-class",
  admit: "premiere",
  heirloom: "pahana",
  pahana: "kolam",
  twilight: "noor",
  margin: "gazette",
};

export default function PrintCardsPage() {
  return (
    <>
      <SiteHeader />
      <main className="frost-page frost-section-end">
        <div className="frost-in">
          <header className="frost-page-head">
            <h1>Printed <em className="text-brand">invitations</em></h1>
            <p className="frost-lede">
              Choose a shape and save your digital invitation. Open Print card to customise the PDF for your print shop.
            </p>
            <Link href="/my" className="mt-3 inline-flex min-h-11 items-center gap-2 font-semibold text-brand hover:underline">Open a saved invitation <ArrowRight size={16} /></Link>
          </header>
          <ul className="grid grid-cols-1 gap-x-8 gap-y-10 sm:grid-cols-2 xl:grid-cols-3">
            {printDesigns.map((design) => {
              const data = createFromTemplate(isStationery(design.id) ? design.id : pairing[design.id] ?? "pahana");
              const wide = design.sizes[0].w > design.sizes[0].h * 1.3;
              return (
                <li key={design.id} className="flex flex-col">
                  <div className="@container relative rounded-2xl bg-[url('/collection/linen.webp')] bg-cover bg-center p-4 sm:p-6">
                    {/* The previews have a fixed width, so narrow columns zoom them down to fit. */}
                    <div className={`flex min-h-[20rem] items-center justify-center gap-4 [zoom:0.62] @min-[17rem]:[zoom:0.74] @min-[20rem]:[zoom:0.9] @min-[22rem]:[zoom:1] ${wide ? "flex-col" : ""}`}>
                      <PrintPreview design={design} data={data} width={wide ? 300 : 168} />
                      <PrintPreview design={design} data={data} side="back" width={wide ? 300 : 168} />
                    </div>
                    <PrintDetail card={design} data={data} />
                  </div>
                  <div className="mt-5 flex items-start justify-between gap-3">
                    <div>
                      <p className="label text-brand">{getShape(design.shape).label}</p>
                      <h2 className="mt-1.5 font-serif text-[1.9rem] leading-none">{design.name}</h2>
                    </div>
                    <LikeButton id={printLikeId(design.id)} name={`the ${design.name} printed card`} className="shrink-0" />
                  </div>
                  <p className="mt-1 text-[0.84rem] text-fg/85">{design.meaning} · {design.sizes.map((s) => s.label).join(", ")}</p>
                  <details className="mt-2 text-[0.92rem] leading-relaxed text-fg/85">
                    <summary className="cursor-pointer">Design details</summary>
                    <p className="mt-2">{design.description}</p>
                  </details>
                  <div><UnlikeButton id={printLikeId(design.id)} name={`the ${design.name} printed card`} /></div>
                  <div className="mt-auto flex items-center justify-between gap-2 pt-4">
                    <Link href={`/demo/${data.templateId}`} className="flex min-h-11 items-center text-sm font-medium text-brand hover:underline">Digital preview</Link>
                    <ButtonLink href={`/studio/new?template=${data.templateId}&print=${design.id}`} prefetch={false} size="md" className="!px-4">
                      Use this shape <ArrowRight size={16} />
                    </ButtonLink>
                  </div>
                </li>
              );
            })}
          </ul>

          <section className="mt-24 rounded-3xl border border-fg/10 bg-page-2 px-6 py-14 text-center">
            <h2 className="display text-4xl sm:text-6xl">Start with the web card.</h2>
            <p className="mx-auto mt-4 max-w-md text-fg/85">
              Design your invitation first. The printed card is made from it in a few taps, whenever you are ready.
            </p>
            <ButtonLink href="/templates" size="lg" className="mt-8">Browse the designs</ButtonLink>
          </section>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
