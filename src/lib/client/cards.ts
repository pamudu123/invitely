/** Cards this device has opened, kept so the host can find them again without any account. */
const KEY = "invitely:cards:v1";

export function getCardTokens(): string[] {
  try {
    const raw = window.localStorage.getItem(KEY);
    const list: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) ? list.filter((t): t is string => typeof t === "string") : [];
  } catch {
    return [];
  }
}

export function rememberCard(token: string): void {
  try {
    const list = getCardTokens().filter((t) => t !== token);
    list.unshift(token);
    window.localStorage.setItem(KEY, JSON.stringify(list.slice(0, 50)));
  } catch {
    // Private browsing or full storage. The manage link itself still works.
  }
}

export function forgetCard(token: string): void {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(getCardTokens().filter((t) => t !== token)));
  } catch {
    // Nothing to do.
  }
}

const OWN_KEY = "invitely:own:v1";

function ownSlugs(): string[] {
  try {
    const list: unknown = JSON.parse(window.localStorage.getItem(OWN_KEY) ?? "[]");
    return Array.isArray(list) ? list.filter((s): s is string => typeof s === "string") : [];
  } catch {
    return [];
  }
}

/** Note that this device manages the card with this public link, so its own visits are not counted as views. */
export function rememberOwnCard(slug: string): void {
  try {
    window.localStorage.setItem(OWN_KEY, JSON.stringify([slug, ...ownSlugs().filter((s) => s !== slug)].slice(0, 100)));
  } catch {
    // Nothing to do.
  }
}

export function isOwnCard(slug: string): boolean {
  return ownSlugs().includes(slug);
}
