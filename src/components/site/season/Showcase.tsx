"use client";

import { ArrowLeft, ArrowRight, ArrowUpRight, X, ZoomIn } from "lucide-react";
import Link from "next/link";
import { useRef, useState, type CSSProperties } from "react";
import { PrintPreview } from "@/components/cards/PrintPreview";
import { QrCode } from "@/components/cards/QrCode";
import { useOrigin } from "@/components/dashboard/links";
import { Divider } from "@/components/invitation/ornaments";
import { DesignPreview } from "@/components/site/DesignPreview";
import { LikeButton } from "@/components/site/LikeButton";
import { ShowcaseCover } from "@/components/site/TemplateCover";
import { useSeason } from "@/lib/client/season";
import { getPrintDesign, printFormat } from "@/lib/invitation/cards";
import { shapeSegments, toSvgPath } from "@/lib/invitation/shapes";
import { showcase, showcaseData } from "@/lib/invitation/showcase";
import { createFromTemplate, getTemplate, watercolours } from "@/lib/invitation/templates";
import { themeVars } from "@/lib/invitation/theme";
import { dateParts } from "@/lib/invitation/time";
import { seasons } from "@/lib/season";

function Arrows({ label, step }: { label: string; step: (direction: number) => void }) {
  return (
    <div className="home-arrows">
      <button type="button" aria-label={`Previous ${label}`} onClick={() => step(-1)}><ArrowLeft /></button>
      <button type="button" aria-label={`Next ${label}`} onClick={() => step(1)}><ArrowRight /></button>
    </div>
  );
}

export function ShowcaseRail() {
  const season = useSeason();
  const [preview, setPreview] = useState<number | null>(null);
  const rail = useRef<HTMLUListElement>(null);
  const featured = watercolours.find((item) => item.season === season)!;
  const items = [
    createFromTemplate(featured.id),
    ...showcase.map((s) => showcaseData(s.id, s.palette[season], s.a, s.b, s.venue, s.place)),
  ];
  const sample = preview === null ? undefined : items[preview];
  const design = sample && getTemplate(sample.templateId);

  function scroll(by: number) {
    const list = rail.current;
    if (!list) return;
    const first = list.children[0] as HTMLElement;
    const second = list.children[1] as HTMLElement;
    const stride = second.offsetLeft - first.offsetLeft;
    const end = list.scrollWidth - list.clientWidth;
    const wrap = by > 0 ? list.scrollLeft >= end - 2 : list.scrollLeft <= 2;
    list.scrollTo({ left: wrap ? (by > 0 ? 0 : end) : list.scrollLeft + stride * by });
  }

  return (
    <section className="frost-in home-section home-gallery" aria-label="Seasonal collection">
      <div className="home-row">
        <h2 className="home-title">The <em>{seasons[season].label}</em> collection</h2>
        <Arrows label="design" step={scroll} />
      </div>
      <ul className="home-rail no-scrollbar" ref={rail}>
        {items.map((item, i) => {
          const template = getTemplate(item.templateId)!;
          return (
            <li key={template.id}>
              <button type="button" onClick={() => setPreview(i)} aria-haspopup="dialog" aria-label={`Preview ${template.name}`}>
                <div className="home-mount"><ShowcaseCover data={item} /></div>
                <span>{template.name} <ArrowUpRight /></span>
              </button>
              <LikeButton id={template.id} name={template.name} className="absolute top-2 right-2" />
            </li>
          );
        })}
      </ul>
      <Link href="/templates" className="home-link">View all designs <ArrowRight /></Link>
      {preview !== null && sample && design && (
        <DesignPreview
          id={design.id}
          sample={sample}
          name={design.name}
          meaning={design.meaning}
          occasion={design.occasion}
          hasOpening={design.theme.ritual !== "none"}
          place={`${preview + 1} of ${items.length}`}
          useHref={`/studio/new?template=${design.id}&palette=${sample.theme.paletteId}`}
          onClose={() => setPreview(null)}
          onPrevious={() => setPreview((preview + items.length - 1) % items.length)}
          onNext={() => setPreview((preview + 1) % items.length)}
        />
      )}
    </section>
  );
}

const printed = ["archway", "sanda", "deco"];

export function PrintedRow() {
  const season = useSeason();
  const origin = useOrigin();
  const dialog = useRef<HTMLDialogElement>(null);
  const [expanded, setExpanded] = useState(false);
  const [index, setIndex] = useState(0);
  const template = watercolours.find((item) => item.season === season)!;
  const card = getPrintDesign(printed[index]);
  const data = createFromTemplate(template.id);
  const date = dateParts(data.date);
  const format = printFormat(card.sizes[0]);
  const height = 100 * card.sizes[0].h / card.sizes[0].w;
  const paper = (
    <svg className="sample-paper" viewBox={`0 0 100 ${height}`}>
      <path d={toSvgPath(shapeSegments(card.shape, 100, height))} fill="var(--inv-bg)" />
      <path d={toSvgPath(shapeSegments(card.shape, 92, height - 8, 4))} fill="none" stroke="var(--inv-accent)" vectorEffect="non-scaling-stroke" />
    </svg>
  );

  return (
    <div className="print-samples" role="group" aria-label="Sample printed cards">
      {/* Keep the small sample legible. The dialog shows both complete print faces. */}
      <button
        type="button"
        className="print-scene"
        aria-label={`Enlarge the front and back of ${card.name}`}
        aria-haspopup="dialog"
        onClick={() => {
          setExpanded(true);
          dialog.current?.showModal();
        }}
        style={{ ...themeVars(data.theme), "--sample-ratio": 100 / height } as CSSProperties}
      >
        <span className="print-pair" data-shape={card.shape} aria-hidden="true">
          <span className="sample-side">
            {paper}
            <span className="sample-kicker">{data.kicker}</span>
            <span className="sample-names">{data.name1}<i>&amp;</i>{data.name2}</span>
            <Divider kind={data.theme.ornament} className="sample-flourish" />
            <span className="sample-date">{date.day} {date.month} {date.year}</span>
            <span className="sample-venue">{data.venueName}</span>
          </span>
          <span className="sample-side">
            {paper}
            <span className="sample-rsvp">RSVP</span>
            <QrCode value={`${origin}/demo/${data.templateId}`} color="#141414" className="sample-qr" />
            <span className="sample-scan">Scan to reply</span>
          </span>
        </span>
        <span className="sample-zoom"><ZoomIn size={20} aria-hidden="true" /></span>
      </button>
      <dialog
        ref={dialog}
        className="print-detail"
        aria-label={`${card.name} print preview`}
        onClose={() => setExpanded(false)}
        onClick={(event) => {
          if (event.target === event.currentTarget) dialog.current?.close();
        }}
      >
        <div>
          <div className="sticky top-0 z-10 flex items-center justify-between bg-page py-2 pl-5 pr-2">
            <h3 className="font-serif text-xl">{card.name}</h3>
            <button type="button" className="grid size-11 place-items-center rounded-full hover:bg-brand/10" aria-label="Close preview" onClick={() => dialog.current?.close()}>
              <X size={22} />
            </button>
          </div>
          <div className="print-faces" style={{ "--face-width": `${format.width}px` } as CSSProperties}>
            {expanded && (["front", "back"] as const).map((side) => (
              <div key={side}>
                <PrintPreview design={card} data={data} width={format.width} side={side} />
              </div>
            ))}
          </div>
        </div>
      </dialog>
      <div className="print-picker">
        <span aria-live="polite">
          <Link className="inline-flex items-center gap-2 hover:underline" href={`/studio/new?template=${template.id}&print=${card.id}`} aria-label={`Start with the ${card.name} printed card`}>
            {card.name} <ArrowUpRight size={19} strokeWidth={1.5} />
          </Link>
        </span>
        <Arrows label="card shape" step={(by) => setIndex((i) => (i + by + printed.length) % printed.length)} />
      </div>
    </div>
  );
}
