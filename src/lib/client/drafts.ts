import { occasions } from "@/lib/invitation/occasions";
import { getTemplate, normalizeInvitation } from "@/lib/invitation/templates";
import type { InvitationData, OccasionId } from "@/lib/invitation/types";

// Keep the work for one occasion when the visitor tries an unrelated design.
// Earlier versions kept just one draft, without the occasion suffix.
const legacy = "invitely:draft:v1";
const key = (occasion: OccasionId) => `${legacy}:${occasion}`;

function read(key: string): InvitationData | null {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const data = JSON.parse(raw);
    if (!getTemplate(data.templateId) || !occasions.some((o) => o.id === data.occasion)) return null;
    return normalizeInvitation(data);
  } catch {
    return null;
  }
}

export function localDraft(occasion: OccasionId) {
  const draft = read(key(occasion)) ?? read(legacy);
  return draft?.occasion === occasion ? draft : null;
}

export function localDrafts() {
  const old = read(legacy);
  return occasions.flatMap(({ id }) => {
    const draft = read(key(id)) ?? (old?.occasion === id ? old : null);
    return draft ? [draft] : [];
  });
}

export function storeDraft(data: InvitationData) {
  try {
    // Update a legacy draft in place to avoid doubling storage for photos.
    const name = read(legacy)?.occasion === data.occasion ? legacy : key(data.occasion);
    localStorage.setItem(name, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}

export function clearDraft(occasion: OccasionId) {
  try {
    localStorage.removeItem(key(occasion));
    if (read(legacy)?.occasion === occasion) localStorage.removeItem(legacy);
  } catch {
    // The saved invitation can still be reached with its manage link.
  }
}
