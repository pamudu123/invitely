"use client";

import { X, ZoomIn } from "lucide-react";
import { useRef, useState, type CSSProperties, type ReactNode } from "react";
import { printFormat, type PrintDesign } from "@/lib/invitation/cards";
import type { InvitationData } from "@/lib/invitation/types";
import { PrintPreview } from "./PrintPreview";
import "./print-detail.css";

export function PrintDetail({ card, data, children, style }: {
  card: PrintDesign;
  data: InvitationData;
  children?: ReactNode;
  style?: CSSProperties;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [expanded, setExpanded] = useState(false);
  const format = printFormat(card.sizes[0]);
  return (
    <>
      <button
        type="button"
        className={children ? "print-scene" : "absolute inset-0 flex cursor-zoom-in items-end justify-end rounded-2xl p-3"}
        aria-label={`Enlarge the front and back of ${card.name}`}
        aria-haspopup="dialog"
        onClick={() => {
          setExpanded(true);
          dialog.current?.showModal();
          dialog.current?.scrollTo(0, 0);
        }}
        style={style}
      >
        {children}
        <span className={children ? "sample-zoom" : "grid size-10 place-items-center rounded-full bg-page text-brand shadow-md"}>
          <ZoomIn size={20} aria-hidden="true" />
        </span>
      </button>
      <dialog
        ref={dialog}
        className="print-detail"
        aria-label={`${card.name} print preview`}
        onClose={() => setExpanded(false)}
        onClick={(event) => {
          if (event.target === event.currentTarget) dialog.current?.close();
        }}
      >
        <div>
          <div className="sticky top-0 z-10 flex items-center justify-between bg-page py-2 pl-5 pr-2">
            <h3 className="font-serif text-xl">{card.name}</h3>
            <button type="button" className="grid size-11 place-items-center rounded-full hover:bg-brand/10" aria-label="Close preview" onClick={() => dialog.current?.close()}>
              <X size={22} />
            </button>
          </div>
          <div className="print-faces" style={{ "--face-width": `${format.width}px` } as CSSProperties}>
            {expanded && (["front", "back"] as const).map((side) => (
              <div key={side}>
                <PrintPreview design={card} data={data} width={format.width} side={side} />
              </div>
            ))}
          </div>
        </div>
      </dialog>
    </>
  );
}
