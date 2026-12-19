import type { CSSProperties, ReactNode } from "react";
import { contrast, getFontPair, getPalette } from "@/lib/invitation/theme";
import { dateParts, formatTime } from "@/lib/invitation/time";
import type { InvitationData, LanguageId } from "@/lib/invitation/types";
import { Names } from "./hero-parts";
import { Divider } from "./ornaments";

interface PalaceProps {
  data: InvitationData;
  lang?: LanguageId;
  kicker?: string;
  format?: "web" | "story" | "portrait";
  wash?: number;
  greeting?: ReactNode;
  footer?: ReactNode;
}

/** The web invitation and the exported card share the same lettering and artwork. */
export function Palace({ data, lang = "en", kicker = data.kicker, format = "web", wash = 100, greeting, footer }: PalaceProps) {
  const date = dateParts(data.date, lang);
  const palette = getPalette(data.theme);
  const longest = Math.max(data.name1.length, data.name2.length, 1);
  const { glyph } = getFontPair(data.theme.fontPair);
  // Keep the lettering legible on the fixed midnight artwork, even with a light paper palette.
  const style = {
    "--palace-gold": contrast(palette.accent, "#051124") >= 4.5 ? palette.accent : "#F1C88F",
    "--palace-ink": contrast(palette.ink, "#051124") >= 4.5 ? palette.ink : "#FFF1DA",
    "--palace-fit": Math.max(5, 63 / (longest * glyph)),
  } as CSSProperties;

  return (
    <div className="inv-palace" data-format={format} style={style}>
      {/* An image element lets the card exporter embed the artwork in the download. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="inv-palace-art" src={format === "portrait" ? "/collection/mehfil-card.webp" : "/collection/mehfil.webp"} alt="" style={{ opacity: wash / 100 }} />
      <div className={format === "web" ? "inv-palace-copy inv-rise" : "inv-palace-copy"}>
        {greeting}
        {kicker && <p className="inv-kicker">{kicker}</p>}
        <Divider kind={data.theme.ornament} />
        <Names data={data} />
        <Divider kind={data.theme.ornament} />
        {data.subline && <p className="inv-palace-subline">{data.subline}</p>}
        <div className="inv-palace-details">
          <time dateTime={data.date}>
            {date.month}
            <strong>{date.day}</strong>
            {date.year}
          </time>
          <div>
            {data.venueName}
            {data.venueAddress && <address>{data.venueAddress}</address>}
          </div>
          <div>
            {date.weekday}
            {data.time && <time dateTime={data.time}>{formatTime(data.time)}</time>}
          </div>
        </div>
        {footer}
      </div>
    </div>
  );
}
