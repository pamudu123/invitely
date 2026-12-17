import { useEffect, useSyncExternalStore } from "react";
import type { LikesSnapshot } from "@/lib/invitation/likes";

interface LikesState {
  // Keep the original sort order while the displayed counts change.
  totals: Record<string, number> | null;
  counts: Record<string, number>;
  mine: string[];
  pending: string[];
  error: string | null;
}

const empty: LikesState = { totals: null, counts: {}, mine: [], pending: [], error: null };
let state = empty;
let started = false;
let channel: BroadcastChannel | undefined;
let queue = Promise.resolve();
const listeners = new Set<() => void>();

function set(patch: Partial<LikesState>) {
  state = { ...state, ...patch };
  listeners.forEach((l) => l());
}

async function request(change?: { id: string; liked: boolean }) {
  const res = await fetch("/api/likes", change ? {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(change),
    keepalive: true,
  } : { cache: "no-store" });
  if (!res.ok) throw new Error(String(res.status));
  const { totals, mine }: LikesSnapshot = await res.json();
  set({ totals: state.totals ?? totals, counts: totals, mine });
}

function refresh() {
  queue = queue.then(async () => {
    // Two newly opened tabs must share the first server-issued cookie.
    if (!state.totals && navigator.locks) {
      await navigator.locks.request("invitely-likes-init", () => request());
    } else {
      await request();
    }
  }).catch(() => {
    // Keep the last confirmed snapshot while offline.
  });
}

function start() {
  if (started) return;
  started = true;
  refresh();
  if (typeof BroadcastChannel !== "undefined") {
    channel = new BroadcastChannel("invitely-likes");
    channel.onmessage = refresh;
  }
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") refresh();
  });
  window.addEventListener("online", refresh);
}

/** Set a desired state, never an increment. Shared by all copies of a card. */
export function changeLike(id: string, liked: boolean) {
  if (state.pending.includes(id) || state.mine.includes(id) === liked) return false;
  set({ pending: [...state.pending, id], error: null });
  queue = queue.then(async () => {
    try {
      if (!state.totals) await request();
      if (state.mine.includes(id) !== liked) {
        await request({ id, liked });
        channel?.postMessage(id);
      }
    } catch {
      set({ error: id });
      refresh();
    } finally {
      set({ pending: state.pending.filter((item) => item !== id) });
    }
  });
  return true;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

export function useLikes(): LikesState {
  useEffect(start, []);
  return useSyncExternalStore(subscribe, () => state, () => empty);
}
