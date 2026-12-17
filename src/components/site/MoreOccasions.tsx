"use client";

import { ChevronDown } from "lucide-react";
import { useState, type ReactNode } from "react";

export function MoreOccasions({ count, children }: { count: number; children: ReactNode }) {
  const [expanded, setExpanded] = useState(false);
  if (!count) return null;
  return (
    <>
      <button type="button" aria-expanded={expanded} aria-controls="other-occasions" onClick={() => setExpanded(!expanded)}>
        {expanded ? "Show fewer" : `${count} more occasions`}
        <ChevronDown aria-hidden="true" />
      </button>
      <div id="other-occasions" hidden={!expanded}>{children}</div>
    </>
  );
}
