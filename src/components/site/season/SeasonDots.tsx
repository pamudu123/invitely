"use client";

import { useId } from "react";
import { setSeason, useSeason } from "@/lib/client/season";
import { seasonIds, seasons } from "@/lib/season";

/** Four small round season buttons in a pill, for beside a call to action. The page changes at once. */
export function SeasonDots({ className = "" }: { className?: string }) {
  const season = useSeason();
  const name = useId();
  return (
    <fieldset className={`season-dots ${className}`}>
      <legend className="sr-only">Site theme</legend>
      {seasonIds.map((s) => (
        <label key={s} className={`season-dot season-option-${s}`} title={`${seasons[s].label}: ${seasons[s].note}`}>
          <input type="radio" name={name} value={s} checked={season === s} onChange={() => setSeason(s)} className="sr-only" />
          <span className="season-swatch" aria-hidden="true"><i className="season-mark" /></span>
          <span className="sr-only">{seasons[s].label}</span>
        </label>
      ))}
    </fieldset>
  );
}
