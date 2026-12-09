import "server-only";
import { unlink } from "node:fs/promises";
import path from "node:path";
import { randomId } from "./ids";

/*
 * Photos go straight from the browser to Supabase Storage with a signed upload
 * address, so they never pass through a server function. Without Supabase
 * settings, development keeps them in .data/media behind /api/media.
 */

const BUCKET = "photos";
export const MAX_PHOTO_BYTES = 1_400_000;
const extensions = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" } as const;

export interface UploadTicket {
  /** Where the browser sends the file */
  put: string;
  /** Where the photo is shown from afterwards */
  url: string;
}

function supabase(): { base: string; key: string } | null {
  const base = (process.env.SUPABASE_URL ?? "").replace(/\/+$/, "");
  const key = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY || "";
  return base && key ? { base: `${base}/storage/v1`, key } : null;
}

/** Local photos are for development only. */
export const usesLocalPhotos = () => !supabase() && !process.env.VERCEL;
export const localPhotoPath = (name: string) => path.join(process.cwd(), ".data", "media", name);
export const LOCAL_PHOTO = /^[a-z0-9]{6,32}\.(jpg|png|webp)$/;

export async function createUpload(type: keyof typeof extensions): Promise<UploadTicket> {
  const name = `${randomId(20)}.${extensions[type]}`;
  const s = supabase();
  if (!s) {
    if (!usesLocalPhotos()) throw new Error("SUPABASE_URL and SUPABASE_SECRET_KEY are not set.");
    return { put: `/api/media/${name}`, url: `/api/media/${name}` };
  }
  const res = await fetch(`${s.base}/object/upload/sign/${BUCKET}/${name}`, {
    method: "POST",
    // New style keys are not JWTs and go in apikey alone.
    headers: { apikey: s.key, ...(s.key.startsWith("sb_") ? {} : { Authorization: `Bearer ${s.key}` }), "Content-Type": "application/json" },
    body: "{}",
  });
  if (!res.ok) throw new Error(`Could not sign an upload: ${res.status}`);
  const { url } = (await res.json()) as { url: string };
  return { put: `${s.base}${url}`, url: `${s.base}/object/public/${BUCKET}/${name}` };
}

/** File names of the photos this app stored that appear in some text, such as a card's saved data. */
export function storedPhotoNames(text: string): string[] {
  const s = supabase();
  const prefix = s ? `${s.base}/object/public/${BUCKET}/` : "/api/media/";
  const names = new Set<string>();
  // Every piece after the first starts right behind an address prefix.
  for (const piece of text.split(prefix).slice(1)) {
    const name = /^[a-z0-9]{6,32}\.(?:jpg|png|webp)/.exec(piece)?.[0];
    if (name) names.add(name);
  }
  return [...names];
}

/** Remove stored photos by file name. Names that do not exist are ignored. */
export async function deletePhotos(names: string[]): Promise<void> {
  const list = names.filter((n) => LOCAL_PHOTO.test(n));
  if (!list.length) return;
  const s = supabase();
  if (!s) {
    if (!usesLocalPhotos()) return;
    await Promise.all(list.map((n) => unlink(localPhotoPath(n)).catch(() => undefined)));
    return;
  }
  const res = await fetch(`${s.base}/object/${BUCKET}`, {
    method: "DELETE",
    headers: { apikey: s.key, ...(s.key.startsWith("sb_") ? {} : { Authorization: `Bearer ${s.key}` }), "Content-Type": "application/json" },
    body: JSON.stringify({ prefixes: list }),
  });
  if (!res.ok) throw new Error(`Could not delete photos: ${res.status}`);
}
