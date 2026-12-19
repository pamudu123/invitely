"use client";

import { useState } from "react";
import { CoverTitle, Hint, type RitualProps } from "./shared";

const LEAF = "M0 0C-14 13-49-4-37-43C-30-68-11-81 0-118C9-83 31-68 37-43C49-4 14 13 0 0Z";
const VEINS = "M0 0Q3-50 0-115M0-6Q25-13 35-34M1-6Q16-5 27-12M1-19Q27-35 30-60M1-37Q20-52 21-75M1-59Q13-69 12-87";

const leaves = [
  { open: -74, closed: -28, scale: 0.86, delay: 220 },
  { open: 74, closed: 28, scale: 0.86, delay: 220 },
  { open: -48, closed: -19, scale: 0.94, delay: 140 },
  { open: 48, closed: 19, scale: 0.94, delay: 140 },
  { open: -23, closed: -8, scale: 1, delay: 60 },
  { open: 23, closed: 8, scale: 1, delay: 60 },
  { open: 0, closed: 0, scale: 1.04, delay: 0 },
];

/**
 * Accept the betel. In Sri Lanka an invitation is offered with a sheaf of betel leaves.
 * The guest takes it, the leaves fan open, and the invitation is theirs.
 */
export function BetelRitual({ data, guestName, onOpen, onDone }: RitualProps) {
  const [open, setOpen] = useState(false);

  const accept = () => {
    if (open) return;
    setOpen(true);
    onOpen();
    window.setTimeout(onDone, 2500);
  };

  return (
    <div
      className="absolute inset-0 overflow-hidden"
      style={{
        background:
          "radial-gradient(90% 60% at 50% 72%, color-mix(in srgb, var(--inv-accent) 22%, var(--inv-deep)), var(--inv-deep) 75%)",
        color: "var(--inv-on-deep)",
      }}
    >
      <div className="relative z-10 flex h-full flex-col items-center justify-center gap-[9cqh] px-6 pb-14 pt-6">
        <CoverTitle data={data} guestName={guestName} />

        <button type="button" onClick={accept} aria-label={data.ritualHint || "Tap the leaves to open"} className="relative flex flex-col items-center outline-none">
          <svg viewBox="-150 -140 300 190" className="w-auto overflow-visible" style={{ height: "min(35cqh, 15rem, 58cqw)" }} aria-hidden="true">
            <defs>
              <linearGradient id="betel-brass" x1="0" x2="1">
                <stop offset="0" stopColor="#6f5220" />
                <stop offset="0.4" stopColor="#ecd08f" />
                <stop offset="1" stopColor="#7a5a22" />
              </linearGradient>
              <linearGradient id="betel-leaf" x1="0" y1="0" x2="1" y2=".4">
                <stop stopColor="#123729" />
                <stop offset=".35" stopColor="#568051" />
                <stop offset=".55" stopColor="#254a30" />
                <stop offset=".84" stopColor="#427049" />
                <stop offset="1" stopColor="#143c26" />
              </linearGradient>
            </defs>
            {/* Brass tray */}
            <ellipse cx="0" cy="30" rx="118" ry="13" fill="#4f3a16" />
            <ellipse cx="0" cy="26" rx="118" ry="13" fill="url(#betel-brass)" />
            <ellipse cx="0" cy="24" rx="100" ry="9" fill="#3d2c10" opacity="0.5" />
            {leaves.map((l, i) => (
              <g
                key={i}
                style={{
                  transformOrigin: "0px 22px",
                  transform: `translate(0px, 22px) rotate(${open ? l.open : l.closed}deg) scale(${l.scale})`,
                  transition: `transform 1.4s cubic-bezier(0.22,1,0.36,1) ${l.delay}ms`,
                }}
              >
                <path d={LEAF} fill="url(#betel-leaf)" stroke="#c8ab64" strokeWidth=".85" />
                <g fill="none" stroke="#e6cc80" strokeOpacity=".72" strokeWidth=".72" strokeLinecap="round">
                  <path d={VEINS} />
                  <path d={VEINS} transform="scale(-1 1)" />
                </g>
              </g>
            ))}
            {/* Tie */}
            <rect x="-9" y="12" width="18" height="12" rx="3" fill="url(#betel-brass)" />
          </svg>
          <Hint text={data.ritualHint || "Tap the leaves to open"} className={`mt-6 transition-opacity duration-500 ${open ? "opacity-0" : "opacity-90"}`} />
        </button>
      </div>

      <div
        className="pointer-events-none absolute left-1/2 top-[64%] z-20 aspect-square w-[320cqmax] rounded-full"
        style={{
          background:
            "radial-gradient(circle, var(--inv-bg) 0%, var(--inv-bg) 34%, color-mix(in srgb, #f3e3a8 50%, var(--inv-bg)) 44%, rgba(240,225,160,0.3) 54%, transparent 66%)",
          transform: `translate(-50%, -50%) scale(${open ? 1 : 0})`,
          transition: "transform 1.6s cubic-bezier(0.6, 0, 0.3, 1) 0.95s",
        }}
      />
    </div>
  );
}
