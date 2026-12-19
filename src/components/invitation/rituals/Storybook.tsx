"use client";

import { useEffect, useRef, useState } from "react";
import { initials } from "@/lib/invitation/templates";
import { formatLongDate } from "@/lib/invitation/time";
import { CornerFrame, Crest, Divider } from "../ornaments";
import { Hint, SkipButton, type RitualProps } from "./shared";
import "./storybook.css";

export function Storybook({ data, guestName, onOpen, onDone }: RitualProps) {
  const [phase, setPhase] = useState<"closed" | "opening" | "done">("closed");
  const kind = data.theme.ornament;
  const hint = data.ritualHint || "Tap the rings to open";

  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  function finish() {
    window.clearTimeout(timer.current);
    setPhase("done");
    onDone();
  }

  function open(skip: boolean) {
    if (phase === "closed") onOpen();
    if (skip || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return finish();
    setPhase("opening");
    timer.current = window.setTimeout(finish, 3400);
  }

  return (
    <div className="iv-book" data-phase={phase}>
      <div className="iv-leaf" aria-hidden="true"><CornerFrame kind={kind} /></div>
      <div className="iv-leaf iv-leaf-right" aria-hidden="true"><CornerFrame kind={kind} /></div>
      <div className="iv-book-title">
        <Crest kind={kind} className="iv-book-crest" />
        {guestName && <p className="inv-kicker">For {guestName}</p>}
        <p className="iv-book-names">{data.name1}{data.name2 && <> &amp; {data.name2}</>}</p>
        <p className="inv-kicker">{formatLongDate(data.date, data.language)}</p>
        <button type="button" aria-label={hint} onClick={() => open(false)} disabled={phase !== "closed"}>
          <svg viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="2.3" aria-hidden="true">
            <circle cx="39" cy="53" r="20" /><circle cx="61" cy="53" r="20" />
            <path d="M54 25l4-4h7l4 4-8 8zM54 25h15M61 26v6" />
          </svg>
        </button>
        <Hint text={hint} />
        <Divider kind={kind} className="iv-book-rule" />
      </div>
      {phase === "opening" && (
        <div className="iv-book-glow" aria-hidden="true">
          <svg viewBox="0 0 300 270">
            <path pathLength="1" d="M150 244C122 209 20 149 20 82C20 6 116 1 150 70C184 1 280 6 280 82C280 149 178 209 150 244Z" />
          </svg>
          <span>{initials(data)}</span>
          {Array.from({ length: 32 }, (_, i) => (
            <i key={i} style={{
              left: ((i * 37) % 100) + "%", animationDelay: (0.35 + (i % 9) * 0.13) + "s",
              animationDuration: (1.7 + (i % 5) * 0.26) + "s",
            }} />
          ))}
        </div>
      )}
      {phase !== "done" && <SkipButton className="!opacity-100 rounded-full bg-black/70 text-white" onSkip={() => open(true)} />}
    </div>
  );
}
