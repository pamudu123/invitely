import type { CSSProperties, ReactNode } from "react";
import { isStorybook, type StationeryId } from "@/lib/invitation/stationery";
import { initials } from "@/lib/invitation/templates";
import { getFontPair } from "@/lib/invitation/theme";
import { dateParts, formatLongDate, formatTime } from "@/lib/invitation/time";
import type { InvitationData, LanguageId } from "@/lib/invitation/types";
import { Names } from "./hero-parts";
import { Divider } from "./ornaments";

interface Props {
  data: InvitationData;
  layout: StationeryId;
  format?: "web" | "story" | "card";
  lang?: LanguageId;
  kicker?: string;
  greeting?: ReactNode;
  footer?: ReactNode;
}

export function IllustratedCard({ data, layout, lang = "en", format = "web", kicker = data.kicker, greeting, footer }: Props) {
  const scene = isStorybook(layout);
  const tall = scene && format !== "card";
  const date = dateParts(data.date, lang);
  const longest = Math.max(1, data.name1.length, data.name2.length);
  const fit = (scene && !tall ? 40 : 72) / (longest * getFontPair(data.theme.fontPair).glyph);
  // Paper designs can grow vertically on the web. Let full names wrap before
  // shrinking script to the size of body text. Leave output for print unchanged.
  const minSize = format === "web" && !scene ? 9 : 4;
  const style = { "--name-fit": Math.max(minSize, fit) + "cqw" } as CSSProperties;
  const art = "/collection/" + layout + ".webp";
  // The card exporter embeds image elements, including the transparent floral corners.
  const picture = (className: string) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img className={className} src={art} alt="" />
  );
  const dateLine = <time className="iv-date" dateTime={data.date}>{formatLongDate(data.date, lang)}</time>;
  return (
    <div className={scene ? "iv-sheet iv-scene" : "iv-sheet"} data-design={layout} data-format={format} style={style}>
      {scene && picture("iv-landscape")}
      {layout === "nilmal" && <>{picture("iv-spray")}{picture("iv-spray iv-spray-end")}</>}
      <div className="iv-letter">
        {layout === "poruwa" && picture("iv-couple")}
        {layout === "siyapatha" && <span className="iv-initials" aria-hidden="true">{initials(data)}</span>}
        {greeting}
        {data.hostsLine && !tall && <p className="iv-parents">{data.hostsLine}</p>}
        {kicker && <p className="inv-kicker">{kicker}</p>}
        <Names data={data} />
        {!tall && <Divider kind={data.theme.ornament} className="iv-rule" />}
        {tall && dateLine}
        <div className="iv-location">
          {data.subline && <p className="iv-invite">{data.subline}</p>}
          <div className="iv-when">
            {layout === "poruwa" ? (
              <time dateTime={data.date} className="iv-column">{date.month}<b>{date.day}</b>{date.year}</time>
            ) : !tall && dateLine}
            <div>
              <p className="iv-hour">{layout === "poruwa" && date.weekday && date.weekday + " · "}{formatTime(data.time)}</p>
              <p className="iv-venue">{data.venueName}</p>
              {data.venueAddress && <p className="iv-address">{data.venueAddress}</p>}
            </div>
          </div>
          {footer}
        </div>
      </div>
      {layout === "siyapatha" && picture("iv-pond")}
    </div>
  );
}
