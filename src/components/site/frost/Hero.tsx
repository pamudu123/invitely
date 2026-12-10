"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { BySeason } from "@/components/site/season/BySeason";
import { SeasonDots } from "@/components/site/season/SeasonDots";
import { SnowGlobe } from "./Globe";
import { Falling, Horizon, Sky } from "./Scenery";
import "./frost.css";

export function FrostHero() {
  return (
    <section className="frost-hero">
      <Sky />
      <Horizon />
      <Falling />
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
      <div className="frost-globe-wrap"><SnowGlobe /></div>
    </section>
  );
}
