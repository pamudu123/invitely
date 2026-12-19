import { z } from "zod";
import { allow, callerKey } from "@/lib/server/ratelimit";

const search = z.object({
  query: z.string().trim().min(3).max(160),
  preferSriLanka: z.boolean(),
});

const point = z.object({
  geometry: z.object({
    type: z.literal("Point"),
    coordinates: z.tuple([z.number().min(-180).max(180), z.number().min(-90).max(90)]),
  }),
  properties: z.object({
    osm_key: z.string().optional(),
    osm_value: z.string().optional(),
    name: z.string().optional(),
    housenumber: z.string().optional(),
    street: z.string().optional(),
    district: z.string().optional(),
    city: z.string().optional(),
    county: z.string().optional(),
    state: z.string().optional(),
    country: z.string().optional(),
  }),
});

function suggestions(features: unknown[]) {
  const seen = new Set<string>();
  const results = [];
  for (const feature of features) {
    const parsed = point.safeParse(feature);
    if (!parsed.success) continue;
    const { geometry, properties: p } = parsed.data;
    const [lon, lat] = geometry.coordinates;
    const street = [p.housenumber, p.street].filter(Boolean).join(" ");
    const name = p.name || street;
    if (!name || name.length > 120) continue;
    const parts = new Set([street, p.district, p.city || p.county || p.state, p.country]);
    parts.delete(name);
    const address = Array.from(parts).filter(Boolean).join(", ");
    if (address.length > 200) continue;
    const key = [name, address].join(" ").toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    // A venue's parking lot or approach road can rank ahead of the actual venue.
    const secondary = p.osm_key === "highway" || ["parking", "parking_entrance", "bus_stop"].includes(p.osm_value ?? "");
    results.push({ name, address, pin: `${lat},${lon}`, secondary });
  }
  return results
    .sort((a, b) => Number(a.secondary) - Number(b.secondary))
    .slice(0, 5)
    .map(({ name, address, pin }) => ({ name, address, pin }));
}

// Keep search terms out of request URLs on the site. No invitation or edit token is forwarded.
export async function POST(request: Request) {
  const parsed = search.safeParse(await request.json().catch(() => null));
  if (!parsed.success || /https?:\/\//i.test(parsed.data.query)) return new Response(null, { status: 400 });
  // Photon reserves its demo server for very occasional searches.
  const endpoint = process.env.PHOTON_SEARCH_URL || (process.env.NODE_ENV === "development" && "https://photon.komoot.io/api/");
  if (!endpoint) return new Response(null, { status: 503 });
  if (!(await allow(`venues:${callerKey(request.headers)}`, 40, 60_000))) return new Response(null, { status: 429 });

  try {
    const url = new URL(endpoint);
    url.searchParams.set("q", parsed.data.query);
    url.searchParams.set("limit", "8");
    url.searchParams.set("lang", "en");
    if (parsed.data.preferSriLanka) {
      // Bias the ranking without excluding international destinations.
      url.searchParams.set("lat", "6.927");
      url.searchParams.set("lon", "79.861");
    }
    const response = await fetch(url, {
      cache: "no-store",
      headers: { Accept: "application/json", "User-Agent": "Invitely/1.0 (venue search)" },
      signal: AbortSignal.any([request.signal, AbortSignal.timeout(5000)]),
    });
    if (!response.ok) return new Response(null, { status: response.status === 429 ? 429 : 502 });
    const { features } = await response.json();
    if (!Array.isArray(features)) return new Response(null, { status: 502 });
    return Response.json(suggestions(features), { headers: { "Cache-Control": "private, no-store" } });
  } catch {
    return new Response(null, { status: 503 });
  }
}
