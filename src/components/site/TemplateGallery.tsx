"use client";

import { ArrowDown, ArrowRight, Heart, PenLine, Search, X } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState, type MouseEvent } from "react";
import { DesignPreview } from "@/components/site/DesignPreview";
import { LikeButton, UnlikeButton } from "@/components/site/LikeButton";
import { FluidCover } from "@/components/site/TemplateCover";
import { Button, Input, Select } from "@/components/ui/kit";
import { useLikes } from "@/lib/client/likes";
import { readPreviewNames, rememberPreviewNames, type PreviewNames } from "@/lib/client/previewNames";
import { useSeason } from "@/lib/client/season";
import { getOccasion, occasions } from "@/lib/invitation/occasions";
import { ritualInfo } from "@/lib/invitation/rituals";
import { createDesignSample, galleryTemplates, watercolours, type TemplateDef } from "@/lib/invitation/templates";
import type { OccasionId } from "@/lib/invitation/types";

const items = galleryTemplates();
const available = occasions.filter((o) => items.some((i) => i.occasion === o.id || i.alsoFor.includes(o.id)));
const batch = 12;

type GalleryFilter = OccasionId | "all" | "liked";
type Selection = { filter: GalleryFilter; mostLiked: boolean; preview: string | null; query: string; limit: number };

// Keep the visitor's filters and loaded rows when returning from the studio.
function address(changes: Record<string, string | null>) {
  const params = new URLSearchParams(window.location.search);
  for (const [key, value] of Object.entries(changes)) {
    if (value) params.set(key, value);
    else params.delete(key);
  }
  return params.size ? `?${params}` : window.location.pathname;
}

export function TemplateGallery() {
  return (
    <Suspense fallback={<GalleryView filter="all" mostLiked={false} query="" limit={batch} preview={null} />}>
      <GalleryFromAddress />
    </Suspense>
  );
}

function GalleryFromAddress() {
  const params = useSearchParams();
  const occasion = available.find((o) => o.id === params.get("occasion"))?.id;
  return (
    <GalleryView
      filter={params.get("show") === "liked" ? "liked" : occasion ?? "all"}
      mostLiked={params.get("sort") === "liked"}
      preview={params.get("preview")}
      query={params.get("q") ?? ""}
      limit={Math.max(batch, parseInt(params.get("limit") ?? "", 10) || batch)}
    />
  );
}

function GalleryView({ filter, mostLiked, preview, query, limit }: Selection) {
  const { totals, mine } = useLikes();
  const season = useSeason();
  const featured = watercolours.find((item) => item.season === season)?.id;
  const occasion = filter === "all" || filter === "liked" ? null : filter;
  const picked = occasion
    ? [
        ...items.filter((i) => i.occasion === occasion),
        ...items.filter((i) => i.occasion !== occasion && i.alsoFor.includes(occasion)),
      ]
    : items.filter((i) => filter === "all" || mine.includes(i.id));
  const likes = (id: string) => totals?.[id] ?? 0;
  const terms = query.toLowerCase().trim().split(/\s+/);
  const shown = picked.filter((item) => {
    const text = [item.name, item.meaning, item.description, ...item.tags, ritualInfo[item.theme.ritual].label,
      getOccasion(occasion ?? item.occasion).plural, item.theme.landscape].join(" ").toLowerCase();
    return terms.every((term) => text.includes(term));
  }).sort((a, b) => mostLiked
    ? likes(b.id) - likes(a.id)
    : Number(b.id === featured) - Number(a.id === featured)
  );
  const myCount = items.filter((i) => mine.includes(i.id)).length;
  const myPrinted = mine.filter((id) => id.startsWith("print-")).length;
  const [search, setSearch] = useState(query);
  const searchBox = useRef<HTMLInputElement>(null);
  const namesDialog = useRef<HTMLDialogElement>(null);
  const [names, setNames] = useState<PreviewNames | null>(null);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- session storage is only available after hydration
    setNames(readPreviewNames());
  }, []);

  function changeNames(value: PreviewNames | null) {
    rememberPreviewNames(value);
    setNames(value);
    namesDialog.current?.close();
  }

  function update(changes: Record<string, string | null>) {
    window.history.replaceState(null, "", address({ limit: null, ...changes }));
    if (window.scrollY > 0) window.scrollTo({ top: 0, behavior: "instant" });
  }

  function choose(value: string) {
    setSearch("");
    update({ q: null, show: value === "liked" ? "liked" : null, occasion: value === "liked" || value === "all" ? null : value });
  }

  function find(value: string) {
    setSearch(value);
    update({ q: value.trim() });
  }

  // The open preview lives in the address too, so a phone's back button closes it.
  const pushed = useRef(false);
  useEffect(() => {
    if (!preview) pushed.current = false;
  }, [preview]);
  const openPreview = (id: string) => (e: MouseEvent) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    pushed.current = true;
    window.history.pushState(null, "", address({ preview: id }));
  };
  const closePreview = () => {
    if (pushed.current) window.history.back();
    else window.history.replaceState(null, "", address({ preview: null }));
    pushed.current = false;
  };
  const current = preview ? items.find((i) => i.id === preview) : undefined;
  const at = current ? shown.indexOf(current) : -1;
  const step = (by: number) => {
    if (!shown.length) return;
    const next = shown[(Math.max(at, 0) + by + shown.length) % shown.length];
    window.history.replaceState(null, "", address({ preview: next.id }));
  };
  const occasionFor = (item: TemplateDef) => occasion && item.alsoFor.includes(occasion) ? occasion : item.occasion;
  function sampleFor(item: TemplateDef) {
    const data = createDesignSample(item.id, occasionFor(item));
    return names && getOccasion(data.occasion).hosts === "couple" ? { ...data, ...names, hashtag: "" } : data;
  }
  const back = new URLSearchParams();
  if (occasion) back.set("occasion", occasion);
  if (filter === "liked") back.set("show", "liked");
  if (mostLiked) back.set("sort", "liked");
  if (query) back.set("q", query);
  if (limit > batch) back.set("limit", String(limit));
  const studioHref = (item: TemplateDef) => {
    const o = occasionFor(item);
    const params = new URLSearchParams({ template: item.id });
    if (o !== item.occasion) params.set("occasion", o);
    params.set("gallery", back.toString());
    return `/studio/new?${params}`;
  };

  return (
    <>
      <header className="gallery-head">
        <div>
          <h1>{occasion ? getOccasion(occasion).label : filter === "liked" ? "Your favourite" : "Invitation"} <em>{occasion ? "invitations" : "designs"}</em></h1>
          <p>Preview a design, then personalise it for free.</p>
          {shown.some((item) => getOccasion(occasionFor(item)).hosts === "couple") && (
            <button className="gallery-names" type="button" aria-haspopup="dialog" onClick={() => namesDialog.current?.showModal()}>
              <PenLine size={16} /> {names ? "Edit preview names" : "Try your names"}
            </button>
          )}
        </div>
        <div className="gallery-search">
          <Search aria-hidden="true" size={19} />
          <input ref={searchBox} type="search" placeholder="Search by name or style" aria-label="Search designs" value={search}
            onChange={(e) => find(e.target.value)} maxLength={80} />
          {search && <button type="button" aria-label="Clear search" onClick={() => { find(""); searchBox.current?.focus(); }}><X size={18} /></button>}
        </div>
      </header>
      <dialog ref={namesDialog} onClose={(e) => e.currentTarget.querySelector("form")?.reset()} aria-labelledby="names-title" className="m-auto w-[min(92vw,26rem)] rounded-3xl bg-page p-6 text-fg backdrop:bg-black/50">
        <form key={JSON.stringify(names)} className="grid gap-4" onSubmit={(e) => {
          e.preventDefault();
          const fields = new FormData(e.currentTarget);
          changeNames({ name1: String(fields.get("first")).trim(), name2: String(fields.get("second")).trim() });
        }}>
          <div className="flex items-center justify-between">
            <h2 id="names-title" className="font-serif text-3xl">Try your names</h2>
            <button type="button" aria-label="Close" className="grid size-11 place-items-center" onClick={() => namesDialog.current?.close()}><X size={20} /></button>
          </div>
          <p className="text-sm text-fg-2">See your first names on designs for couples. Existing drafts keep their own names.</p>
          <label className="grid gap-1 text-sm">First name
            <Input className="text-base" name="first" required pattern=".*\S.*" maxLength={24} defaultValue={names?.name1} />
          </label>
          <label className="grid gap-1 text-sm">Partner’s first name
            <Input className="text-base" name="second" required pattern=".*\S.*" maxLength={24} defaultValue={names?.name2} />
          </label>
          <Button type="submit">Preview names</Button>
          {names && <button type="button" className="min-h-11 text-sm underline" onClick={() => changeNames(null)}>Restore sample names</button>}
        </form>
      </dialog>
      <div className="gallery-tools">
        <Select aria-label="Filter by occasion" value={filter} onChange={(e) => choose(e.target.value)}>
          {filter === "liked" && <option value="liked" disabled>Your likes</option>}
          <option value="all">All occasions</option>
          {available.map((o) => <option key={o.id} value={o.id}>{o.plural}</option>)}
        </Select>
        <button type="button" aria-label="Your likes" aria-pressed={filter === "liked"} onClick={() => choose(filter === "liked" ? "all" : "liked")}>
          <Heart size={18} fill={filter === "liked" ? "currentColor" : "none"} /><span>Your likes{myCount ? ` (${myCount})` : ""}</span>
        </button>
        <p aria-live="polite">{shown.length} {shown.length === 1 ? "design" : "designs"}</p>
        <Select aria-label="Sort designs" value={mostLiked ? "liked" : "picks"} onChange={(e) => update({ sort: e.target.value === "liked" ? "liked" : null })}>
          <option value="picks">Our picks</option>
          <option value="liked">Most liked</option>
        </Select>
      </div>

      {!shown.length && (
        <div className="gallery-empty">
          <h2>{query ? "No matching designs" : "No likes yet"}</h2>
          <p>{query ? "Try a different name or style, or browse all occasions." : "Tap the heart on a design to keep it here."}</p>
          <Button onClick={() => choose("all")}>See all designs</Button>
        </div>
      )}
      {filter === "liked" && myPrinted > 0 && (
        <p className="mt-4 text-[0.9rem] text-fg/85">
          You also like {myPrinted} printed {myPrinted === 1 ? "card" : "cards"}.{" "}
          <Link href="/print-cards" className="font-semibold text-brand underline underline-offset-4">See the printed cards</Link>
        </p>
      )}

      <ul className="gallery-grid">
        {shown.slice(0, limit).map((item) => {
          const target = occasionFor(item);
          const previewHref = target === item.occasion ? `/templates/${item.id}` : `/templates?occasion=${target}&preview=${item.id}`;
          return (
            <li key={item.id}>
              <div className="relative">
                <Link href={previewHref} prefetch={false} onClick={openPreview(item.id)} className="gallery-mount" aria-haspopup="dialog" aria-label={`Preview ${item.name}`}>
                  <FluidCover data={sampleFor(item)} />
                </Link>
                <LikeButton id={item.id} name={item.name} className="absolute top-2 right-2" />
              </div>
              <h2>{item.name}</h2>
              <p>{item.meaning}<span>{ritualInfo[item.theme.ritual].label}</span></p>
              <div className="gallery-actions">
                <Link href={previewHref} prefetch={false} onClick={openPreview(item.id)} aria-haspopup="dialog">Preview</Link>
                <Link href={studioHref(item)} prefetch={false}>Customise <ArrowRight size={15} /></Link>
              </div>
              {filter === "liked" && <UnlikeButton id={item.id} name={item.name} />}
            </li>
          );
        })}
      </ul>
      {limit < shown.length && (
        <div className="gallery-more">
          <p>Showing {limit} of {shown.length} designs</p>
          <Button variant="secondary" onClick={() => window.history.replaceState(null, "", address({ limit: String(limit + batch) }))}>
            Show more designs <ArrowDown size={16} />
          </Button>
        </div>
      )}

      {current && (
        <DesignPreview
          id={current.id}
          sample={sampleFor(current)}
          name={current.name}
          meaning={current.meaning}
          occasion={occasionFor(current)}
          hasOpening={current.theme.ritual !== "none"}
          place={at >= 0 ? `${at + 1} of ${shown.length}` : ""}
          useHref={studioHref(current)}
          onClose={closePreview}
          onPrevious={() => step(-1)}
          onNext={() => step(1)}
        />
      )}
    </>
  );
}
