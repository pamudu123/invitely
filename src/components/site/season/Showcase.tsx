"use client";

import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { useRef, useState } from "react";
import { PrintPreview } from "@/components/cards/PrintPreview";
import { DesignPreview } from "@/components/site/DesignPreview";
import { LikeButton } from "@/components/site/LikeButton";
import { FluidCover } from "@/components/site/TemplateCover";
import { useSeason } from "@/lib/client/season";
import { getPrintDesign } from "@/lib/invitation/cards";
import { showcase, showcaseData } from "@/lib/invitation/showcase";
import { createFromTemplate, getTemplate, templates, watercolours } from "@/lib/invitation/templates";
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
                <div className="home-mount"><FluidCover data={item} /></div>
                <span>{template.name} <ArrowUpRight /></span>
              </button>
              <LikeButton id={template.id} name={template.name} className="absolute top-3 right-3" />
            </li>
          );
        })}
      </ul>
      <Link href="/templates" className="home-link">View all {templates.length} designs <ArrowRight /></Link>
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
  const [index, setIndex] = useState(0);
  const template = watercolours.find((item) => item.season === season)!;
  const card = getPrintDesign(printed[index]);
  const data = createFromTemplate(template.id);

  return (
    <div className="print-samples" role="group" aria-label="Sample printed cards">
      <div className="print-scene" aria-hidden="true">
        <div className="print-stack" key={card.id}>
          <div><PrintPreview design={card} data={data} width={240} side="back" /></div>
          <div><PrintPreview design={card} data={data} width={240} /></div>
        </div>
      </div>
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
