"use client";

import { ArrowRight, RotateCcw } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { InvitationView } from "@/components/invitation/InvitationView";
import { PhoneFrame } from "@/components/ui/kit";
import { useSeason } from "@/lib/client/season";
import { ritualInfo } from "@/lib/invitation/rituals";
import { showcaseData, showcaseWishes } from "@/lib/invitation/showcase";
import { createFromTemplate, watercolours } from "@/lib/invitation/templates";
import { OpeningArt } from "./OpeningArt";

const panes = [
  { id: "seal" },
  { id: "curtain", template: "pihatu", palette: "midnight" },
  { id: "doors", template: "cathedral", palette: "emerald" },
  { id: "gift", template: "mathaka", palette: "clay" },
  { id: "balloon", template: "pop", palette: "lavender" },
  { id: "scratch", template: "golden-year", palette: "noir" },
  { id: "clapper", template: "premiere", palette: "cinema" },
] as const;

export function FrostOpenings() {
  const [active, setActive] = useState(0);
  const [take, setTake] = useState(0);
  const [width, setWidth] = useState(236);
  const season = useSeason();
  const pane = panes[active];
  const data = pane.id === "seal"
    ? createFromTemplate(watercolours.find((item) => item.season === season)!.id)
    : showcaseData(pane.template, pane.palette);

  useEffect(() => {
    const fit = () => {
      const { innerWidth, innerHeight } = window;
      const mobileWidth = Math.min(198, innerWidth - 150, Math.round(innerHeight * 0.215));
      setWidth(innerWidth > 760 ? 236 : Math.max(154, mobileWidth));
    };
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, []);

  return (
    <section id="openings" className="home-openings" aria-labelledby="opening-heading">
      <div className="frost-in home-pair">
        <div>
          <p className="home-caption">Interactive openings</p>
          <h2 className="home-title" id="opening-heading">A little <em>surprise</em></h2>
          <p>Choose an opening, then try it on the phone.</p>
          <div className="opening-options" role="group" aria-label="Opening style">
            {panes.map(({ id }, i) => (
              <button
                key={id}
                type="button"
                aria-label={ritualInfo[id].label}
                title={ritualInfo[id].label}
                aria-pressed={active === i}
                onClick={() => {
                  setActive(i);
                  setTake((n) => n + 1);
                }}
              >
                <OpeningArt id={id} />
              </button>
            ))}
          </div>
          <div className="opening-description" aria-live="polite">
            <h3>{ritualInfo[pane.id].label}</h3>
            <p>{ritualInfo[pane.id].description}</p>
          </div>
          <Link className="home-link" href={`/studio/new?template=${data.templateId}&palette=${data.theme.paletteId}`}>
            Use this design <ArrowRight />
          </Link>
        </div>
        <div className="opening-demo">
          <PhoneFrame width={width}>
            <InvitationView key={`${season}-${active}-${take}`} data={data} embedded lite wishes={showcaseWishes} />
          </PhoneFrame>
          <button type="button" aria-label="Replay opening" title="Replay opening" onClick={() => setTake((n) => n + 1)}>
            <RotateCcw size={18} />
          </button>
        </div>
      </div>
    </section>
  );
}
