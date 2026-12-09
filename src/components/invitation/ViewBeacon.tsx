"use client";

import { useEffect } from "react";
import { recordViewAction } from "@/app/actions/views";
import { isOwnCard } from "@/lib/client/cards";

const KEY = "invitely:seen:v1";
const DAY = 86_400_000;

/** Reports a view once a day per device. Devices that manage this card are not counted. */
export function ViewBeacon({ slug, guestToken }: { slug: string; guestToken: string | null }) {
  useEffect(() => {
    if (isOwnCard(slug)) return;
    const id = `${slug}|${guestToken ?? ""}`;
    let seen: Record<string, number> = {};
    try {
      const raw: unknown = JSON.parse(window.localStorage.getItem(KEY) ?? "{}");
      if (raw && typeof raw === "object") seen = raw as Record<string, number>;
    } catch {
      seen = {};
    }
    const now = Date.now();
    if (now - (Number(seen[id]) || 0) < DAY) return;
    try {
      // Written before the call, so a second mount or tab does not count again.
      const fresh = Object.fromEntries(Object.entries(seen).filter(([, t]) => now - Number(t) < DAY));
      window.localStorage.setItem(KEY, JSON.stringify({ ...fresh, [id]: now }));
    } catch {
      // Private browsing. The view is still counted, at most once per page load.
    }
    void recordViewAction(slug, guestToken).catch(() => undefined);
  }, [slug, guestToken]);
  return null;
}
