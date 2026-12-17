import { randomUUID } from "node:crypto";
import { cookies } from "next/headers";
import { z } from "zod";
import { getLikes, importSavedLikes, isLikeable, setLike } from "@/lib/server/likes";
import { allow, callerKey } from "@/lib/server/ratelimit";

const visitorCookie = "invitely_like_visitor";
const legacyCookie = "invitely_likes";
const visitorId = z.uuid();
const change = z.strictObject({ id: z.string().refine(isLikeable), liked: z.boolean() });
const headers = { "Cache-Control": "private, no-store" };

export async function GET() {
  const jar = await cookies();
  const existing = visitorId.safeParse(jar.get(visitorCookie)?.value);
  const visitor = existing.success ? existing.data : randomUUID();
  const saved = jar.get(legacyCookie)?.value;
  if (saved) {
    await importSavedLikes(visitor, saved);
    jar.delete(legacyCookie);
  }
  if (!existing.success) {
    jar.set(visitorCookie, visitor, {
      path: "/api/likes",
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: 365 * 86400,
    });
  }
  return Response.json(await getLikes(visitor), { headers });
}

export async function POST(req: Request) {
  const parsed = change.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return new Response("Bad request", { status: 400 });
  const visitor = visitorId.safeParse((await cookies()).get(visitorCookie)?.value);
  if (!visitor.success) return new Response("Cookies required", { status: 409 });
  if (!(await allow(`likes:${callerKey(req.headers)}`, 1200, 60_000))) {
    return new Response("Too many likes", { status: 429 });
  }
  const { id, liked } = parsed.data;
  await setLike(visitor.data, id, liked);
  return Response.json(await getLikes(visitor.data), { headers });
}
