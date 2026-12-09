"use server";

import { headers } from "next/headers";
import { hasSignature } from "@/lib/plans";
import { getGuestByToken, getInvitationBySlug, markGuestOpened, recordView } from "@/lib/server/invitations";
import { allow, callerKey } from "@/lib/server/ratelimit";

/**
 * Count one view of a published invitation. The page calls this from the browser,
 * once a day per device, so link previews, refreshes and the host's own visits are left out.
 */
export async function recordViewAction(slug: string, guestToken: string | null): Promise<void> {
  if (!(await allow(`view:${callerKey(await headers())}`, 300, 3600_000))) return;
  const inv = await getInvitationBySlug(String(slug).slice(0, 80));
  if (!inv || inv.status !== "published") return;
  await recordView(inv.id);
  const guest = guestToken && hasSignature(inv.plan) ? await getGuestByToken(inv.id, String(guestToken)) : null;
  if (guest) await markGuestOpened(guest.id);
}
