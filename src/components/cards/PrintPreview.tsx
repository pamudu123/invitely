"use client";

import { useOrigin } from "@/components/dashboard/links";
import { getPrintDesign, printFormat, type PrintDesign } from "@/lib/invitation/cards";
import { shapeSegments, toSvgPath } from "@/lib/invitation/shapes";
import type { InvitationData } from "@/lib/invitation/types";
import { CardFace } from "./CardFace";

/** The sample QR opens the same invitation that appears on the paper. */
export function PrintPreview({
  design,
  data,
  side = "front",
  width,
}: {
  design: PrintDesign | string;
  data: InvitationData;
  side?: "front" | "back";
  /** Width on screen in pixels */
  width: number;
}) {
  const origin = useOrigin();
  const link = `${origin}/demo/${data.templateId}`;
  const d = typeof design === "string" ? getPrintDesign(design) : design;
  const format = printFormat(d.sizes[0]);
  const scale = width / format.width;
  const clip = `path(evenodd, "${toSvgPath(shapeSegments(d.shape, format.width - format.bleed * 2, format.height - format.bleed * 2, format.bleed))}")`;
  return (
    <div style={{ width, height: format.height * scale, flexShrink: 0, position: "relative", filter: "drop-shadow(0 16px 22px color-mix(in srgb, var(--color-fg) 32%, transparent))" }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: format.width, height: format.height, transform: `scale(${scale})`, transformOrigin: "top left", clipPath: clip }}>
        <CardFace
          data={data}
          layout={d.face}
          side={side}
          width={format.width}
          height={format.height}
          bleed={format.bleed}
          link={link}
          linkLabel={link.replace(/^https?:\/\//, "")}
          footer="none"
          shape={d.shape}
          tone={d.tone}
          density={d.density}
          scale={d.scale}
        />
      </div>
    </div>
  );
}
