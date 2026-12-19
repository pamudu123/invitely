import { ritualInfo } from "./rituals";
import { isStorybook, stationery, type StationeryId } from "./stationery";
import type { TemplateDef } from "./templates";
import type { InvitationData, ThemeConfig } from "./types";

interface Wedding {
  tags: string[];
  palette: string;
  font: ThemeConfig["fontPair"];
  ornament: ThemeConfig["ornament"];
  opening?: ThemeConfig["ritual"];
  names: [string, string];
  venue: [string, string, string];
  sample?: Partial<InvitationData>;
}

const local = ["Sri Lankan", "Local"];
const weddings: Record<StationeryId, Wedding> = {
  poruwa: {
    tags: [...local, "Kandyan", "Traditional"], palette: "kandyan", font: "heirloom", ornament: "liyawel", opening: "betel",
    names: ["Anuki", "Kavindu"], venue: ["Grand Kandyan", "Lady Gordon’s Drive, Kandy", "Asia/Colombo"],
    sample: {
      hostsLine: "Mr & Mrs Wijeratne and Mr & Mrs Perera",
      kicker: "Invite you to the wedding of",
      subline: "Poruwa ceremony followed by lunch",
    },
  },
  siyapatha: {
    tags: [...local, "Watercolour", "Floral"], palette: "nelum", font: "classic", ornament: "lotus", opening: "lotus",
    names: ["Senali", "Naveen"], venue: ["Water’s Edge", "Battaramulla, Sri Lanka", "Asia/Colombo"],
  },
  nilmal: {
    tags: [...local, "Floral", "Blue"], palette: "sky", font: "romance", ornament: "botanical", opening: "seal",
    names: ["Amelia", "Shenol"], venue: ["The Blue Water", "Wadduwa, Sri Lanka", "Asia/Colombo"],
    sample: { kicker: "Save the date", subline: "Join us for our wedding by the sea" },
  },
  senkadagala: {
    tags: [...local, "Traditional", "Kandyan"], palette: "kandyan", font: "heirloom", ornament: "liyawel",
    names: ["Tharini", "Sahan"], venue: ["Earl’s Regency", "Tennekumbura, Kandy", "Asia/Colombo"],
  },
  pichola: {
    tags: ["Indian", "Rajasthan", "Hindu"], palette: "kumkum", font: "regal", ornament: "paisley",
    names: ["Meera", "Arjun"], venue: ["Jagmandir", "Lake Pichola, Udaipur", "Asia/Kolkata"],
    sample: { time: "17:00", events: [
      { id: "baraat", title: "Baraat", time: "16:00" },
      { id: "ceremony", title: "Wedding ceremony", time: "17:00" },
      { id: "dinner", title: "Dinner by the lake", time: "19:30" },
    ] },
  },
  bellavista: {
    tags: ["Western", "Italian", "Garden"], palette: "sage", font: "romance", ornament: "botanical",
    names: ["Sofia", "Luca"], venue: ["Villa Balbianello", "Lake Como, Italy", "Europe/Rome"],
  },
  hanami: {
    tags: ["Japanese", "Sakura", "Spring"], palette: "lavender", font: "couture", ornament: "minimal",
    names: ["Hana", "Ren"], venue: ["The Garden Room", "Higashiyama, Kyoto", "Asia/Tokyo"],
  },
  adire: {
    tags: ["Nigerian", "Yoruba", "West African"], palette: "emerald", font: "editorial", ornament: "deco",
    names: ["Tomi", "Ayo"], venue: ["The Palm Garden", "Victoria Island, Lagos", "Africa/Lagos"],
    sample: { time: "14:00", events: [
      { id: "welcome", title: "Families arrive", time: "13:30" },
      { id: "ceremony", title: "Traditional wedding", time: "14:00" },
      { id: "party", title: "Reception and dancing", time: "17:00" },
    ] },
  },
};

export const illustratedTemplates = stationery.map(({ id, name, meaning, description }): TemplateDef => {
  const { tags, palette, font, ornament, names, venue, sample, opening = "storybook" } = weddings[id];
  const [venueName, venueAddress, timezone] = venue;
  const sriLankan = timezone === "Asia/Colombo";
  return {
    id, name, meaning, description,
    occasion: "wedding", alsoFor: ["engagement", "homecoming", "anniversary", "save-the-date"],
    tags: [...tags, "Illustrated", ...(isStorybook(id) ? ["Animated", "Storybook"] : [])],
    theme: { hero: id, ritual: opening, paletteId: palette, fontPair: font, ornament, music: "warm", effect: "none" },
    sample: {
      name1: names[0], name2: names[1], ritualHint: ritualInfo[opening].verb,
      venueName, venueAddress, timezone, mapQuery: venueName + ", " + venueAddress,
      contacts: [], story: [],
      sections: ["message", "countdown", ...(sriLankan ? ["nekath" as const] : []), "schedule", "venue", "gallery", "details", "rsvp", "wishes"],
      ...(!sriLankan && {
        time: "16:00", nekath: [],
        events: [
          { id: "ceremony", title: "Wedding ceremony", time: "16:00" },
          { id: "dinner", title: "Dinner and toasts", time: "18:30" },
        ],
      }),
      ...sample,
    },
  };
});
