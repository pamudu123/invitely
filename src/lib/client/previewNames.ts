import type { InvitationData } from "@/lib/invitation/types";

export type PreviewNames = Pick<InvitationData, "name1" | "name2">;

// Keep names out of shared gallery links and the browser's permanent history.
const key = "invitely:preview-names";

export function readPreviewNames(): PreviewNames | null {
  try {
    const value = JSON.parse(sessionStorage.getItem(key) ?? "null");
    if (typeof value?.name1 === "string" && typeof value?.name2 === "string") {
      return { name1: value.name1, name2: value.name2 };
    }
  } catch {
    // The gallery still works without browser storage.
  }
  return null;
}

export function rememberPreviewNames(names: PreviewNames | null) {
  try {
    if (names) sessionStorage.setItem(key, JSON.stringify(names));
    else sessionStorage.removeItem(key);
  } catch {
    // Names can still be previewed on this page.
  }
}
