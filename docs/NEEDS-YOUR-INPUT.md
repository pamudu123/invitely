# Things that need you

Nothing here blocked the build. Each item has a working default in place. They are listed in the order I would tackle them.

## Decisions

1. **Brand name.** I used the repository name, Invitely. Check the domain and trademark before launch. The name appears in `src/components/ui/kit.tsx` (logo), `src/app/layout.tsx` (titles) and the footer.
2. **Prices.** The plans in `src/lib/plans.ts` are my proposal from the market research (LKR 3,900 / 6,900 / 9,900 and from 20,000). Change the numbers there and every page follows. The reasoning is in `docs/PLAN.md`, section 4.
3. **Payments during testing.** Set `PAYMENTS_MODE=online` to make hosts pay through the mock gateway before publishing (see `docs/PAYMENTS.md`). A coupon is the other way in: `pamudu` gives Signature without paying. Coupons are listed in `src/lib/server/coupons.ts` and entered in the Publishing box on the manage page. Personal guest links, door check-in, the wishes wall and the day-of and after views need Signature, so Essential and free cards do not get them. With `PAYMENTS_MODE` unset, publishing is free but those features still need a coupon. The mock gateway refuses to run on a Vercel production deployment, so there only coupons work until a real gateway is added. `PAYMENTS_MODE=manual` holds invitations until payment is confirmed, but the admin screen to confirm a payment is not built yet.
4. **Refund and hosting promises.** The pricing page says "full refund within 7 days if the link has not been shared", "Essential lives 12 months" and "Signature never expires". These are placeholders for your policy. Edit them in `src/app/pricing/page.tsx`, `src/components/site/Faq.tsx` and `src/lib/plans.ts`.

## Services to set up

5. **Production database.** The app uses Supabase Postgres. Set the variables in `.env.example` and run `npm run db:migrate`. On Vercel the app refuses to start without a database.
6. **Hosting.** The project builds cleanly for Vercel. I did not deploy anything, because that creates resources on your account. Say the word and I will deploy a preview. Set `NEXT_PUBLIC_SITE_URL` to the public address so share links and previews use it.
7. **Payment gateway.** The checkout flow is built and runs against a mock gateway. PayHere for LKR and Stripe (or similar) for USD each need one adapter file, plus merchant accounts and API keys. The steps are in `docs/PAYMENTS.md`.
8. **Email or WhatsApp provider.** Needed for RSVP notifications and for sending a host their manage link if they lose it. Hosts have no accounts or passwords. They get back into a card with its private manage link, or with the invitation link plus the edit PIN they chose. A host who loses the link and set no PIN can only be helped by you, using the contact they left when creating the card.
9. **Photo storage.** Photos are compressed on the phone and uploaded straight to the Supabase `photos` bucket. Anyone with a photo's address can open it. Deleting a card does not delete its photos yet.

## Content I could not produce or verify

10. **Sinhala and Tamil wording.** I wrote the interface labels and two sample greetings in both languages (`src/lib/invitation/labels.ts`, `src/lib/invitation/templates.ts`). Please have a native speaker review them before launch.
11. **Sample photographs.** The demo invitations have no photos, because I had no licensed images to use. Arch and full photo covers show a drawn placeholder until a host adds a photo. A set of 10 to 15 licensed wedding photos would lift the designs gallery a lot.
12. **Samana Studios Instagram.** Instagram blocks automated viewing, so I could not see the posts. I studied their public website instead and followed that style: near-black background, oversized type, small tracked labels, hairline borders. If particular posts matter to you, send screenshots and I will adjust.
13. **Cultural details.** Ritual names, nekath examples and wording for the Tamil, Muslim, church, mehendi and almsgiving designs are my best understanding. The Avurudu design shows sample auspicious times and directions only, which change every year. Please check all of these with people from each tradition.
14. **Legal pages.** Terms, privacy policy and refund policy are not written.

## Known limits in this version

15. **Abuse protection.** Anyone can create a draft card without an account, so there is a light limit of 20 new cards per hour per network, and the public RSVP form has a simple flood guard per invitation. Photo uploads are limited to 200 an hour per network and wrong team passwords to 10 every 15 minutes. PIN entry locks for 15 minutes after five wrong tries. Add stronger rate limiting and a cleanup of old unpaid drafts before a public launch.
16. **Plan limits are not enforced.** Every published invitation currently has every feature.
17. **Music.** The three soundscapes are generated in the browser, so they are gentle ambience and not songs. Hosts can link their own MP3. A licensed music library is a later decision.
18. **Share preview image.** Links shared on WhatsApp show a generated card with the names, date and venue. It uses a plain built-in font, and names written in Sinhala or Tamil script are left off the card (the occasion, date and venue still show). Adding the invitation fonts to the card is a small follow-up.
19. **Competitor prices.** The figures in `docs/PLAN.md` were read from live sites on 24 November 2026 and will drift.

20. **Check-in link.** The door check-in page lives under the private manage link. Sharing it with an usher gives them full control of the card. A separate check-in only link is a small follow-up.
21. **Old sign in code.** `src/lib/server/auth.ts` was unused and is now deleted. It is in git history if you want it for a future admin panel.
22. **Printed card add-on price.** I proposed USD 7 per design in `src/lib/plans.ts`. It is shown on the pricing page but not charged or locked yet, like the plans.
23. **Print colours.** The print PDF is RGB at 300 dpi. Most local digital printers accept that, but an offset printer may ask for CMYK. Colours can shift slightly on paper, so ask for a proof before a full run.
24. **Shaped cards need cutting.** Arch, leaf, round and other shaped cards need a die or a laser cutter. The PDF includes the cut line, and there is a separate SVG. Please test one design with a real print shop before selling this widely, and tell me what they want changed.
25. **Image export on iPhone.** Creating images was tested in Chrome. Safari on iPhone is known to be fussy with this technique. I added the usual workaround, but it needs a check on a real iPhone.
26. **One guest at a time.** A card can be personalised for one guest per download. Creating a card for every guest in one go, as a zip, is a follow-up.
27. **Team password.** The team area at `/admin` and the `npm run card` tool use one shared password from `ADMIN_PASSWORD`. In development it defaults to `admin`. In production the admin area stays closed until you set it. Choose a long one.
28. **Review is open to every card.** Any host can send for review, with no limit on rounds. If review should belong to a paid plan, or be capped at a number of rounds, tell me and I will add the limit.
29. **No alert when a review arrives.** New requests appear in the queue at `/admin`, but nothing emails or messages you. That needs the email or WhatsApp provider from item 8.
30. **Using the card tool on the live site.** Set `INVITELY_URL` to your site address and `ADMIN_PASSWORD` to the team password before running `npm run card` or `/revise-card`. Pulled cards are saved in `cards/`, which git ignores because they hold customer details.

