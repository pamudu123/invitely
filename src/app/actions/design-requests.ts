"use server";

import { refresh } from "next/cache";
import { headers } from "next/headers";
import { z } from "zod";
import { personalisableDesigns } from "@/lib/invitation/personalisation";
import { designServices } from "@/lib/plans";
import { requireAdmin } from "@/lib/server/admin";
import { db } from "@/lib/server/db";
import { randomId } from "@/lib/server/ids";
import { allow, callerKey } from "@/lib/server/ratelimit";

const text = (max: number) => z.string().trim().min(1).max(max).refine((s) => !s.includes("\0"));
const requestSchema = z.object({
  service: z.enum(["personalisation", "custom"]),
  design: z.string().optional(),
  name: text(80),
  email: z.string().trim().max(254).pipe(z.email()),
  ideas: text(2000),
  reference: z.string().trim().max(2048).pipe(z.union([z.literal(""), z.url({ protocol: /^https$/ })])),
});

export async function requestDesign(form: FormData) {
  const parsed = requestSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: "Check your name, email and ideas. Any photo or design link must start with https://." };
  const { service, design, name, email, ideas, reference } = parsed.data;
  if (service === "personalisation"
    ? design !== "own" && !personalisableDesigns.some((d) => d.id === design)
    : design !== undefined) {
    return { error: "Choose an available design or select your own." };
  }

  try {
    if (!(await allow(`design-request:${callerKey(await headers())}`, 10, 3600_000))) {
      return { error: "Too many requests. Please try again in an hour." };
    }
    const client = await db();
    await client.execute({
      sql: `INSERT INTO design_requests (id, service, price_usd, template_id, name, email, ideas, reference_url)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      args: [randomId(), service, designServices[service].usd, design === "own" ? null : design ?? null, name, email, ideas, reference || null],
    });
    return { ok: true };
  } catch (error) {
    console.error("Design request failed", error instanceof Error ? error.name : "Unknown error");
    return { error: "We couldn’t save your request. Please try again shortly." };
  }
}

export async function setContacted(id: string, contacted: boolean) {
  await requireAdmin();
  const client = await db();
  await client.execute({ sql: "UPDATE design_requests SET contacted = ? WHERE id = ?", args: [contacted ? "true" : "false", id] });
  refresh();
}
