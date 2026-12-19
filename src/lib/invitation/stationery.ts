/** The same illustrated designs are available as web, image and print cards. */
const paper = [
  {
    id: "poruwa", name: "Poruwa", meaning: "The wedding platform",
    hint: "Kandyan couple",
    description: "A watercolour of a Kandyan bride and groom crowns an ivory arch. A separate date column sits beside the ceremony details.",
    shape: "arch",
  },
  {
    id: "siyapatha", name: "Siyapatha", meaning: "The lotus",
    hint: "Pink lotus pond",
    description: "Pink lotuses rise from a pool of jade leaves beneath a fine monogram and rose lettering.",
    shape: "rect",
  },
  {
    id: "nilmal", name: "Nil Mal", meaning: "Blue flowers",
    hint: "Blue floral corners",
    description: "Blue hydrangeas and ivory roses spill across opposite corners of a fine blue frame, with the date set between two rules.",
    shape: "rect",
  },
] as const;

export const storybooks = [
  { id: "senkadagala", name: "Senkadagala", meaning: "Kandy at sunset", hint: "Kandyan wedding", description: "A Kandyan couple by the lake, framed by frangipani and the glow of brass lamps." },
  { id: "pichola", name: "Pichola", meaning: "An Udaipur evening", hint: "Indian lake palace", description: "Marigolds and candlelight frame a lakeside celebration in ivory and ruby red." },
  { id: "bellavista", name: "Bellavista", meaning: "A dance on the terrace", hint: "Italian garden", description: "The couple share a first dance among the roses on a terrace above Lake Como." },
  { id: "hanami", name: "Hanami", meaning: "Cherry blossoms", hint: "Kyoto in spring", description: "Cherry blossoms frame a quiet moment beside a Kyoto garden pond at dusk." },
  { id: "adire", name: "Adire", meaning: "A Lagos celebration", hint: "Yoruba wedding", description: "A couple in emerald and ivory dance beneath the garden lights at a Yoruba wedding." },
] as const;

export const stationery = [...paper, ...storybooks.map((s) => ({ ...s, shape: "rect" as const }))];
export type StationeryId = (typeof stationery)[number]["id"];
export type StorybookId = (typeof storybooks)[number]["id"];
export const isStorybook = (id: string): id is StorybookId => storybooks.some((item) => item.id === id);
export const stationeryIds = stationery.map(({ id }) => id);
export const isStationery = (id: string): id is StationeryId => stationery.some((item) => item.id === id);
