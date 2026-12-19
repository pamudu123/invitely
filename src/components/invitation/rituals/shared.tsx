"use client";

import type { InvitationData } from "@/lib/invitation/types";
import { getOccasion } from "@/lib/invitation/occasions";
import { formatLongDate } from "@/lib/invitation/time";

export interface RitualProps {
  data: InvitationData;
  guestName?: string;
  /** Fired on the guest's first gesture. Used to start music. */
  onOpen: () => void;
  /** Fired when the opening animation has finished. */
  onDone: () => void;
}

/** Names and occasion shown on every cover. */
export function CoverTitle({
  data,
  guestName,
  className = "",
  showDate = false,
}: {
  data: InvitationData;
  guestName?: string;
  className?: string;
  showDate?: boolean;
}) {
  const occ = getOccasion(data.occasion);
  const long = (data.name1 + data.name2).length > 22;
  return (
    <div className={`inv-cover-title text-center ${className}`}>
      <p className="inv-kicker opacity-80">
        {guestName ? `For ${guestName}` : ["festive", "sports", "career"].includes(data.occasion) && data.kicker ? data.kicker : `${occ.label} invitation`}
      </p>
      <h1 className={`inv-names mt-4 ${long ? "inv-names-long" : ""}`}>
        <span className="block" style={{ fontSize: "0.72em" }}>{data.name1}</span>
        {data.name2 ? (
          <>
            <span className="inv-amp" style={{ color: "currentColor", opacity: 0.7, fontSize: "0.36em" }}>&amp;</span>
            <span className="block" style={{ fontSize: "0.72em" }}>{data.name2}</span>
          </>
        ) : null}
      </h1>
      {showDate ? <p className="inv-kicker mt-5 opacity-70" suppressHydrationWarning>{formatLongDate(data.date)}</p> : null}
    </div>
  );
}

export function Hint({ text, className = "" }: { text: string; className?: string }) {
  return (
    <p className={`inv-kicker flex items-center justify-center gap-3 ${className}`}>
      <span className="h-px w-6 bg-current opacity-40" />
      <span className="inv-hint">{text}</span>
      <span className="h-px w-6 bg-current opacity-40" />
    </p>
  );
}
