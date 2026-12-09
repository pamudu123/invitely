"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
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
        <h1>Invitations that open like a <em>ceremony</em></h1>
        <div className="frost-actions">
          <Link href="/templates" className="frost-btn">Start designing free <ArrowRight size={18} /></Link>
          <SeasonDots />
        </div>
      </div>
      <div className="frost-globe-wrap"><SnowGlobe /></div>
    </section>
  );
}
