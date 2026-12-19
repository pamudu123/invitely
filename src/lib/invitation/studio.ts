import { allSections, sectionLabels } from "./occasions";
import { createFromTemplate } from "./templates";
import type { InvitationData, OccasionId, SectionId } from "./types";

export const limits = { events: 16, nekath: 10, meals: 8, mealLength: 40, photos: 12, story: 6, contacts: 6 };

export type Part = SectionId | "cover" | "footer";
export type Editor = Part | "date" | "thanks" | "style";
export function title(id: Editor) {
  switch (id) {
    case "cover":
      return "Cover";
    case "footer":
      return "Footer";
    case "date":
      return "Event date & time";
    case "thanks":
      return "Thank you";
    case "style":
      return "Style & sound";
    default:
      return sectionLabels[id].label;
  }
}

export function isSection(id: Editor): id is SectionId {
  return allSections.some((s) => s === id);
}

export function visibleSections(data: InvitationData) {
  return data.sections.filter((s) => s !== "rsvp" || data.rsvp.enabled);
}

export function guestData(data: InvitationData, signature: boolean): InvitationData {
  return { ...data, sections: visibleSections(data).filter((s) => signature || s !== "wishes") };
}

export function sectionChange(data: InvitationData, id: SectionId, show: boolean) {
  const sections = data.sections.filter((s) => s !== id);
  if (show) sections.push(id);
  return { sections, ...(id === "rsvp" ? { rsvp: { ...data.rsvp, enabled: show } } : {}) };
}

export function emptySection(data: InvitationData, id: SectionId) {
  switch (id) {
    case "story":
      return !data.story.length;
    case "gallery":
      return !data.gallery.length;
    case "schedule":
      return !data.events.length;
    case "nekath":
      return !data.nekath.length;
    case "details":
      return !(data.notes || data.dressCode || data.contacts.length);
    case "gift":
      return !data.giftNote;
    default:
      return false;
  }
}

export function limitError(data: InvitationData): { id: SectionId; message: string } | undefined {
  if (data.events.length > limits.events) return { id: "schedule", message: `Keep up to ${limits.events} schedule moments.` };
  if (data.nekath.length > limits.nekath) return { id: "nekath", message: `Keep up to ${limits.nekath} auspicious times.` };
  if (
    !Array.isArray(data.rsvp.mealOptions) ||
    data.rsvp.mealOptions.length > limits.meals ||
    data.rsvp.mealOptions.some((s) => typeof s !== "string" || s.length > limits.mealLength)
  )
    return { id: "rsvp", message: `Use up to ${limits.meals} choices of ${limits.mealLength} characters each.` };
}

export function reviewItems(data: InvitationData, signature: boolean) {
  const sample = createFromTemplate(data.templateId, data.occasion);
  const items: { id: Editor; message: string }[] = [];
  const shown = visibleSections(data);
  if (!data.name1.trim() || data.name1 === "Your name") items.push({ id: "cover", message: "Add a name" });
  else if (data.name1 === sample.name1 || (data.name2 && data.name2 === sample.name2))
    items.push({ id: "cover", message: "Check the sample names" });
  if (data.venueName === sample.venueName || data.venueAddress === sample.venueAddress)
    items.push({ id: "venue", message: "Check the sample venue" });
  if (shown.includes("story") && data.story.some((s) => sample.story.some((example) => s.text === example.text)))
    items.push({ id: "story", message: "Review example story chapters" });
  if (
    shown.includes("schedule") &&
    data.events.some((e) => sample.events.some((example) => e.title === example.title && e.time === example.time))
  )
    items.push({ id: "schedule", message: "Check example schedule times" });
  if (shown.includes("rsvp") && data.rsvp.deadline && data.rsvp.deadline > data.date)
    items.push({ id: "rsvp", message: "Reply deadline is after the event" });
  if (shown.includes("wishes") && !signature) items.push({ id: "wishes", message: "Wishes wall needs Signature" });
  for (const id of shown) {
    if (emptySection(data, id)) items.push({ id, message: `${title(id)} is empty and hidden` });
  }
  return items;
}

// Replace only unedited examples. Keep custom text, names, photos and times.
export function changeOccasion(data: InvitationData, occasion: OccasionId): Partial<InvitationData> {
  const old = createFromTemplate(data.templateId, data.occasion);
  const next = createFromTemplate(data.templateId, occasion);
  const patch: Partial<InvitationData> = { occasion };
  for (const key of ["kicker", "subline", "message", "dressCode", "notes", "giftNote", "thankYou"] as const) {
    if (data[key] === old[key]) patch[key] = next[key];
  }
  // Saving fills optional fields with empty strings and can reorder keys.
  function same(a: unknown[], b: unknown[]) {
    const canonical = (item: unknown) =>
      JSON.stringify(
        typeof item === "object" && item !== null
          ? Object.entries(item)
              .filter(([, value]) => value !== "" && value != null)
              .sort(([x], [y]) => x.localeCompare(y))
          : item,
      );
    return a.length === b.length && a.every((item, i) => canonical(item) === canonical(b[i]));
  }
  if (same(data.events, old.events)) patch.events = next.events;
  if (same(data.nekath, old.nekath)) patch.nekath = next.nekath;
  if (same(data.story, old.story)) patch.story = next.story;
  if (data.time === old.time) patch.time = next.time;
  if (same(data.sections, old.sections)) {
    patch.sections = [...next.sections];
    for (const section of data.sections) {
      if (
        !next.sections.includes(section) &&
        !emptySection({ ...data, ...patch }, section) &&
        ["story", "nekath", "gallery", "schedule"].includes(section)
      )
        patch.sections.push(section);
    }
  }
  return patch;
}
