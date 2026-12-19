"use client";

import { ArrowUpRight, Check, MapPin, Search, X } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { Field, Input, Textarea } from "@/components/ui/kit";
import { createFromTemplate, getTemplate } from "@/lib/invitation/templates";
import { isMapPin, mapLinkUrl } from "@/lib/invitation/time";
import type { PanelProps } from "./panels";

type Place = { name: string; address: string; pin?: string };

// Only public venues from the collection. Never suggest example homes or private invitations.
const venues = [
  "pahana",
  "nelum",
  "mahanuwara",
  "tharu",
  "monara",
  "kolam",
  "noor",
  "verala",
  "promise",
  "pop",
  "little-star",
  "bulath",
  "dorakada",
  "pihatu",
  "cathedral",
  "ran",
  "maruthani",
  "first-class",
  "udarata",
  "gazette",
  "mathaka",
  "laurel",
].flatMap((id): Place[] => {
  const sample = getTemplate(id)?.sample;
  if (!sample?.venueName || !sample.venueAddress) return [];
  return [{ name: sample.venueName.split(",")[0].replace(/ Ballroom$/, ""), address: sample.venueAddress }];
});

const normalize = (text: string) =>
  text
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}|['’]/gu, "");

function localMatches(query: string) {
  const words = normalize(query).split(/[\s,]+/);
  return venues
    .filter((place) => {
      const text = normalize(place.name + " " + place.address);
      return words.every((word) => text.includes(word));
    })
    .slice(0, 5);
}

function VenueSearch({ onSelect, preferSriLanka }: { onSelect: (place: Place) => void; preferSriLanka: boolean }) {
  const input = useRef<HTMLInputElement>(null);
  const id = useId();
  const [value, setValue] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [response, setResponse] = useState<{ query: string; results: Place[]; offline: boolean }>();
  const query = value.trim();
  const link = /^https?:\/\//i.test(query);
  const searching = open && query.length >= 3 && !link;
  const matches = response?.query === query ? response : undefined;
  const results = searching ? (matches?.results ?? []) : open && !query && preferSriLanka ? venues.slice(0, 4) : [];

  useEffect(() => {
    if (!searching || matches) return;
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      try {
        const res = await fetch("/api/venues", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ query, preferSriLanka }),
          signal: controller.signal,
        });
        if (!res.ok) throw new Error("Search unavailable");
        const places: Place[] = await res.json();
        if (!controller.signal.aborted) {
          setResponse({ query, results: places.length ? places : localMatches(query), offline: false });
        }
      } catch {
        if (!controller.signal.aborted) setResponse({ query, results: localMatches(query), offline: true });
      }
    }, 450);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query, searching, matches, preferSriLanka]);

  function close() {
    setOpen(false);
    setActive(-1);
  }

  function choose(place: Place) {
    close();
    setValue("");
    input.current?.blur();
    onSelect(place);
  }

  return (
    <div className="min-w-0">
      <label htmlFor={id} className="mb-2 block text-sm font-semibold">
        Find a venue
      </label>
      <div className="relative">
        <Search size={17} className="pointer-events-none absolute left-3 top-3.5 text-fg-2" />
        <Input
          ref={input}
          id={id}
          className="pl-10 pr-10"
          type="text"
          inputMode="search"
          placeholder="Search by name or address"
          maxLength={160}
          autoComplete="off"
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={results.length > 0}
          aria-controls={id + "-list"}
          aria-activedescendant={results[active] ? id + "-" + active : undefined}
          value={value}
          onFocus={(event) => {
            setOpen(true);
            if (window.innerWidth < 1024) event.currentTarget.scrollIntoView({ block: "start" });
          }}
          onBlur={close}
          onChange={(e) => {
            setValue(e.target.value);
            setActive(-1);
            setOpen(true);
            if (matches?.offline) setResponse(undefined);
          }}
          onKeyDown={(event) => {
            if (event.nativeEvent.isComposing) return;
            if (event.key === "Escape") close();
            if (event.key === "Enter" && results[active]) {
              event.preventDefault();
              choose(results[active]);
            }
            if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
            event.preventDefault();
            setOpen(true);
            if (!results.length) return;
            const next = event.key === "ArrowDown" ? (active + 1) % results.length : active <= 0 ? results.length - 1 : active - 1;
            setActive(next);
            document.getElementById(id + "-" + next)?.scrollIntoView({ block: "nearest" });
          }}
        />
        {value && (
          <button
            type="button"
            aria-label="Clear venue search"
            className="absolute inset-y-0 right-0 grid w-10 place-items-center"
            onClick={() => {
              setValue("");
              setActive(-1);
              input.current?.focus();
            }}
          >
            <X size={16} />
          </button>
        )}
      </div>
      <div role="status" className="mt-2 text-xs leading-relaxed text-fg-2">
        {!open
          ? "Choose a suggestion to fill in the fields below."
          : link
            ? "Paste your link under Map location below."
            : !query && preferSriLanka
              ? "Popular venues in Sri Lanka"
              : !searching
                ? "Type at least 3 characters to search."
                : !matches
                  ? "Searching for places…"
                  : matches.offline
                    ? results.length
                      ? "Local matches only. Check the address before sharing."
                      : "No local matches. Enter the venue below or try again later."
                    : !results.length
                      ? "No places found. Try adding the city or enter the venue below."
                      : `${results.length} suggestion${results.length === 1 ? "" : "s"}`}
      </div>
      <ul
        id={id + "-list"}
        aria-label="Venue suggestions"
        role="listbox"
        hidden={!results.length}
        className="mt-2 max-h-60 divide-y divide-fg/10 overflow-y-auto rounded-xl border border-fg/15"
      >
        {results.map((place, i) => (
          <li
            key={place.pin ?? place.name}
            role="option"
            id={id + "-" + i}
            aria-selected={i === active}
            className="flex min-h-12 cursor-pointer gap-2 px-3 py-3 text-left hover:bg-page aria-selected:bg-brand/10"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => choose(place)}
          >
            <MapPin size={16} className="mt-0.5 shrink-0 text-brand" />
            <span className="min-w-0 break-words">
              <span className="block text-sm font-medium">{place.name}</span>
              <span className="mt-0.5 block text-xs text-fg-2">{place.address}</span>
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-1 text-xs text-fg-2">
        Search via Photon ·{" "}
        <a className="underline" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">
          © OpenStreetMap contributors
        </a>
      </p>
    </div>
  );
}

export function VenueEditor({ data, set }: Pick<PanelProps, "data" | "set">) {
  const [selected, setSelected] = useState(false);
  const sample = createFromTemplate(data.templateId, data.occasion);
  const clearSample = data.mapQuery === sample.mapQuery ? { mapQuery: "" } : {};
  const pinned = isMapPin(data.mapQuery);
  const query = data.mapQuery.trim() || [data.venueName, data.venueAddress].join(" ").trim();
  return (
    <>
      <VenueSearch
        preferSriLanka={data.timezone === "Asia/Colombo"}
        onSelect={({ name, address, pin }) => {
          set({ venueName: name, venueAddress: address, mapQuery: pin ?? "" });
          setSelected(true);
        }}
      />
      {selected && (
        <p role="status" className="flex items-center gap-2 text-sm text-brand">
          <Check size={16} />
          {pinned ? "Venue and pin updated" : "Venue and address updated"}
        </p>
      )}
      <Field label="Venue name">
        <Input
          value={data.venueName}
          maxLength={120}
          onChange={(e) => {
            setSelected(false);
            set({ venueName: e.target.value, ...clearSample });
          }}
        />
      </Field>
      <Field label="Address">
        <Textarea
          rows={2}
          value={data.venueAddress}
          maxLength={200}
          onChange={(e) => {
            setSelected(false);
            set({ venueAddress: e.target.value, ...clearSample });
          }}
        />
      </Field>
      <div className="grid min-w-0 gap-2 rounded-xl bg-page p-3">
        <div className="flex items-center gap-2 text-sm font-semibold">
          <MapPin size={16} /> Map location
        </div>
        <p className="text-xs leading-relaxed text-fg-2">
          {pinned
            ? "The pin stays fixed when you edit the name or address."
            : data.mapQuery
              ? "Using a custom map search or link."
              : "Using the venue name and address."}
        </p>
        {query && (
          <a
            className="inline-flex min-h-10 items-center gap-1 text-sm font-medium text-brand underline underline-offset-4"
            target="_blank"
            rel="noopener noreferrer"
            href={mapLinkUrl(query)}
          >
            Check directions <ArrowUpRight size={15} />
          </a>
        )}
        <details>
          <summary className="cursor-pointer py-2 text-sm text-brand">
            {data.mapQuery ? "Change map location" : "Use a Google Maps link or pin"}
          </summary>
          <Field label="Map search or Google Maps link" hint="You can also paste latitude and longitude.">
            <Input
              value={data.mapQuery}
              placeholder="Use venue and address"
              maxLength={400}
              onChange={(e) => {
                setSelected(false);
                set({ mapQuery: e.target.value });
              }}
            />
          </Field>
          {data.mapQuery && (
            <button
              type="button"
              className="min-h-11 text-left text-sm font-semibold text-brand"
              onClick={() => {
                setSelected(false);
                set({ mapQuery: "" });
              }}
            >
              Use venue name and address
            </button>
          )}
        </details>
      </div>
    </>
  );
}
