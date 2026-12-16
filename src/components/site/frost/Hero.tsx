"use client";

import Link from "next/link";
import { useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { BySeason } from "@/components/site/season/BySeason";
import { SeasonDots } from "@/components/site/season/SeasonDots";
import { TemplateCover } from "@/components/site/TemplateCover";
import { useSeason } from "@/lib/client/season";
import { showcase, showcaseData, showcaseName } from "@/lib/invitation/showcase";
import { palettes } from "@/lib/invitation/theme";
import "./frost.css";

const count = showcase.length;
/** A drag this long, in pixels, counts as a swipe */
const SWIPE = 40;

/** A cover that fills its device, whatever width CSS gives it. Drawn afresh, with a fade, when the design changes. */
function Cover({ index }: { index: number }) {
  const season = useSeason();
  const s = showcase[index];
  const data = showcaseData(s.id, s.palette[season], s.a, s.b, s.venue, s.place);
  return (
    <span key={s.id} className="frost-cover" style={{ aspectRatio: "390 / 844", containerType: "inline-size" }}>
      {/* tan(atan2()) turns the length ratio into a plain number for scale() */}
      <span className="absolute left-0 top-0 block origin-top-left" style={{ transform: "scale(tan(atan2(100cqw, 390px)))" }}>
        <TemplateCover data={data} width={390} />
      </span>
    </span>
  );
}

/** Three designs, the middle one in the phone. Visitors move through all of them, or pick one by its dot. */
function Stage() {
  const season = useSeason();
  const [active, setActive] = useState(1);
  const drag = useRef<{ x: number; swiped: boolean } | null>(null);
  const at = (step: number) => (active + step + count) % count;
  const move = (step: number) => setActive(at(step));

  const all = showcase.map((s) => ({ id: s.id, name: showcaseName(s.id), colour: palettes.find((p) => p.id === s.palette[season]) }));
  const front = showcase[active];
  const palette = front.palette[season];
  const colour = all[active].colour?.label ?? "";
  const name = all[active].name;
  const href = `/studio/new?template=${front.id}&palette=${palette}`;

  const release = (e: PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.x;
    d.swiped = Math.abs(dx) > SWIPE;
    if (d.swiped) move(dx < 0 ? 1 : -1);
  };

  return (
    <div className="frost-stage-wrap" role="group" aria-label="Designs">
      <div
        className="frost-stage"
        onPointerDown={(e) => (drag.current = { x: e.clientX, swiped: false })}
        onPointerUp={release}
        onPointerCancel={() => (drag.current = null)}
        // A swipe that ends on a card must not also count as a click on it
        onClickCapture={(e) => {
          if (drag.current?.swiped) {
            e.preventDefault();
            e.stopPropagation();
          }
          drag.current = null;
        }}
      >
        <button type="button" className="frost-device frost-device-0" onClick={() => move(-1)} aria-label={`Show ${showcaseName(showcase[at(-1)].id)}`}>
          <Cover index={at(-1)} />
        </button>
        <Link href={href} className="frost-device frost-device-1" aria-label={`Start with ${name} in ${colour}`} draggable={false}>
          <Cover index={active} />
        </Link>
        <button type="button" className="frost-device frost-device-2" onClick={() => move(1)} aria-label={`Show ${showcaseName(showcase[at(1)].id)}`}>
          <Cover index={at(1)} />
        </button>
      </div>
      <div className="frost-pick">
        <ul>
          {all.map((d, i) => (
            <li key={d.id}>
              <button
                type="button"
                aria-pressed={active === i}
                aria-label={`Show ${d.name} in ${d.colour?.label ?? ""}`}
                title={d.name}
                onClick={() => setActive(i)}
                style={{ "--a": d.colour?.bg, "--b": d.colour?.deep } as CSSProperties}
              >
                <i />
              </button>
            </li>
          ))}
        </ul>
        <p aria-live="polite"><b>{name}</b><small>{colour}</small></p>
      </div>
    </div>
  );
}

export function FrostHero() {
  return (
    <section className="frost-hero">
      <div className="frost-in">
        <div className="frost-copy">
          <h1>Invitations that open like a ceremony</h1>
          <p className="frost-lede">Digital invitations for weddings and every celebration.</p>
          <div className="frost-actions">
            <Link href="/templates" className="frost-btn">Start designing free</Link>
            <Link href="/#openings" className="frost-link">See the openings</Link>
          </div>
          <div className="frost-season">
            <span className="frost-season-label">
              Season
              <b><BySeason winter="Winter" spring="Spring" summer="Summer" autumn="Autumn" /></b>
            </span>
            <SeasonDots />
          </div>
        </div>
        <Stage />
      </div>
    </section>
  );
}
