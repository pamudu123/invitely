"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { BySeason } from "@/components/site/season/BySeason";
import { SeasonDots } from "@/components/site/season/SeasonDots";
import { TemplateCover } from "@/components/site/TemplateCover";
import { useSeason } from "@/lib/client/season";
import { showcase, showcaseData } from "@/lib/invitation/showcase";
import "./frost.css";

/** Left, front and right. Three designs that look different from each other in every season. */
const stage = ["tharu", "atelier", "cathedral"].map((id) => showcase.find((s) => s.id === id)!);

/** A cover that fills its device, whatever width CSS gives it. */
function Device({ index }: { index: number }) {
  const season = useSeason();
  const s = stage[index];
  const data = showcaseData(s.id, s.palette[season], s.a, s.b, s.venue, s.place);
  return (
    <div className={`frost-device frost-device-${index}`}>
      <div className="relative w-full overflow-hidden" style={{ aspectRatio: "390 / 844", containerType: "inline-size" }}>
        {/* tan(atan2()) turns the length ratio into a plain number for scale() */}
        <div className="absolute left-0 top-0 origin-top-left" style={{ transform: "scale(tan(atan2(100cqw, 390px)))" }}>
          <TemplateCover data={data} width={390} />
        </div>
      </div>
    </div>
  );
}

export function FrostHero() {
  return (
    <section className="frost-hero">
      <div className="frost-copy">
        <p className="frost-eyebrow">
          <i className="season-mark" aria-hidden="true" />
          Digital invitations for weddings and every celebration
        </p>
        <h1>
          <span className="frost-line"><span>Invitations that</span></span>{" "}
          <span className="frost-line"><span>open like a</span></span>{" "}
          <span className="frost-line frost-script">
            <span>
              <em>ceremony</em>
              <svg viewBox="0 0 320 44" className="frost-flourish" aria-hidden="true">
                <path d="M6 30C58 12 120 38 178 24S268 6 314 20" />
                <path d="M226 31c18-2 36-6 52-12" />
              </svg>
            </span>
          </span>
        </h1>
        <div className="frost-actions">
          <Link href="/templates" className="frost-btn">Start designing free <ArrowRight size={18} /></Link>
          <Link href="/#openings" className="frost-ghost">See the openings <ArrowRight size={16} /></Link>
        </div>
        <div className="frost-season">
          <span className="frost-season-label">
            Season
            <b><BySeason winter="Winter" spring="Spring" summer="Summer" autumn="Autumn" /></b>
          </span>
          <SeasonDots />
        </div>
      </div>
      <div className="frost-stage" aria-hidden="true">
        <Device index={0} />
        <Device index={1} />
        <Device index={2} />
      </div>
    </section>
  );
}
