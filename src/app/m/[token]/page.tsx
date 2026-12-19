import { ArrowRight, CalendarDays, ExternalLink, MapPin, PenLine } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { daysUntil, formatEventDate, formatWhen, plural } from "@/components/dashboard/format";
import { GuestsPanel, type GuestRow } from "@/components/dashboard/GuestsPanel";
import { LinkField } from "@/components/dashboard/LinkField";
import { ManageAccess, RememberCard } from "@/components/dashboard/ManageAccess";
import { PublishPanel, type CheckoutOffer } from "@/components/dashboard/PublishPanel";
import { RepliesPanel } from "@/components/dashboard/RepliesPanel";
import { SettingsPanel } from "@/components/dashboard/SettingsPanel";
import { SharePanel } from "@/components/dashboard/SharePanel";
import { SignatureLock } from "@/components/dashboard/SignatureLock";
import { TabBar, type TabItem } from "@/components/dashboard/TabBar";
import { InvitationView } from "@/components/invitation/InvitationView";
import { Badge, ButtonLink, Card, PhoneFrame, buttonClass } from "@/components/ui/kit";
import { reviewItems } from "@/lib/invitation/studio";
import { getOccasion } from "@/lib/invitation/occasions";
import { formatTime } from "@/lib/invitation/time";
import { checkoutPlanIds, formatMoney, getPlan, hasSignature, paymentsMode, planCharge } from "@/lib/plans";
import {
  getInvitationByToken,
  listGuests,
  listRsvps,
  type GuestRecord,
  type InvitationRecord,
  type RsvpRecord,
} from "@/lib/server/invitations";
import { activeProvider } from "@/lib/server/payments";

export const metadata: Metadata = { title: "Manage invitation" };

const tabIds = ["overview", "guests", "replies", "share", "settings"] as const;
type TabId = (typeof tabIds)[number];

type Props = PageProps<"/m/[token]">;

/* ------------------------------ Overview ------------------------------ */

/** What to offer a host who must pay before publishing, or null when publishing is free or already paid for. */
function checkoutOffer(inv: InvitationRecord): CheckoutOffer | null {
  if (paymentsMode() !== "online" || inv.plan !== "free" || inv.status === "published") return null;
  return {
    test: activeProvider().test,
    plans: checkoutPlanIds.map((id) => {
      const { amount, currency } = planCharge(id);
      const plan = getPlan(id);
      return { id, name: plan.name, tagline: plan.tagline, price: formatMoney(amount, currency) };
    }),
  };
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="px-1 text-center">
      <dt className="text-xs text-fg/85 sm:text-sm">{label}</dt>
      <dd className="display mt-2 text-3xl sm:text-4xl">{value.toLocaleString("en-GB")}</dd>
    </div>
  );
}

function MealBreakdown({ rsvps }: { rsvps: RsvpRecord[] }) {
  const byMeal = new Map<string, { guests: number; replies: number }>();
  for (const r of rsvps) {
    if (!r.attending || !r.meal) continue;
    const row = byMeal.get(r.meal) ?? { guests: 0, replies: 0 };
    row.guests += r.partySize;
    row.replies += 1;
    byMeal.set(r.meal, row);
  }
  if (!byMeal.size) return null;
  const rows = [...byMeal.entries()].sort((a, b) => b[1].guests - a[1].guests);
  const max = Math.max(...rows.map(([, v]) => v.guests));

  return (
    <Card className="p-5 sm:p-6">
      <p className="label text-fg/85">Meal preferences</p>
      <p className="mt-2 text-xs text-fg/85">Counted by guests in attending parties.</p>
      <ul className="mt-5 grid gap-4">
        {rows.map(([meal, v]) => (
          <li key={meal}>
            <div className="flex items-baseline justify-between gap-3 text-sm">
              <span className="min-w-0 truncate text-fg/85">{meal}</span>
              <span className="shrink-0 text-fg/85">
                <span className="font-medium text-fg">{v.guests}</span> {v.guests === 1 ? "guest" : "guests"}
                <span className="text-fg/85"> · {plural(v.replies, "reply", "replies")}</span>
              </span>
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-fg/8" aria-hidden>
              <div className="h-full rounded-full bg-brand" style={{ width: `${Math.max(3, (v.guests / max) * 100)}%` }} />
            </div>
          </li>
        ))}
      </ul>
    </Card>
  );
}

function LatestReplies({ inv, rsvps }: { inv: InvitationRecord; rsvps: RsvpRecord[] }) {
  const latest = rsvps.slice(0, 5);
  return (
    <Card className="p-5 sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <p className="label text-fg/85">Latest replies</p>
        {rsvps.length ? (
          <Link
            href={`/m/${inv.manageToken}?tab=replies`}
            scroll={false}
            className="-my-3 inline-flex min-h-11 items-center gap-1.5 text-sm text-brand underline-offset-4 hover:underline"
          >
            See all
            <ArrowRight size={15} strokeWidth={1.5} aria-hidden />
          </Link>
        ) : null}
      </div>
      {latest.length ? (
        <ul className="mt-3 divide-y divide-fg/10">
          {latest.map((r) => (
            <li key={r.id} className="flex items-center justify-between gap-3 py-3.5 last:pb-0">
              <div className="min-w-0">
                <p className="truncate text-[0.95rem] font-medium text-fg">{r.name}</p>
                <p className="mt-0.5 truncate text-xs text-fg/85">
                  {r.attending ? `${plural(r.partySize, "guest", "guests")} · ` : ""}
                  {formatWhen(r.updatedAt, inv.data.timezone)}
                </p>
              </div>
              <Badge tone={r.attending ? "teal" : "red"}>{r.attending ? "Attending" : "Declined"}</Badge>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-4 text-sm leading-relaxed text-fg/85">
          No replies yet. They will appear here as soon as your guests respond.
        </p>
      )}
    </Card>
  );
}

function eventStage(published: boolean, days: number | null, replies: number) {
  if (!published) return "draft";
  if (days === 0) return "today";
  if (days !== null && days < 0) return "past";
  if (replies > 0 || (days !== null && days <= 7)) return "upcoming";
  return "sharing";
}

type Stage = ReturnType<typeof eventStage>;

const primaryTabs: Record<Stage, string[]> = {
  draft: ["overview", "review"],
  sharing: ["overview", "share", "guests"],
  upcoming: ["overview", "replies", "guests"],
  today: ["overview", "guests", "replies"],
  past: ["overview", "replies", "image"],
};

function Overview({ inv, guests, rsvps, stage, days }: {
  inv: InvitationRecord;
  guests: GuestRecord[];
  rsvps: RsvpRecord[];
  stage: Stage;
  days: number | null;
}) {
  const base = `/m/${inv.manageToken}`;
  const signature = hasSignature(inv.plan);
  const attending = rsvps.filter((r) => r.attending);
  const headcount = attending.reduce((sum, r) => sum + r.partySize, 0);
  const replied = new Set(rsvps.map((r) => r.guestId).filter(Boolean));
  const awaiting = guests.filter((g) => !replied.has(g.id)).length;
  const checks = stage === "draft" ? reviewItems(inv.data, signature) : [];
  const wishes = rsvps.filter((r) => r.message).length;
  const checkedIn = guests.filter((g) => g.checkedInAt !== null).length;

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_auto]">
      <div className="grid min-w-0 grid-cols-1 content-start gap-5">
        {(inv.reviewStatus === "ready" || inv.reviewStatus === "requested") && (
          <Link href={`${base}/review`} className="flex items-center justify-between gap-3 rounded-xl border border-brand/25 bg-brand/5 p-4 font-medium text-brand">
            {inv.reviewStatus === "ready" ? "Review the changes our team made" : "Your invitation is with our team"}
            <ArrowRight size={16} aria-hidden />
          </Link>
        )}
        {stage === "draft" && (
          <>
            {checks.length > 0 && (
              <details className="rounded-2xl border border-fg/15 bg-page-2 px-5">
                <summary className="cursor-pointer py-4 font-medium">
                  {plural(checks.length, "item", "items")} to review before publishing
                </summary>
                <ul className="divide-y divide-fg/10 border-t border-fg/10 pb-2">
                  {checks.map(({ id, message }) => (
                    <li key={message}>
                      <Link href={`/studio/${inv.manageToken}#${id}`} prefetch={false}
                        className="flex min-h-11 items-center justify-between gap-2 py-2 text-sm text-brand hover:underline">
                        {message}<ArrowRight size={16} aria-hidden />
                      </Link>
                    </li>
                  ))}
                </ul>
              </details>
            )}
            <PublishPanel id={inv.manageToken} slug={inv.slug} published={false} plan={inv.plan} checkout={checkoutOffer(inv)} />
          </>
        )}
        {stage !== "draft" && (
          <Card className="border-brand/25 bg-gradient-to-br from-brand/5 to-transparent p-5 sm:p-7">
            {stage === "sharing" && (
              <>
                <p className="label text-brand">Your invitation is live</p>
                <h2 className="display mt-3 text-4xl">Invite your guests</h2>
                <LinkField slug={inv.slug} className="mt-5" />
                <div className="mt-5 flex flex-wrap gap-2">
                  <ButtonLink href={`${base}?tab=share`}>Share invitation <ArrowRight size={16} aria-hidden /></ButtonLink>
                  {signature && <ButtonLink href={`${base}?tab=guests`} variant="secondary">Manage guests</ButtonLink>}
                </div>
              </>
            )}
            {stage === "upcoming" && (
              <>
                <p className="label text-brand">{days === null ? "RSVPs" : days === 1 ? "Tomorrow" : `${days} days to go`}</p>
                <h2 className="display mt-3 text-4xl">{headcount ? `${plural(headcount, "guest", "guests")} attending` : "Check your guest count"}</h2>
                <p className="mt-2 text-sm text-fg/85">
                  {plural(rsvps.length, "reply", "replies")} so far{awaiting > 0 ? ` · Waiting for ${plural(awaiting, "reply", "replies")} from your guest list` : ""}
                </p>
                <div className="mt-5 flex flex-wrap gap-2">
                  <ButtonLink href={`${base}?tab=replies`}>Track RSVPs <ArrowRight size={16} aria-hidden /></ButtonLink>
                  <ButtonLink href={`${base}?tab=share`} variant="secondary">Share invitation</ButtonLink>
                </div>
              </>
            )}
            {stage === "today" && (
              <>
                <p className="label text-brand">Event day</p>
                <h2 className="display mt-3 text-4xl">{headcount ? `${plural(headcount, "guest", "guests")} expected today` : "Welcome your guests"}</h2>
                {signature && guests.length > 0 && (
                  <p className="mt-2 text-sm text-fg/85">Parties checked in · {checkedIn} of {guests.length}</p>
                )}
                <div className="mt-5 flex flex-wrap gap-2">
                  {signature && <ButtonLink href={`${base}/checkin`}>Open door check-in <ArrowRight size={16} aria-hidden /></ButtonLink>}
                  <ButtonLink href={`${base}?tab=replies`} variant={signature ? "secondary" : "primary"}>View RSVPs</ButtonLink>
                </div>
              </>
            )}
            {stage === "past" && (
              <>
                <p className="label text-brand">After the event</p>
                <h2 className="display mt-3 text-4xl">Keep a memory of the day</h2>
                <p className="mt-2 text-sm text-fg/85">Save your invitation as a picture{wishes ? ` and revisit ${plural(wishes, "wish", "wishes")} from your guests` : ""}.</p>
                <div className="mt-5 flex flex-wrap gap-2">
                  {wishes > 0 && <ButtonLink href={`${base}?tab=replies&filter=wishes`}>View wishes</ButtonLink>}
                  <ButtonLink href={`${base}/image`} variant={wishes ? "secondary" : "primary"}>Save a keepsake <ArrowRight size={16} aria-hidden /></ButtonLink>
                </div>
              </>
            )}
          </Card>
        )}
        {stage === "sharing" && (
          <p className="text-sm text-fg/85">{plural(inv.views, "view", "views")} · No replies yet</p>
        )}
        {stage !== "draft" && stage !== "sharing" && (
          <dl className="grid grid-cols-3 divide-x divide-fg/15 rounded-2xl border border-fg/15 bg-page-2 py-5">
            <Stat label="Accepted" value={attending.length} />
            <Stat label="Declined" value={rsvps.length - attending.length} />
            <Stat label="Views" value={inv.views} />
          </dl>
        )}
        {rsvps.length > 0 && stage !== "draft" && (
          <>
            <LatestReplies inv={inv} rsvps={rsvps} />
            <MealBreakdown rsvps={rsvps} />
          </>
        )}
      </div>

      <aside className="hidden lg:block" aria-label="Preview">
        <div className="sticky top-24">
          <PhoneFrame width={248}>
            <InvitationView data={inv.data} embedded skipRitual lite />
          </PhoneFrame>
        </div>
      </aside>
    </div>
  );
}

/* -------------------------------- Page -------------------------------- */

/** Everything the page needs, read at request time, with the clock read alongside the data. */
async function load(token: string) {
  const inv = await getInvitationByToken(token);
  if (!inv) return null;
  const [guests, rsvps] = await Promise.all([listGuests(inv.id), listRsvps(inv.id)]);
  return { inv, guests, rsvps, now: Date.now() };
}

async function Manage({ params, searchParams }: Props) {
  await connection();
  const [{ token }, sp] = await Promise.all([params, searchParams]);
  const tab: TabId = tabIds.find((t) => t === sp.tab) ?? "overview";
  const loaded = await load(token);
  if (!loaded) notFound();
  const { inv, guests, rsvps, now } = loaded;

  const published = inv.status === "published";
  const days = daysUntil(inv.data.date, inv.data.timezone, now);
  const stage = eventStage(published, days, rsvps.length);
  const occasion = getOccasion(inv.data.occasion);
  const base = `/m/${inv.manageToken}`;
  const tabs: TabItem[] = [
    { id: "overview", label: "Overview", href: `${base}?tab=overview` },
    { id: "guests", label: "Guests", href: `${base}?tab=guests`, count: guests.length },
    { id: "replies", label: "Replies", href: `${base}?tab=replies`, count: rsvps.length },
    { id: "share", label: "Share", href: `${base}?tab=share` },
    { id: "review", label: "Review", href: `${base}/review` },
    { id: "image", label: "Image card", href: `${base}/image` },
    { id: "print", label: "Print card", href: `${base}/print` },
    { id: "settings", label: "Settings", href: `${base}?tab=settings` },
  ];

  let panel;
  if (tab === "guests") {
    // Replies are newest first, so the first one found for a guest is their latest.
    const replyByGuest = new Map<string, "yes" | "no">();
    for (const r of rsvps) {
      if (r.guestId && !replyByGuest.has(r.guestId)) replyByGuest.set(r.guestId, r.attending ? "yes" : "no");
    }
    const rows: GuestRow[] = guests.map((g) => ({
      id: g.id,
      name: g.name,
      seats: g.seats,
      token: g.token,
      table: g.table,
      phone: g.phone,
      opened: g.openedAt !== null,
      checkedIn: g.checkedInAt !== null,
      reply: replyByGuest.get(g.id) ?? null,
    }));
    panel = hasSignature(inv.plan) ? (
      <GuestsPanel invitationId={inv.manageToken} slug={inv.slug} published={published} guests={rows} />
    ) : (
      <SignatureLock
        published={published}
        token={inv.manageToken}
        title="A personal link for every guest"
        text="Each guest or family gets their own link that greets them by name, reserves their seats and matches their reply to your list. It also unlocks door check-in, the wishes wall and the day-of and thank you views. Until then, share your one public link from the Share tab."
      />
    );
  } else if (tab === "replies") {
    panel = (
      <RepliesPanel
        key={sp.filter === "wishes" ? "wishes" : "all"}
        showWishes={sp.filter === "wishes"}
        invitationId={inv.manageToken}
        timeZone={inv.data.timezone}
        question={inv.data.rsvp.customQuestion ?? ""}
        replies={rsvps.map((r) => ({
          id: r.id,
          name: r.name,
          phone: r.phone,
          attending: r.attending,
          partySize: r.partySize,
          meal: r.meal,
          answer: r.answer,
          message: r.message,
          hidden: r.hidden,
          updatedAt: r.updatedAt,
        }))}
      />
    );
  } else if (tab === "share") {
    panel = <SharePanel invitationId={inv.manageToken} slug={inv.slug} title={inv.title} published={published} />;
  } else if (tab === "settings") {
    panel = (
      <div className="grid grid-cols-1 gap-6 [&>*]:min-w-0">
        {published && <PublishPanel id={inv.manageToken} slug={inv.slug} published plan={inv.plan} checkout={null} />}
        <ManageAccess token={inv.manageToken} slug={inv.slug} title={inv.title} hasPin={inv.hasPin} />
        <SettingsPanel id={inv.manageToken} slug={inv.slug} title={inv.title} />
      </div>
    );
  } else {
    panel = (
      <>
        <Overview inv={inv} guests={guests} rsvps={rsvps} stage={stage} days={days} />
        {sp.new === "1" && !published && (
          <div className="mt-6">
            <ManageAccess token={inv.manageToken} slug={inv.slug} title={inv.title} hasPin={inv.hasPin} highlight />
          </div>
        )}
      </>
    );
  }

  return (
    <>
      <RememberCard token={inv.manageToken} slug={inv.slug} />
      <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-3">
            <p className="label text-brand">{occasion.label}</p>
            <Badge tone={published ? "teal" : "neutral"}>
              {published ? <span aria-hidden className="size-1.5 rounded-full bg-aqua" /> : null}
              {published ? "Live" : "Draft"}
            </Badge>
          </div>
          <h1 className="display mt-4 break-words text-5xl sm:text-6xl">{inv.title}</h1>
          <p className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-sm text-fg/85">
            <span className="inline-flex items-center gap-2">
              <CalendarDays size={16} strokeWidth={1.5} aria-hidden className="text-fg/85" />
              {formatEventDate(inv.data.date)}
              {inv.data.time ? `, ${formatTime(inv.data.time)}` : ""}
            </span>
            {inv.data.venueName ? (
              <span className="inline-flex min-w-0 items-center gap-2">
                <MapPin size={16} strokeWidth={1.5} aria-hidden className="shrink-0 text-fg/85" />
                <span className="truncate">{inv.data.venueName}</span>
              </span>
            ) : null}
          </p>
        </div>
        <div className="flex shrink-0 gap-2">
          <ButtonLink href={`/studio/${inv.manageToken}`} variant="secondary" className="flex-1 sm:flex-none">
            <PenLine size={16} strokeWidth={1.5} aria-hidden />
            Edit design
          </ButtonLink>
          <a
            href={published ? `/i/${inv.slug}` : `/i/${inv.slug}?k=${inv.manageToken}`}
            target="_blank"
            rel="noopener"
            className={buttonClass("secondary", "md", "flex-1 sm:flex-none")}
          >
            {published ? "View" : "Preview"}
            <ExternalLink size={15} strokeWidth={1.5} aria-hidden />
          </a>
        </div>
      </div>

      <div className="mt-8">
        <TabBar tabs={tabs} active={tab} primary={primaryTabs[stage]} />
      </div>
      <div className="mt-6 sm:mt-8">{panel}</div>
    </>
  );
}

function ManageFallback() {
  return (
    <div aria-hidden className="animate-pulse">
      <div className="h-3 w-24 rounded-full bg-fg/10" />
      <div className="mt-5 h-12 w-3/4 max-w-md rounded-xl bg-fg/8" />
      <div className="mt-5 h-4 w-48 rounded-full bg-fg/8" />
      <div className="mt-9 h-12 border-b border-fg/10" />
      <div className="mt-8 h-56 rounded-2xl bg-fg/8" />
    </div>
  );
}

export default function ManagePage({ params, searchParams }: Props) {
  return (
    <Suspense fallback={<ManageFallback />}>
      <Manage params={params} searchParams={searchParams} />
    </Suspense>
  );
}
