import type { CSSProperties } from "react";
import { Names, PhotoOrPlaceholder } from "@/components/invitation/hero-parts";
import { CornerFrame, Crest, Divider } from "@/components/invitation/ornaments";
import { Hero } from "@/components/invitation/sections";
import { PhoneFrame } from "@/components/ui/kit";
import { getLabels } from "@/lib/invitation/labels";
import { createFromTemplate, initials } from "@/lib/invitation/templates";
import { themeVars } from "@/lib/invitation/theme";
import { dateParts, formatLongDate } from "@/lib/invitation/time";
import type { InvitationData } from "@/lib/invitation/types";

/** The homepage samples typeset their details at the displayed width. */
export function ShowcaseCover({ data }: { data: InvitationData }) {
  const { hero, ornament } = data.theme;
  const painted = hero === "watercolour";
  const date = dateParts(data.date);
  return (
    <div className="showcase-cover inv-shell inv-paper" data-layout={hero} style={themeVars(data.theme)} aria-hidden="true">
      {painted && <div className="inv-landscape" style={{ backgroundImage: `url(/collection/${data.templateId}.webp)` }} />}
      {hero === "photo" && <div className="cover-sunset"><PhotoOrPlaceholder data={data} scene /></div>}
      {(hero === "classic" || hero === "monogram") && (
        <CornerFrame kind={ornament} size={32} inset={6} color="var(--inv-accent)" />
      )}
      <div className="cover-copy">
        {hero === "classic" && <Crest kind={ornament} className="cover-crest" />}
        {hero === "monogram" && <span className="cover-monogram">{initials(data)}</span>}
        <p className="cover-kicker">{data.kicker}</p>
        {hero === "arch" && (
          <div className="cover-arch inv-arch">
            <Crest kind={ornament} />
            <span>{initials(data)}</span>
          </div>
        )}
        <Names data={data} />
        {data.subline && <p>{data.subline}</p>}
        {!painted && <Divider kind={ornament} className="cover-divider" />}
        <p className="cover-date">{painted ? `${date.day} ${date.month} ${date.year}` : formatLongDate(data.date)}</p>
        <p>{data.venueName}</p>
      </div>
    </div>
  );
}

/** Static cover of a template, drawn at true phone size and scaled down. */
export function TemplateCover({
  templateId,
  data,
  width = 240,
  bare = true,
  className = "",
}: {
  templateId?: string;
  data?: InvitationData;
  width?: number;
  bare?: boolean;
  className?: string;
}) {
  const d = data ?? createFromTemplate(templateId ?? "pahana");
  const style = { ...themeVars(d.theme), ["--inv-screen" as string]: "844px" } as CSSProperties;
  return (
    <PhoneFrame width={width} bare={bare} className={className}>
      <div className="inv-shell pointer-events-none absolute inset-0 overflow-hidden" style={style} aria-hidden="true">
        <div className="inv-root h-full">
          <Hero data={d} labels={getLabels("en")} lang="en" phase="before" />
        </div>
      </div>
    </PhoneFrame>
  );
}

/** Cover that scales with its column, so grids work at any width. */
export function FluidCover({ templateId, data }: { templateId?: string; data?: InvitationData }) {
  return (
    <div className="relative w-full overflow-hidden" style={{ aspectRatio: "390 / 844", containerType: "inline-size" }}>
      {/* tan(atan2()) turns the length ratio into a plain number for scale() */}
      <div className="absolute left-0 top-0 origin-top-left" style={{ transform: "scale(tan(atan2(100cqw, 390px)))" }}>
        <TemplateCover templateId={templateId} data={data} width={390} />
      </div>
    </div>
  );
}
