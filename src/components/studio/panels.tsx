"use client";

import { ChevronRight, ImagePlus, Plus, X } from "lucide-react";
import { useRef, useState } from "react";
import { Field, Input, Select, Textarea } from "@/components/ui/kit";
import { compressImage } from "@/lib/client/image";
import { localDraft } from "@/lib/client/drafts";
import { COVER_WASH, hasOwnPhotoSpace, takesPhotoBehind } from "@/lib/invitation/cover";
import { getOccasion, occasions } from "@/lib/invitation/occasions";
import { changeOccasion, limits, title, type Editor } from "@/lib/invitation/studio";
import { addDays } from "@/lib/invitation/templates";
import { todayPlus } from "@/lib/invitation/time";
import type { InvitationData, OccasionId, SectionId, ThemeConfig } from "@/lib/invitation/types";
import { Group, IconButton, PhotoPicker, RowActions, Slider, Toggle, moveItem } from "./controls";
import { StylePanel } from "./StylePanel";
import { VenueEditor } from "./VenueEditor";

export interface PanelProps {
  data: InvitationData;
  set: (patch: Partial<InvitationData>) => void;
  update: (change: (current: InvitationData) => InvitationData) => void;
  setTheme: (patch: Partial<ThemeConfig>) => void;
  replay: () => void;
  signature: boolean;
  saved: boolean;
  open: (section: Editor) => void;
  processing: (busy: boolean) => void;
}

const newId = () => Math.random().toString(36).slice(2, 9);

const timezones = [
  "Asia/Colombo",
  "Asia/Kolkata",
  "Asia/Dubai",
  "Asia/Singapore",
  "Asia/Kuala_Lumpur",
  "Asia/Tokyo",
  "Australia/Sydney",
  "Australia/Melbourne",
  "Pacific/Auckland",
  "Europe/London",
  "Europe/Paris",
  "Europe/Berlin",
  "Europe/Rome",
  "Europe/Zurich",
  "America/New_York",
  "America/Chicago",
  "America/Los_Angeles",
  "America/Toronto",
];

function OccasionPicker({ data, set, saved }: PanelProps) {
  const [proposed, propose] = useState<OccasionId | null>(null);
  const collision = proposed && !saved && localDraft(proposed);
  return (
    <Group title="Occasion">
      <Select
        value={proposed ?? data.occasion}
        onChange={(e) => propose(e.target.value === data.occasion ? null : (e.target.value as OccasionId))}
        aria-label="Occasion"
      >
        {occasions.map((o) => (
          <option key={o.id} value={o.id}>
            {o.label}
          </option>
        ))}
      </Select>
      {proposed && (
        <div className="grid gap-3 text-sm">
          <p>
            Use {getOccasion(proposed).label} wording, sections and times where the original examples remain? Names and custom
            entries stay. Review them before sharing.
          </p>
          {collision && (
            <p className="font-medium">This replaces the existing {getOccasion(proposed).label} draft on this device.</p>
          )}
          <div className="flex flex-wrap gap-4">
            <button
              className="min-h-11 font-semibold text-brand"
              onClick={() => {
                set(changeOccasion(data, proposed));
                propose(null);
              }}
            >
              Change occasion
            </button>
            <button className="min-h-11" onClick={() => propose(null)}>
              Cancel
            </button>
          </div>
        </div>
      )}
    </Group>
  );
}

export function SectionPanel({ id, ...props }: PanelProps & { id: Editor }) {
  const { data, set, saved, open, signature, processing } = props;
  const theme = data.theme;
  const occ = getOccasion(data.occasion);
  const changeDate = (date: string) => {
    if (!date) return;
    const patch: Partial<InvitationData> = { date };
    if (!saved && data.rsvp.deadline === addDays(data.date, -21)) {
      const deadline = addDays(date, -21);
      patch.rsvp = { ...data.rsvp, deadline: deadline >= todayPlus(0) ? deadline : undefined };
    }
    set(patch);
  };

  const jump = (to: Editor, label = title(to)) => (
    <button
      type="button"
      onClick={() => open(to)}
      className="flex min-h-11 items-center justify-between gap-3 rounded-xl border border-fg/15 px-3 text-left text-sm font-medium text-brand hover:bg-page"
    >
      {label} <ChevronRight size={16} />
    </button>
  );

  switch (id) {
    case "style":
      return <StylePanel {...props} />;
    case "cover":
      return (
        <>
          <Group title="Names">
            <Field label={occ.name1Label}>
              <Input value={data.name1} maxLength={60} onChange={(e) => set({ name1: e.target.value })} />
            </Field>
            <Field label={occ.name2Label ?? "Second name (optional)"}>
              <Input value={data.name2} maxLength={60} onChange={(e) => set({ name2: e.target.value })} />
            </Field>
            {occ.hosts === "couple" && Math.max(data.name1.length, data.name2.length) > 14 && (
              <p className="text-sm text-fg/80">For larger lettering, try first names here and put full names in your invitation message.</p>
            )}
            <Field label="Line above the names">
              <Input value={data.kicker} maxLength={160} onChange={(e) => set({ kicker: e.target.value })} />
            </Field>
            <Field label="Line below the names">
              <Input value={data.subline} maxLength={160} onChange={(e) => set({ subline: e.target.value })} />
            </Field>
            {jump("date")}
            {jump("venue", "Edit venue")}
          </Group>

          {(hasOwnPhotoSpace(theme.hero) || takesPhotoBehind(theme.hero)) && (
            <Group title="Cover photo">
              {hasOwnPhotoSpace(theme.hero) && !data.heroPhoto && (
                <p className="text-sm text-fg/80">Add your own picture here. Gallery samples stay out of your invitation.</p>
              )}
              <PhotoPicker
                label="Cover photo"
                value={data.heroPhoto}
                processing={processing}
                onChange={(v) =>
                  set({ heroPhoto: v, coverWash: v && takesPhotoBehind(theme.hero) ? (data.coverWash ?? COVER_WASH) : undefined })
                }
              />
              {takesPhotoBehind(theme.hero) && data.heroPhoto && (
                <>
                  <Toggle
                    checked={data.coverWash !== undefined}
                    onChange={(on) => set({ coverWash: on ? COVER_WASH : undefined })}
                    label="Show it behind the words"
                  />
                  {data.coverWash !== undefined && (
                    <Slider label="Fade" value={data.coverWash} min={0} max={95} onChange={(v) => set({ coverWash: v })} />
                  )}
                </>
              )}
            </Group>
          )}
          <OccasionPicker {...props} />
        </>
      );
    case "countdown":
    case "date":
      return (
        <Group
          title="Event timing"
          hint="The cover, countdown, calendar and footer share these values. Schedule times stay independent."
        >
          <div className="grid gap-3">
            <Field label="Date">
              <Input type="date" value={data.date} onChange={(e) => changeDate(e.target.value)} />
            </Field>
            <Field label="Main time">
              <Input type="time" value={data.time} onChange={(e) => e.target.value && set({ time: e.target.value })} />
            </Field>
          </div>
          <Field label="Time zone" hint="Countdowns stay correct for guests abroad.">
            <Select value={data.timezone} onChange={(e) => set({ timezone: e.target.value })}>
              {(timezones.includes(data.timezone) ? timezones : [data.timezone, ...timezones]).map((z) => (
                <option key={z} value={z}>
                  {z.replace(/_/g, " ")}
                </option>
              ))}
            </Select>
          </Field>
          {data.rsvp.enabled && data.sections.includes("rsvp") && data.rsvp.deadline && data.rsvp.deadline > data.date && (
            <p role="alert" className="text-sm text-red-700">
              The reply deadline is after your event. Update it in RSVP.
            </p>
          )}
          {jump("cover", "Back to cover")}
        </Group>
      );
    case "venue":
      return (
        <div className="grid grid-cols-1 gap-4 px-5 py-4">
          <VenueEditor data={data} set={set} />
          {jump("date")}
        </div>
      );
    case "message":
      return (
        <Group title="Wording">
          <Field label="Invitation message">
            <Textarea rows={4} value={data.message} maxLength={900} onChange={(e) => set({ message: e.target.value })} />
          </Field>
          <Field label="Hosts line" hint="For example the parents' names.">
            <Input value={data.hostsLine} maxLength={200} onChange={(e) => set({ hostsLine: e.target.value })} />
          </Field>
          {jump("thanks", "Edit the thank you note")}
        </Group>
      );
    case "footer":
      return (
        <Group title="Closing line">
          <Field label="Hashtag (optional)">
            <Input value={data.hashtag} maxLength={60} onChange={(e) => set({ hashtag: e.target.value })} />
          </Field>
          {jump("cover", "Edit names")}
          {jump("date")}
        </Group>
      );
    case "schedule":
    case "nekath":
      return <SchedulePanel {...props} id={id} />;
    case "rsvp":
      return <RsvpPanel {...props} />;
    case "thanks":
      return (
        <Group
          title="After the day"
          hint={
            signature ? "This replaces the invitation message after the event." : "Guests see this after the event with Signature."
          }
        >
          <Field label="Thank you note">
            <Textarea rows={4} value={data.thankYou} maxLength={600} onChange={(e) => set({ thankYou: e.target.value })} />
          </Field>
          {jump("message", "Edit invitation message")}
        </Group>
      );
    case "wishes":
      return (
        <Group
          title="Guest messages"
          hint={
            signature
              ? "Published wishes appear here once guests reply."
              : "Guests see the wishes wall with Signature. Any example wishes here are for editing only."
          }
        >
          <p className="text-sm">
            Guests can leave a wish when replies and wishes are enabled in RSVP. Manage individual wishes under Replies on your
            manage page.
          </p>
          {jump("rsvp", "Edit RSVP settings")}
        </Group>
      );
    default:
      return (
        <div className="p-5">
          <SectionBody {...props} id={id} />
        </div>
      );
  }
}

function SchedulePanel({ data, set, id }: PanelProps & { id: "schedule" | "nekath" }) {
  const events = data.events;
  const nekath = data.nekath;

  const patchEvent = (i: number, patch: Partial<InvitationData["events"][number]>) =>
    set({ events: events.map((e, idx) => (idx === i ? { ...e, ...patch } : e)) });
  const patchNekath = (i: number, patch: Partial<InvitationData["nekath"][number]>) =>
    set({ nekath: nekath.map((n, idx) => (idx === i ? { ...n, ...patch } : n)) });

  return id === "schedule" ? (
    <Group title="Order of the day" hint={`${events.length} of ${limits.events} moments`}>
      {events.map((e, i) => (
        <div key={e.id} className="grid gap-2 rounded-xl border border-fg/10 bg-page-3/40 p-3">
          <div className="grid gap-2">
            <Input
              type="time"
              value={e.time}
              onChange={(ev) => ev.target.value && patchEvent(i, { time: ev.target.value })}
              className="min-w-0"
              aria-label="Time"
            />
            <Input
              value={e.title}
              placeholder="What happens"
              maxLength={100}
              onChange={(ev) => patchEvent(i, { title: ev.target.value })}
              aria-label="Title"
            />
          </div>
          <Input
            value={e.note ?? ""}
            placeholder="Note (optional)"
            maxLength={200}
            onChange={(ev) => patchEvent(i, { note: ev.target.value })}
            aria-label="Note"
          />
          <div className="flex flex-col items-end gap-2">
            <Input
              value={e.place ?? ""}
              placeholder="Place (optional)"
              maxLength={120}
              onChange={(ev) => patchEvent(i, { place: ev.target.value })}
              aria-label="Place"
            />
            <RowActions
              name={e.title || `moment ${i + 1}`}
              index={i}
              count={events.length}
              onMove={(a, b) => set({ events: moveItem(events, a, b) })}
              onRemove={() => set({ events: events.filter((_, idx) => idx !== i) })}
            />
          </div>
        </div>
      ))}
      <button
        disabled={events.length >= limits.events}
        type="button"
        onClick={() => set({ events: [...events, { id: newId(), title: "", time: "18:00" }] })}
        className="flex min-h-11 items-center justify-center gap-2 rounded-xl border border-dashed disabled:opacity-50 border-fg/20 text-[0.86rem] text-fg/90 hover:border-brand/60 hover:text-brand"
      >
        <Plus size={16} /> Add a moment
      </button>
    </Group>
  ) : (
    <Group title="Ceremony" hint={`${nekath.length} of ${limits.nekath} times. Each has its own countdown.`}>
      {nekath.map((n, i) => (
        <div key={n.id} className="grid gap-2 rounded-xl border border-fg/10 bg-page-3/40 p-3">
          <div className="grid gap-2">
            <Input
              type="time"
              value={n.time}
              onChange={(ev) => ev.target.value && patchNekath(i, { time: ev.target.value })}
              className="min-w-0"
              aria-label="Time"
            />
            <Input
              value={n.title}
              placeholder="Ritual"
              maxLength={100}
              onChange={(ev) => patchNekath(i, { title: ev.target.value })}
              aria-label="Ritual"
            />
          </div>
          <div className="flex flex-col items-end gap-2">
            <Input
              value={n.note ?? ""}
              placeholder="Note, for example At the main door"
              maxLength={200}
              onChange={(ev) => patchNekath(i, { note: ev.target.value })}
              aria-label="Note"
            />
            <RowActions
              name={n.title || `ritual ${i + 1}`}
              index={i}
              count={nekath.length}
              onMove={(a, b) => set({ nekath: moveItem(nekath, a, b) })}
              onRemove={() => set({ nekath: nekath.filter((_, idx) => idx !== i) })}
            />
          </div>
        </div>
      ))}
      <button
        disabled={nekath.length >= limits.nekath}
        type="button"
        onClick={() => set({ nekath: [...nekath, { id: newId(), title: "", time: "09:00" }] })}
        className="flex min-h-11 items-center justify-center gap-2 rounded-xl border border-dashed disabled:opacity-50 border-fg/20 text-[0.86rem] text-fg/90 hover:border-brand/60 hover:text-brand"
      >
        <Plus size={16} /> Add an auspicious time
      </button>
    </Group>
  );
}

function GalleryEditor({ data, set, update, processing }: PanelProps) {
  const input = useRef<HTMLInputElement | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const max = limits.photos;

  const add = async (files: FileList | null) => {
    if (!files?.length) return;
    setBusy(true);
    setError("");
    const photos: string[] = [];
    const failed: string[] = [];
    processing(true);
    try {
      for (const file of Array.from(files)) {
        if (data.gallery.length + photos.length >= max) {
          failed.push(`${file.name} exceeds the photo limit`);
          continue;
        }
        try {
          photos.push(await compressImage(file, 1400, 380_000));
        } catch {
          failed.push(`Could not add ${file.name}`);
        }
      }
      if (photos.length) update((d) => ({ ...d, gallery: [...d.gallery, ...photos].slice(0, max) }));
      setError(failed.join(". "));
    } finally {
      processing(false);
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  };

  return (
    <div className="grid gap-2">
      <div className="grid grid-cols-4 gap-2">
        {data.gallery.map((src, i) => (
          <div
            key={`${i}-${src.slice(-12)}`}
            className="group relative aspect-square overflow-hidden rounded-lg border border-fg/10"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} alt="" className="h-full w-full object-cover" />
            <button
              type="button"
              aria-label={`Remove photo ${i + 1}`}
              onClick={() => set({ gallery: data.gallery.filter((_, idx) => idx !== i) })}
              className="absolute right-1 top-1 flex h-7 w-7 items-center justify-center rounded-full bg-black/70 text-on-brand"
            >
              <X size={14} />
            </button>
          </div>
        ))}
        {data.gallery.length < max ? (
          <button
            type="button"
            onClick={() => input.current?.click()}
            className="flex aspect-square items-center justify-center rounded-lg border border-dashed border-fg/25 text-fg/85 hover:border-brand/60 hover:text-brand"
            disabled={busy}
            aria-label="Add photos"
          >
            <ImagePlus size={20} strokeWidth={1.4} />
          </button>
        ) : null}
      </div>
      <p className="text-[0.76rem] text-fg/85">
        {busy ? "Adding photos…" : `${data.gallery.length} of ${max} photos. They are resized on your phone before upload.`}
      </p>
      {error ? <p className="text-[0.8rem] text-red-700">{error}</p> : null}
      <input ref={input} type="file" accept="image/*" multiple className="hidden" onChange={(e) => void add(e.target.files)} />
    </div>
  );
}

function SectionBody({ id, ...props }: PanelProps & { id: SectionId }) {
  const { data, set, update, processing } = props;
  if (id === "gallery") return <GalleryEditor {...props} />;
  if (id === "gift") {
    return (
      <Textarea
        rows={3}
        value={data.giftNote}
        maxLength={600}
        onChange={(e) => set({ giftNote: e.target.value })}
        aria-label="Gift note"
      />
    );
  }
  if (id === "details") {
    return (
      <div className="grid gap-3">
        <Field label="Dress code">
          <Input value={data.dressCode} maxLength={160} onChange={(e) => set({ dressCode: e.target.value })} />
        </Field>
        <Field label="Notes for guests">
          <Textarea rows={3} value={data.notes} maxLength={600} onChange={(e) => set({ notes: e.target.value })} />
        </Field>
        <div className="grid gap-2">
          <span className="text-[0.78rem] font-medium text-fg/90">Contacts</span>
          {data.contacts.map((c, i) => (
            <div key={c.id} className="flex items-center gap-2">
              <Input
                value={c.name}
                placeholder="Name"
                maxLength={60}
                onChange={(e) => set({ contacts: data.contacts.map((x, idx) => (idx === i ? { ...x, name: e.target.value } : x)) })}
                aria-label="Contact name"
              />
              <Input
                value={c.phone}
                placeholder="Phone"
                type="tel"
                maxLength={30}
                onChange={(e) =>
                  set({ contacts: data.contacts.map((x, idx) => (idx === i ? { ...x, phone: e.target.value } : x)) })
                }
                aria-label="Contact phone"
              />
              <IconButton
                label={`Remove ${c.name || `contact ${i + 1}`}`}
                tone="danger"
                onClick={() => set({ contacts: data.contacts.filter((_, idx) => idx !== i) })}
              >
                <X size={15} />
              </IconButton>
            </div>
          ))}
          {data.contacts.length < limits.contacts ? (
            <button
              type="button"
              className="justify-self-start text-[0.82rem] text-brand hover:underline"
              onClick={() => set({ contacts: [...data.contacts, { id: newId(), name: "", phone: "" }] })}
            >
              Add a contact
            </button>
          ) : null}
        </div>
      </div>
    );
  }
  if (id === "story") {
    return (
      <div className="grid gap-3">
        {data.story.map((s, i) => (
          <div key={s.id} className="grid gap-2 rounded-xl border border-fg/10 bg-page-3/40 p-3">
            <div className="flex gap-2">
              <Input
                value={s.when ?? ""}
                placeholder="Year"
                maxLength={40}
                className="!w-24 shrink-0"
                onChange={(e) => set({ story: data.story.map((x, idx) => (idx === i ? { ...x, when: e.target.value } : x)) })}
                aria-label="When"
              />
              <Input
                value={s.title}
                placeholder="Title"
                maxLength={100}
                onChange={(e) => set({ story: data.story.map((x, idx) => (idx === i ? { ...x, title: e.target.value } : x)) })}
                aria-label="Title"
              />
            </div>
            <Textarea
              rows={2}
              value={s.text}
              placeholder="A sentence or two"
              maxLength={600}
              onChange={(e) => set({ story: data.story.map((x, idx) => (idx === i ? { ...x, text: e.target.value } : x)) })}
              aria-label="Story"
            />
            <div className="grid gap-3">
              <PhotoPicker
                processing={processing}
                label="Photo (optional)"
                aspect="1 / 1"
                value={s.photo}
                onChange={(v) => update((d) => ({ ...d, story: d.story.map((x) => (x.id === s.id ? { ...x, photo: v } : x)) }))}
              />
              <RowActions
                name={s.title || `chapter ${i + 1}`}
                index={i}
                count={data.story.length}
                onMove={(a, b) => set({ story: moveItem(data.story, a, b) })}
                onRemove={() => set({ story: data.story.filter((_, idx) => idx !== i) })}
              />
            </div>
          </div>
        ))}
        {data.story.length < limits.story ? (
          <button
            type="button"
            className="justify-self-start text-[0.82rem] text-brand hover:underline"
            onClick={() => set({ story: [...data.story, { id: newId(), title: "", when: "", text: "" }] })}
          >
            Add a chapter
          </button>
        ) : null}
      </div>
    );
  }
  return null;
}

function RsvpPanel({ data, set, open, signature }: PanelProps) {
  const rsvp = data.rsvp;
  const patch = (p: Partial<InvitationData["rsvp"]>) => set({ rsvp: { ...rsvp, ...p } });

  return (
    <Group title="Replies" hint="When this section is visible, guests can reply. Hide it to stop collecting replies.">
      <div className="grid gap-3">
        <Field label="Reply by">
          <Input
            type="date"
            max={data.date}
            value={rsvp.deadline ?? ""}
            onChange={(e) => patch({ deadline: e.target.value || undefined })}
          />
        </Field>
        <Field label="Largest party">
          <Input
            type="number"
            min={1}
            max={20}
            value={rsvp.maxPartySize}
            onChange={(e) => patch({ maxPartySize: Math.min(20, Math.max(1, Number(e.target.value) || 1)) })}
          />
        </Field>
      </div>
      {rsvp.deadline && rsvp.deadline > data.date && (
        <p role="alert" className="text-sm text-red-700">
          Choose a reply deadline on or before the event.
        </p>
      )}
      <p className="text-[0.76rem] leading-snug text-fg/85">
        Guests with a personal link can only bring the seats you reserved for them.
      </p>
      <Toggle checked={rsvp.askMeal} onChange={(v) => patch({ askMeal: v })} label="Ask for a meal preference" />
      {rsvp.askMeal ? (
        <Field
          label="Meal choices"
          hint={`Separate up to ${limits.meals} choices with commas. Use at most ${limits.mealLength} characters per choice.`}
        >
          <Input
            value={rsvp.mealOptions.join(",")}
            onChange={(e) => patch({ mealOptions: e.target.value.split(",") })}
            onBlur={() => patch({ mealOptions: rsvp.mealOptions.map((s) => s.trim()).filter(Boolean) })}
          />
        </Field>
      ) : null}
      <Toggle
        checked={rsvp.askMessage}
        onChange={(v) => patch({ askMessage: v })}
        label="Let guests leave a wish"
        hint={
          signature
            ? "Choose which wishes appear on your wall under Replies."
            : "Read wishes under Replies. A public wishes wall needs Signature."
        }
      />
      <Field label="Your own question (optional)" hint="For example: Which song gets you dancing?">
        <Input value={rsvp.customQuestion ?? ""} maxLength={120} onChange={(e) => patch({ customQuestion: e.target.value })} />
      </Field>
      <button className="min-h-11 text-left text-sm font-medium text-brand" onClick={() => open("thanks")}>
        Edit the thank you note →
      </button>
    </Group>
  );
}
