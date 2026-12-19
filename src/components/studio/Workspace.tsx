"use client";

import {
  ArrowDown,
  ArrowUp,
  CalendarDays,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Eye,
  EyeOff,
  List,
  Palette,
  Plus,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/kit";
import { allSections } from "@/lib/invitation/occasions";
import {
  emptySection,
  isSection,
  reviewItems,
  sectionChange,
  title,
  visibleSections,
  type Editor,
  type Part,
} from "@/lib/invitation/studio";
import type { WishItem } from "@/lib/invitation/types";
import { moveItem } from "./controls";
import { Canvas } from "./Canvas";
import { SectionPanel, type PanelProps } from "./panels";

interface Props extends PanelProps {
  active: Editor;
  selection: number;
  guest: boolean;
  replayOpening: boolean;
  wishes: WishItem[];
  preview: () => void;
  manage?: string;
}

export function Workspace(props: Props) {
  const { data, active, signature, guest, selection, wishes, set, preview, manage } = props;
  const [list, setList] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [adding, setAdding] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const nav = useRef<HTMLElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const shown = visibleSections(data);
  const hidden = allSections.filter((id) => !shown.includes(id));
  const order: Part[] = ["cover", ...shown, "footer"];
  const index = order.findIndex((id) => active === id);
  const next = order[index + 1];
  const issues = reviewItems(data, signature);
  const section = isSection(active) ? active : null;
  const visible = section && shown.includes(section);
  const move = (by: number) => set({ sections: moveItem(shown, index - 1, index - 1 + by) });

  useEffect(() => {
    if (!guest && selection) {
      panel.current?.scrollTo(0, 0);
      heading.current?.focus({ preventScroll: true });
      nav.current?.querySelector('[aria-pressed="true"]')?.scrollIntoView({ block: "nearest" });
    }
  }, [guest, selection]);

  function open(id: Editor) {
    setList(false);
    setAdding(false);
    props.open(id);
  }

  function showList() {
    setList(true);
    requestAnimationFrame(() => nav.current?.querySelector<HTMLElement>('[aria-pressed="true"]')?.focus());
  }

  const row = (id: Editor, i?: number) => (
    <button
      type="button"
      key={id}
      aria-pressed={active === id}
      onClick={() => open(id)}
      className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-left text-sm hover:bg-fg/5 aria-pressed:bg-brand/10 aria-pressed:font-semibold aria-pressed:text-brand"
    >
      {i !== undefined ? (
        <span className="text-xs font-normal tabular-nums text-fg-2">{String(i + 1).padStart(2, "0")}</span>
      ) : id === "date" ? (
        <CalendarDays size={16} />
      ) : id === "style" ? (
        <Palette size={16} />
      ) : (
        <Check size={16} />
      )}
      <span className="flex-1">{title(id)}</span>
      {id === "wishes" && !signature ? (
        <span className="text-xs text-fg-2">Signature</span>
      ) : isSection(id) && emptySection(data, id) ? (
        <span className="text-xs text-fg-2">Empty</span>
      ) : (
        <ChevronRight size={14} className="text-fg-2" />
      )}
    </button>
  );

  return (
    <div
      className={`studio-work flex min-h-0 flex-1 flex-col lg:flex-row ${list ? "listing" : ""} ${expanded ? "expanded" : ""} ${guest ? "guest" : ""}`}
    >
      <nav
        ref={nav}
        aria-label="Invitation sections"
        className="studio-nav thin-scrollbar order-2 overflow-y-auto overscroll-contain bg-page-2 px-3 pb-5 lg:order-first lg:w-[22%] lg:max-w-72 lg:border-r lg:border-fg/10"
      >
        <div className="sticky top-0 z-10 flex items-center justify-between bg-page-2 px-3 py-3 lg:py-5">
          <h2 className="font-serif text-2xl">Sections</h2>
          <button
            type="button"
            onClick={() => open("style")}
            aria-pressed={active === "style"}
            className="hidden min-h-9 items-center gap-1.5 rounded-full border border-brand/20 px-3 text-sm text-brand hover:bg-page aria-pressed:bg-brand/10 lg:flex"
          >
            <Palette size={15} /> Style
          </button>
          <button
            type="button"
            aria-label="Close sections"
            className="grid size-10 place-items-center lg:hidden"
            onClick={() => open(active)}
          >
            <X size={18} />
          </button>
        </div>
        {order.map(row)}
        {hidden.length > 0 && (
          <>
            <button
              type="button"
              aria-expanded={adding}
              onClick={() => setAdding(!adding)}
              className="my-2 flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-dashed border-brand/40 text-sm font-medium text-brand"
            >
              <Plus size={16} /> Add section
            </button>
            {adding &&
              hidden.map((id) => (
                <button
                  type="button"
                  key={id}
                  className="flex min-h-11 w-full items-center gap-2 rounded-xl px-3 text-left text-sm hover:bg-page"
                  onClick={() => {
                    set(sectionChange(data, id, true));
                    open(id);
                  }}
                >
                  <Plus size={15} /> {title(id)}
                </button>
              ))}
          </>
        )}
        <div className="mt-3 border-t border-fg/10 pt-3">
          {row("date")}
          {row("thanks")}
          <div className="lg:hidden">{row("style")}</div>
        </div>
      </nav>

      <Canvas
        key={guest ? "preview" : "edit"}
        data={data}
        active={active}
        open={open}
        guest={guest}
        replay={props.replayOpening}
        signature={signature}
        wishes={wishes}
        selection={selection}
      />

      <aside
        aria-label="Section editor"
        className="studio-panel order-3 flex min-h-0 flex-col bg-page-2 lg:w-[32%] lg:min-w-[21rem] lg:max-w-[26rem] lg:border-l lg:border-fg/10"
      >
        <div className="flex shrink-0 items-center justify-between gap-2 border-b border-fg/10 px-3 py-1.5 lg:px-5 lg:py-4">
          <button
            type="button"
            onClick={showList}
            className="flex min-h-10 items-center gap-1 text-sm font-medium text-brand lg:hidden"
          >
            <List size={16} /> Sections
          </button>
          <div className="min-w-0">
            <p className="label mb-1 hidden text-fg-2 lg:block">
              {index >= 0 ? `Editing · ${index + 1} of ${order.length}` : "Editing"}
            </p>
            <h2
              tabIndex={-1}
              ref={heading}
              className="text-center font-serif text-lg leading-tight outline-none lg:text-left lg:text-2xl"
            >
              {title(active)}
            </h2>
          </div>
          <div className="flex shrink-0 items-center">
            <button
              type="button"
              onClick={() => open("style")}
              aria-label="Edit style and sound"
              className="grid size-9 place-items-center text-brand lg:hidden"
            >
              <Palette size={17} />
            </button>
            <button
              type="button"
              onClick={() => setExpanded(!expanded)}
              aria-label={expanded ? "Expand invitation" : "Expand editor"}
              className="grid size-9 place-items-center text-brand lg:hidden"
            >
              {expanded ? <ChevronDown size={18} /> : <ChevronUp size={18} />}
            </button>
          </div>
        </div>
        <div ref={panel} className="thin-scrollbar min-h-0 flex-1 overflow-y-auto overscroll-contain pb-4">
          {section && (
            <div className="flex items-center gap-1 border-b border-fg/10 px-4 py-1">
              <button
                type="button"
                className="flex min-h-10 flex-1 items-center gap-2 text-left text-sm text-brand"
                onClick={() => set(sectionChange(data, section, !visible))}
              >
                {visible ? <EyeOff size={16} /> : <Eye size={16} />}
                {visible ? "Hide section" : "Show on invitation"}
              </button>
              {visible && (
                <>
                  <button
                    aria-label={`Move ${title(section)} up`}
                    disabled={index === 1}
                    onClick={() => move(-1)}
                    className="grid size-10 place-items-center disabled:opacity-30"
                  >
                    <ArrowUp size={16} />
                  </button>
                  <button
                    aria-label={`Move ${title(section)} down`}
                    disabled={index === shown.length}
                    onClick={() => move(1)}
                    className="grid size-10 place-items-center disabled:opacity-30"
                  >
                    <ArrowDown size={16} />
                  </button>
                </>
              )}
            </div>
          )}
          {section && !visible && <p className="bg-page px-5 py-3 text-sm">Hidden from guests. You can still edit this section.</p>}
          {issues
            .filter((item) => item.id === active && !["rsvp", "wishes"].includes(active))
            .map((item) => (
              <p key={item.message} className="bg-page px-5 py-2.5 text-sm text-fg-2">
                {item.message}
              </p>
            ))}
          {active === "thanks" && !signature && <p className="bg-page px-5 py-2 text-sm text-fg-2">Signature preview only</p>}
          <SectionPanel key={active} {...props} id={active} open={open} />
          {active === "wishes" && manage && (
            <a href={manage + "?tab=replies"} className="block px-5 py-2 text-sm font-medium text-brand underline">
              Manage wishes
            </a>
          )}
          {active === "footer" && issues.length > 0 && (
            <div className="mx-5 rounded-xl bg-page p-4">
              <h3 className="font-semibold">Before you share</h3>
              {issues.map((item) => (
                <button
                  key={item.message}
                  onClick={() => open(item.id)}
                  className="flex min-h-11 w-full items-center justify-between text-left text-sm text-brand"
                >
                  {item.message} <ChevronRight size={15} />
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="studio-next flex shrink-0 items-center gap-2 border-t border-fg/10 px-4 py-2 lg:py-4">
          {index > 0 && (
            <button
              aria-label={`Previous · ${title(order[index - 1])}`}
              onClick={() => open(order[index - 1])}
              className="grid size-10 shrink-0 place-items-center rounded-full border border-fg/20"
            >
              <ChevronLeft size={17} />
            </button>
          )}
          <Button className="min-w-0 flex-1 text-sm" onClick={() => (next ? open(next) : preview())}>
            <span className="truncate">{next ? (index < 0 ? "Back to cover" : `Next · ${title(next)}`) : "Guest preview"}</span>
            <ChevronRight size={16} />
          </Button>
        </div>
      </aside>
    </div>
  );
}
