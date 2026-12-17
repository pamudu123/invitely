import "server-only";
import { printDesigns } from "@/lib/invitation/cards";
import { printLikeId, type LikesSnapshot } from "@/lib/invitation/likes";
import { templates } from "@/lib/invitation/templates";
import { db } from "./db";

const known = new Set([...templates.map((t) => t.id), ...printDesigns.map((d) => printLikeId(d.id))]);

export const isLikeable = (id: string) => known.has(id);

export async function importSavedLikes(visitor: string, cookie: string) {
  const ids = [...new Set(cookie.split("."))].filter(isLikeable);
  if (!ids.length) return;
  await (await db()).execute({
    sql: `INSERT INTO browser_likes (visitor, design, liked, legacy)
          SELECT ?::uuid, design, true, true FROM likes
          WHERE design IN (${ids.map(() => "?").join(", ")}) AND count > 0
          ON CONFLICT DO NOTHING`,
    args: [visitor, ...ids],
  });
}

/** A retry or a simultaneous tap in another tab sets the same row to the same state. */
export async function setLike(visitor: string, id: string, liked: boolean) {
  await (await db()).execute({
    sql: `INSERT INTO browser_likes (visitor, design, liked) VALUES (?, ?, ?)
          ON CONFLICT (visitor, design) DO UPDATE SET liked = excluded.liked
          WHERE browser_likes.liked <> excluded.liked`,
    args: [visitor, id, String(liked)],
  });
}

export async function getLikes(visitor: string): Promise<LikesSnapshot> {
  const res = await (await db()).execute({
    sql: `SELECT design, count, false AS mine FROM likes
          UNION ALL
          SELECT design, count(*) FILTER (WHERE NOT legacy), bool_or(visitor = ?) AS mine
          FROM browser_likes WHERE liked GROUP BY design`,
    args: [visitor],
  });
  const totals: Record<string, number> = {};
  const mine: string[] = [];
  for (const row of res.rows) {
    const id = String(row.design);
    if (!isLikeable(id)) continue;
    totals[id] = (totals[id] ?? 0) + Number(row.count);
    if (row.mine) mine.push(id);
  }
  return { totals, mine };
}
