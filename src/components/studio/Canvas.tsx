"use client";

import { Monitor, Pencil, RotateCcw, Smartphone } from "lucide-react";
import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { InvitationView } from "@/components/invitation/InvitationView";
import type { Phase } from "@/components/invitation/sections";
import { demoWishesFor } from "@/lib/invitation/demo";
import { isMapPin } from "@/lib/invitation/time";
import { emptySection, guestData, isSection, title, visibleSections, type Editor, type Part } from "@/lib/invitation/studio";
import type { InvitationData, WishItem } from "@/lib/invitation/types";

interface Props {
  data: InvitationData;
  active: Editor;
  open: (id: Editor) => void;
  signature: boolean;
  wishes: WishItem[];
  guest: boolean;
  replay: boolean;
  selection: number;
}

export function Canvas({ data, active, open, signature, wishes, guest, replay, selection }: Props) {
  const stage = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [wide, setWide] = useState(false);
  const [moment, setMoment] = useState<Phase | undefined>();
  const [opening, setOpening] = useState(replay ? 1 : 0);
  const after = active === "thanks";
  const target = active === "date" || active === "style" ? "cover" : after ? "message" : active;
  const phase = guest ? (moment ?? (signature ? undefined : "before")) : after ? "after" : "before";
  const simulation = guest && !signature && (phase === "today" || phase === "after");
  const showExamples = !guest && !wishes.length;
  const editing = visibleSections(data);
  const rendered = guest ? guestData(data, signature || simulation) : { ...data, sections: editing };
  // Always show a selected hidden section in the editor, without adding it to the guest card.
  if (!guest && isSection(target) && !editing.includes(target)) {
    rendered.sections = [...editing, target];
    if (target === "rsvp") rendered.rsvp = { ...data.rsvp, enabled: true };
  }

  useLayoutEffect(() => {
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setSize({ w: Math.round(width), h: Math.round(height) });
    });
    observer.observe(stage.current!);
    return () => observer.disconnect();
  }, []);

  const large = size.w >= 600 || (!guest && size.w >= 400 && size.h > 520);
  const compact = !guest && size.h < 510;
  const pin = active === "venue" && isMapPin(data.mapQuery) ? data.mapQuery : "";
  const framed = large && !compact && size.h > 320;
  const phone = framed && !wide;
  const scale = phone ? Math.min(1, (size.h - 32) / 844, (size.w - 40) / 390) : 1;

  useLayoutEffect(() => {
    const root = scroller.current;
    if (!root || guest) return;
    const el = root.querySelector<HTMLElement>(`[data-section="${target}"]`);
    if (!el) return;
    // Both rectangles are scaled by the desktop preview transform.
    const offset = (el.getBoundingClientRect().top - root.getBoundingClientRect().top) / scale;
    let center = 0;
    if (target === "cover" && compact) {
      const names = el.querySelector<HTMLElement>("h1");
      const height = root.clientHeight;
      const midpoint = names
        ? names.getBoundingClientRect().top - el.getBoundingClientRect().top + names.offsetHeight / 2
        : el.offsetHeight / 2;
      center = active === "date" ? el.offsetHeight - height : midpoint - height / 2;
    }
    if (pin && compact) {
      const map = el.querySelector("iframe");
      if (map) center = map.getBoundingClientRect().top - el.getBoundingClientRect().top - (root.clientHeight - map.offsetHeight) / 2;
    }
    root.scrollTop += offset + Math.max(0, center);
  }, [target, active, selection, guest, size, scale, compact, data.sections, pin]);

  function editable(id: Part, body: ReactNode) {
    const label = after && id === "message" ? "Thank you" : title(id);
    const empty = isSection(id) && emptySection(data, id);
    const selected = target === id && active !== "style";
    const hidden = isSection(id) && !editing.includes(id) && !(after && id === "message");
    const note = hidden ? "Hidden" : id === "wishes" && showExamples ? "Example" : selected ? "Editing" : "Edit";
    if (after && (id === "countdown" || id === "nekath" || id === "rsvp")) return null;
    return (
      <>
        <div inert className="contents">
          {empty ? (
            <div className="grid min-h-36 place-items-center p-6 text-center">Add content to {label.toLowerCase()}</div>
          ) : (
            body
          )}
        </div>
        <button
          type="button"
          aria-label={`Edit ${label}`}
          aria-pressed={selected}
          onClick={() => open(after && id === "message" ? "thanks" : id)}
          className="studio-pick"
        >
          <span className={hidden || id === "wishes" ? "always" : ""}>
            <Pencil size={13} />
            {note} · {label}
          </span>
        </button>
      </>
    );
  }

  const view = (
    <InvitationView
      key={`${phase}-${opening}`}
      data={rendered}
      embedded
      lite={!guest && !pin}
      scrollerRef={scroller}
      skipRitual={!guest || !opening}
      editSection={guest ? undefined : editable}
      phaseOverride={phase}
      wishes={showExamples ? demoWishesFor(data.occasion) : wishes}
    />
  );
  return (
    <main className="studio-stage relative flex min-h-0 min-w-0 flex-1 flex-col">
      <div ref={stage} className="relative min-h-0 flex-1 overflow-hidden">
        {size.w > 0 && (
          <div className={`absolute inset-0 flex items-center justify-center ${guest ? "" : "studio-edit"}`}>
            <div
              className={`relative overflow-hidden ${framed ? "rounded-2xl shadow-xl ring-1 ring-fg/15" : ""}`}
              style={
                phone
                  ? { width: 390 * scale, height: 844 * scale }
                  : { width: framed ? "96%" : "100%", height: framed ? "96%" : "100%", maxWidth: 1100 }
              }
            >
              <div
                className="absolute inset-0 origin-top-left"
                style={phone ? { width: 390, height: 844, transform: `scale(${scale})` } : undefined}
              >
                {view}
              </div>
            </div>
          </div>
        )}
      </div>
      <div
        className={`flex shrink-0 flex-wrap items-center justify-center gap-2 px-2 pb-2 text-xs text-fg-2 ${guest ? "bg-page-2 py-2" : "max-lg:hidden"}`}
      >
        {guest ? (
          <>
            <button
              className="flex min-h-9 items-center gap-1 rounded-full border border-fg/15 px-3"
              onClick={() => setOpening((v) => v + 1)}
            >
              <RotateCcw size={14} /> Replay opening
            </button>
            <div className="flex rounded-full border border-fg/15 p-0.5" role="group" aria-label="Preview moment">
              {signature && (
                <button
                  className="min-h-8 rounded-full px-3 aria-pressed:bg-brand aria-pressed:text-on-brand"
                  aria-pressed={!moment}
                  onClick={() => {
                    setMoment(undefined);
                    setOpening(0);
                  }}
                >
                  Auto
                </button>
              )}
              {(["before", "today", "after"] as const).map((p) => (
                <button
                  key={p}
                  aria-pressed={phase === p}
                  className="min-h-8 rounded-full px-3 aria-pressed:bg-brand aria-pressed:text-on-brand"
                  onClick={() => {
                    setMoment(p);
                    setOpening(0);
                  }}
                >
                  {p === "before" ? "Before" : p === "today" ? "On the day" : "After"}
                </button>
              ))}
            </div>
          </>
        ) : (
          <p>Select a section on the invitation to edit it</p>
        )}
        {framed && (
          <div role="group" aria-label="Preview size" className="flex rounded-full border border-fg/15 bg-page-2 p-0.5">
            <button
              aria-label="Phone preview"
              aria-pressed={!wide}
              onClick={() => setWide(false)}
              className="grid size-8 place-items-center rounded-full aria-pressed:bg-brand aria-pressed:text-on-brand"
            >
              <Smartphone size={15} />
            </button>
            <button
              aria-label="Wide preview"
              aria-pressed={wide}
              onClick={() => setWide(true)}
              className="grid size-8 place-items-center rounded-full aria-pressed:bg-brand aria-pressed:text-on-brand"
            >
              <Monitor size={15} />
            </button>
          </div>
        )}
        {guest && <p className="w-full text-center">{simulation && "Signature preview only. "}Test replies won’t be sent.</p>}
      </div>
    </main>
  );
}
