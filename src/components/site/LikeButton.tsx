"use client";

import { Heart } from "lucide-react";
import { useState } from "react";
import { changeLike, useLikes } from "@/lib/client/likes";

const compact = new Intl.NumberFormat("en", { notation: "compact" });

export function LikeButton({ id, name, className = "" }: { id: string; name: string; className?: string }) {
  const { counts, mine, pending, error } = useLikes();
  const [animating, setAnimating] = useState(false);
  const liked = mine.includes(id);
  const busy = pending.includes(id);
  const count = counts[id] ?? 0;

  return (
    <span className={`inline-flex ${className}`}>
      <button
        type="button"
        aria-pressed={liked}
        disabled={liked || busy}
        title={error === id ? "Could not save. Check your connection and allow cookies." : liked ? "Already liked" : undefined}
        aria-label={`Like ${name}. ${count === 1 ? "1 like" : `${count} likes`}${liked ? ", including yours" : ""}`}
        onClick={() => {
          if (changeLike(id, true)) setAnimating(true);
        }}
        className="relative inline-flex h-11 min-w-11 touch-manipulation select-none items-center justify-center gap-1.5 rounded-full border border-fg/15 bg-page-2 px-3 text-[0.86rem] font-bold tabular-nums text-fg shadow-[0_6px_18px_-8px_color-mix(in_srgb,var(--color-fg)_55%,transparent)] outline-none transition-transform duration-200 hover:scale-105 focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 active:scale-90"
      >
        <Heart size={19} strokeWidth={2.2} className="text-heart" fill={liked ? "currentColor" : "none"} aria-hidden="true" />
        {count ? compact.format(count) : null}
        {animating && (
          <Heart
            size={20}
            fill="currentColor"
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1 animate-like-rise text-heart"
            onAnimationEnd={() => setAnimating(false)}
          />
        )}
      </button>
    </span>
  );
}

/** Shown only once the design is liked on this device. */
export function UnlikeButton({ id, name }: { id: string; name: string }) {
  const { mine, pending } = useLikes();
  if (!mine.includes(id)) return null;
  return (
    <button
      type="button"
      aria-label={`Remove ${name} from your likes`}
      disabled={pending.includes(id)}
      onClick={() => changeLike(id, false)}
      className="min-h-11 text-[0.82rem] font-semibold text-fg/85 underline underline-offset-4 hover:text-fg"
    >
      Remove from your likes
    </button>
  );
}
