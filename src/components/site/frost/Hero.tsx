"use client";

import { ArrowRight, Flower2, Leaf, Play, Snowflake, Sun } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { DesignPreview } from "@/components/site/DesignPreview";
import { ShowcaseCover } from "@/components/site/TemplateCover";
import { setSeason, useSeason } from "@/lib/client/season";
import { createFromTemplate, watercolours } from "@/lib/invitation/templates";
import { seasons } from "@/lib/season";
import "./hero.css";

const symbols = { spring: Flower2, summer: Sun, autumn: Leaf, winter: Snowflake };

export function FrostHero() {
  const season = useSeason();
  const [preview, setPreview] = useState<number | null>(null);
  const active = watercolours.findIndex((item) => item.season === season);
  const design = watercolours[active];
  const sample = preview === null ? null : watercolours[preview];
  const step = (by: number) => setPreview((i) => ((i ?? active) + by + watercolours.length) % watercolours.length);

  return (
    <section className="showcase-hero">
      <div className="showcase-scene">
        <Image src={`/collection/${season}.webp`} alt="" fill preload sizes="(max-width: 760px) 150vw, (max-width: 1200px) 84vw, 66vw" className="showcase-photo" />
        <button type="button" aria-label={`Open ${design.name} invitation demo`} aria-haspopup="dialog" className="showcase-phone" onClick={() => setPreview(active)}>
          <ShowcaseCover data={createFromTemplate(design.id)} />
        </button>
      </div>
      <div className="frost-in">
        <div className="showcase-copy">
          <p className="showcase-eyebrow">Digital invitations</p>
          <h1>Invitations that<br /><em>come to life.</em></h1>
          <p className="showcase-description">Create a personalised invitation, share it with a link and track every RSVP in one place.</p>
          <div className="showcase-actions">
            <Link href="/templates" className="frost-btn">Explore designs <ArrowRight size={18} strokeWidth={1.7} /></Link>
            <button className="showcase-demo" type="button" aria-haspopup="dialog" onClick={() => setPreview(active)}>
              <span><Play size={14} fill="currentColor" strokeWidth={1} /></span>Live demo
            </button>
          </div>
          <div className="showcase-seasons" role="group" aria-label="Choose a season">
            {watercolours.map(({ season: id }) => {
              const Icon = symbols[id];
              return (
                <button key={id} type="button" aria-pressed={season === id} onClick={() => setSeason(id)}>
                  <Icon size={17} strokeWidth={1.6} aria-hidden="true" />{seasons[id].label}
                </button>
              );
            })}
          </div>
        </div>
      </div>
      {sample && (
        <DesignPreview
          id={sample.id}
          name={sample.name}
          meaning={sample.meaning}
          occasion={sample.occasion}
          hasOpening
          startWithOpening
          place={seasons[sample.season].label}
          useHref={`/studio/new?template=${sample.id}`}
          onClose={() => setPreview(null)}
          onPrevious={() => step(-1)}
          onNext={() => step(1)}
        />
      )}
    </section>
  );
}
