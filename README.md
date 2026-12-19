# Invitely

Living digital invitations that open like a ceremony. Guests light the lamp, break the seal or draw the curtains, and your day unfolds on their phone.

- Product plan and market research: [`docs/PLAN.md`](docs/PLAN.md)
- Open decisions and things that need the owner: [`docs/NEEDS-YOUR-INPUT.md`](docs/NEEDS-YOUR-INPUT.md)
- Payments, the mock gateway and how to plug in a real one: [`docs/PAYMENTS.md`](docs/PAYMENTS.md)

## Run it

```bash
npm install
```

```bash
npm run dev
```

Open http://localhost:3000. No configuration is needed for development. Data is stored in an embedded Postgres in `.data/pg` and photos in `.data/media`, both created on first use.

## Where to look

| Page | Path |
| --- | --- |
| Landing page with a live demo | `/` |
| Designs gallery. Anyone can like a design, a cookie remembers which | `/templates` |
| Seasonal watercolours | `/templates/como`, `/templates/amalfi`, `/templates/ambleside`, `/templates/alpine` |
| One design, live | `/templates/pahana` |
| Full screen demo invitation | `/demo/pahana` |
| Design studio, no account needed | `/studio/new?template=pahana` |
| Printed card designs | `/print-cards` |
| Pricing | `/pricing` |
| Theme: a winter, spring, summer or autumn look for the site | Season buttons on the homepage |
| Cards remembered on this device, and find a card by PIN | `/my` |
| Manage one card (private link) | `/m/manage-token` |
| Image card for a web card | `/m/manage-token/image` |
| Printed card for a web card | `/m/manage-token/print` |
| Host marks changes and sends for review | `/m/manage-token/review` |
| Team review queue (password `admin` in development) | `/admin` |
| A published invitation | `/i/your-link` |
| A guest's personal link | `/i/your-link?g=token` |
| Mock payment checkout (with `PAYMENTS_MODE=online`) | Press **Pay and publish** on a card's manage page |

## Configuration

Copy `.env.example` to `.env.local` and fill in what you need. Everything is optional in development.

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | Pooled Postgres connection. `POSTGRES_URL` works too. Defaults to an embedded Postgres |
| `DIRECT_URL` | Direct connection, only for `npm run db:migrate`. `POSTGRES_URL_NON_POOLING` works too |
| `SUPABASE_URL`, `SUPABASE_SECRET_KEY` | Photo storage. `SUPABASE_SERVICE_ROLE_KEY` works too. Defaults to local files |
| `NEXT_PUBLIC_SITE_URL` | Public address of the site, used in share links |
| `PHOTON_SEARCH_URL` | Full Photon search endpoint, including `/api/`, for live venue suggestions. See below. |
| `ADMIN_PASSWORD` | Password for `/admin` and `npm run card`. Required in production |
| `PAYMENTS_MODE` | `off` (default, publishing is free), `manual` (hold until payment is confirmed) or `online` (pay through a gateway). In every mode a coupon moves a card to a paid plan |
| `PAYMENTS_PROVIDER` | Gateway for `online`. Defaults to `mock`, a test gateway that moves no money. See `docs/PAYMENTS.md` |

### Venue suggestions

In **Venue & map**, searching and choosing a place fills in the invitation. Search terms go to the configured [Photon](https://github.com/komoot/photon) endpoint through the server. Only the search text and a regional preference are used. Hosts can enter private addresses manually without using suggestions.

For production, set `PHOTON_SEARCH_URL` to a hosted or self-managed Photon search endpoint. The public demo is used only for occasional local development searches. Without a production endpoint, or when a search fails, the editor can still suggest a short list of public venues from the collection. These use name and address searches in Google Maps. Live results use coordinates so changing a ballroom name leaves the pin in place.

## Scripts

```bash
npm run build
```

```bash
npm run lint
```

## Deploying

The site runs on Vercel with a Supabase database and photo bucket. After adding a file to `supabase/migrations`, apply it before deploying the code that needs it:

```bash
npm run db:migrate
```

## Editing one card with Claude Code

```bash
npm run card -- list
```

```bash
npm run card -- pull your-card-link
```

```bash
npm run card -- push your-card-link --ready "All done"
```

Or type `/revise-card your-card-link` in Claude Code. It pulls the card and the host's notes, edits only that card and pushes it back.

## Stack

Next.js 16 (App Router with Cache Components), React 19, TypeScript, Tailwind CSS 4, Postgres (Supabase). Ornaments are SVG drawn in code, 3D scenes are modelled in code with three.js and the soundscapes are synthesised in the browser. The seasonal stationery, occasion photography and watercolour art in `public/collection` were generated with OpenAI image generation and packaged as WebP.

## Changing things

- Prices and plan features: `src/lib/plans.ts`
- Designs: `src/lib/invitation/templates.ts`
- Colours and lettering: `src/lib/invitation/theme.ts`
- Occasions and default wording: `src/lib/invitation/occasions.ts`
- Sinhala and Tamil labels: `src/lib/invitation/labels.ts`
- Ornaments: `src/components/invitation/ornaments.tsx`
- What hosts can change on image and printed cards: `src/lib/invitation/cardDesign.ts` and `src/components/cards/CardDesigner.tsx`
- Openings: `src/components/invitation/rituals/`
- Likes: `src/components/site/LikeButton.tsx`, `src/lib/client/likes.ts` and `src/app/api/likes/`
- Sport and profession designs: `src/lib/invitation/templates-scenes.ts`
- 3D scenes: `src/components/invitation/scene3d/scenes/`, one file each, listed in `src/lib/invitation/scenes.ts`

## 3D scenes

A design with a 3D cover loads three.js only when a guest opens it. The gallery, phones without WebGL, and guests who asked for less motion or less data get a still picture from `public/scenes`.

After changing a scene, run `npm run dev`, open http://localhost:3000/dev/scenes and press **Save stills**. Add `?only=chess,golf` to redraw a few. That page does not exist in production.
