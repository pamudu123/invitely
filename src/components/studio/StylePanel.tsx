"use client";

import { useState } from "react";
import { Divider, ornamentLabels } from "@/components/invitation/ornaments";
import { ritualInfo } from "@/lib/invitation/rituals";
import { Field, Input } from "@/components/ui/kit";
import { sceneInfo, themeScene, usesScene } from "@/lib/invitation/scenes";
import { getTemplate } from "@/lib/invitation/templates";
import { fontPairs, getPalette, palettes } from "@/lib/invitation/theme";
import type { EffectId, MusicId, OrnamentId, Palette, RitualId } from "@/lib/invitation/types";
import { Fold, Tile } from "./controls";
import type { PanelProps } from "./panels";

const musicOptions: { id: MusicId; label: string; hint: string }[] = [
  { id: "none", label: "Silent", hint: "No music" },
  { id: "serene", label: "Serene", hint: "Soft bells" },
  { id: "warm", label: "Warm", hint: "Slow strings" },
  { id: "joyful", label: "Joyful", hint: "Bright kalimba" },
  { id: "custom", label: "Your song", hint: "Link to an MP3" },
];

const effectOptions: { id: EffectId; label: string }[] = [
  { id: "none", label: "None" },
  { id: "petals", label: "Petals" },
  { id: "sparkles", label: "Sparkles" },
  { id: "confetti", label: "Confetti" },
  { id: "snow", label: "Snow" },
];

const customKeys: { key: keyof Palette; label: string }[] = [
  { key: "bg", label: "Paper" },
  { key: "ink", label: "Text" },
  { key: "accent", label: "Accent" },
  { key: "deep", label: "Deep tone" },
];

/** A few choices first, always with the current one, and the rest on request. */
function useShortList<T>(all: T[], isActive: (item: T) => boolean, count: number) {
  const [full, setFull] = useState(false);
  const first = all.slice(0, count);
  const current = all.find(isActive);
  const short = current && !first.includes(current) ? [current, ...first.slice(0, count - 1)] : first;
  const more =
    all.length > count ? (
      <button
        type="button"
        aria-expanded={full}
        className="min-h-11 justify-self-start text-[0.82rem] text-brand underline-offset-4 hover:underline"
        onClick={() => setFull((v) => !v)}
      >
        {full ? "Show fewer" : `Show all ${all.length}`}
      </button>
    ) : null;
  return { list: full ? all : short, more };
}

const allOrnaments = Object.keys(ornamentLabels) as OrnamentId[];

type DesignGroup = "colours" | "lettering" | "ornament" | "opening" | "sound" | "effect";

export function StylePanel({ data, setTheme, set, replay }: PanelProps) {
  const theme = data.theme;
  const palette = getPalette(theme);
  const colours = useShortList(palettes, (p) => p.id === theme.paletteId && !theme.custom, 12);
  const ornaments = useShortList(allOrnaments, (o) => o === theme.ornament, 8);
  // One group open at a time, so there is little to scroll past.
  const [open, setOpen] = useState<DesignGroup | null>(null);
  const fold = (id: DesignGroup) => ({ open: open === id, onToggle: () => setOpen((o) => (o === id ? null : id)) });

  return (
    <>
      <Fold
        title="Colours"
        value={theme.custom ? "Your colours" : palettes.find((p) => p.id === theme.paletteId)?.label}
        {...fold("colours")}
      >
        <div className="grid grid-cols-4 gap-2">
          {colours.list.map((p) => (
            <Tile
              key={p.id}
              label={p.label}
              active={theme.paletteId === p.id && !theme.custom}
              onClick={() => setTheme({ paletteId: p.id, custom: undefined })}
              className="p-0"
            >
              <span className="flex h-12" style={{ background: p.bg }}>
                <span className="mt-auto flex h-4 w-full">
                  <span className="flex-1" style={{ background: p.accent }} />
                  <span className="flex-1" style={{ background: p.deep }} />
                  <span className="flex-1" style={{ background: p.ink }} />
                </span>
              </span>
              <span className="block truncate px-1.5 py-1.5 text-center text-[0.75rem] text-fg/90">{p.label}</span>
            </Tile>
          ))}
        </div>
        {colours.more}
        <div className="grid grid-cols-4 gap-2">
          {customKeys.map(({ key, label }) => (
            <label key={key} className="grid gap-1 text-center">
              <span className="relative block h-10 overflow-hidden rounded-xl border border-fg/15">
                <input
                  type="color"
                  value={palette[key]}
                  onChange={(e) => setTheme({ custom: { ...(theme.custom ?? {}), [key]: e.target.value } })}
                  className="absolute -inset-2 h-[160%] w-[160%] cursor-pointer"
                  aria-label={`${label} colour`}
                />
              </span>
              <span className="text-[0.75rem] text-fg/85">{label}</span>
            </label>
          ))}
        </div>
        {theme.custom ? (
          <button
            type="button"
            className="justify-self-start text-[0.8rem] text-fg/85 hover:text-fg"
            onClick={() => setTheme({ custom: undefined })}
          >
            Reset to the palette colours
          </button>
        ) : null}
      </Fold>

      <Fold title="Lettering" value={fontPairs.find((f) => f.id === theme.fontPair)?.label} {...fold("lettering")}>
        <div className="grid grid-cols-3 gap-2">
          {fontPairs.map((f) => (
            <Tile
              key={f.id}
              active={theme.fontPair === f.id}
              onClick={() => setTheme({ fontPair: f.id })}
              className="px-2 py-3 text-center"
            >
              <span
                className="block text-fg"
                style={{
                  fontFamily: f.names,
                  fontWeight: f.namesWeight,
                  fontStyle: f.namesItalic ? "italic" : "normal",
                  textTransform: f.namesUpper ? "uppercase" : "none",
                  fontSize: f.id === "heirloom" ? "1.7rem" : "1.45rem",
                  lineHeight: 1.1,
                }}
              >
                Aa
              </span>
              <span className="mt-1.5 block text-[0.75rem] text-fg/90">{f.label}</span>
            </Tile>
          ))}
        </div>
      </Fold>

      <Fold title="Ornament" value={ornamentLabels[theme.ornament]} {...fold("ornament")}>
        <div className="grid grid-cols-2 gap-2">
          {ornaments.list.map((o) => (
            <Tile
              key={o}
              active={theme.ornament === o}
              onClick={() => setTheme({ ornament: o })}
              className="px-2.5 py-2.5 text-center"
            >
              <Divider kind={o} className="mx-auto h-6 w-full text-brand" />
              <span className="mt-1 block text-[0.75rem] text-fg/90">{ornamentLabels[o]}</span>
            </Tile>
          ))}
        </div>
        {ornaments.more}
      </Fold>

      <Fold
        title="Opening"
        value={ritualInfo[theme.ritual].label}
        hint="The first thing guests do. It also lets music start on phones."
        {...fold("opening")}
      >
        <div className="grid grid-cols-2 gap-2">
          {(Object.keys(ritualInfo) as RitualId[])
            .filter((r) => r !== "play" || usesScene(theme))
            .map((r) => (
              <Tile
                key={r}
                active={theme.ritual === r}
                onClick={() => {
                  if (r === theme.ritual) return;
                  const original = getTemplate(data.templateId)?.sample.ritualHint;
                  const stock =
                    !data.ritualHint ||
                    data.ritualHint === original ||
                    data.ritualHint === ritualInfo[theme.ritual].verb ||
                    data.ritualHint === sceneInfo[themeScene(theme)].verb;
                  setTheme({ ritual: r });
                  if (stock) set({ ritualHint: r === "play" ? sceneInfo[themeScene(theme)].verb : ritualInfo[r].verb });
                }}
                className="px-3 py-2.5"
              >
                <span className="block text-[0.86rem] text-fg">{ritualInfo[r].label}</span>
                <span className="mt-0.5 block text-[0.75rem] leading-snug text-fg/85">{ritualInfo[r].description}</span>
              </Tile>
            ))}
        </div>
        {theme.ritual !== "none" ? (
          <Field label="Words on the cover">
            <Input value={data.ritualHint} maxLength={60} onChange={(e) => set({ ritualHint: e.target.value })} />
          </Field>
        ) : null}
      </Fold>

      <button type="button" onClick={replay} className="min-h-11 w-full border-b border-fg/10 text-sm font-semibold text-brand">
        Preview opening
      </button>
      <Fold
        title="Sound"
        value={musicOptions.find((m) => m.id === theme.music)?.label}
        hint="Soundscapes are generated live in the browser, so there is nothing to license."
        {...fold("sound")}
      >
        <div className="grid grid-cols-3 gap-2">
          {musicOptions.map((m) => (
            <Tile key={m.id} active={theme.music === m.id} onClick={() => setTheme({ music: m.id })} className="px-2.5 py-2.5">
              <span className="block text-[0.84rem] text-fg">{m.label}</span>
              <span className="block text-[0.75rem] text-fg/85">{m.hint}</span>
            </Tile>
          ))}
        </div>
        {theme.music === "custom" ? (
          <Field label="Link to your song" hint="A direct https link to an MP3 file you have the rights to use.">
            <Input
              type="url"
              inputMode="url"
              placeholder="https://…/song.mp3"
              value={theme.musicUrl ?? ""}
              onChange={(e) => setTheme({ musicUrl: e.target.value })}
            />
          </Field>
        ) : null}
      </Fold>

      <Fold title="Floating effect" value={effectOptions.find((e) => e.id === theme.effect)?.label} {...fold("effect")}>
        <div className="grid grid-cols-3 gap-2">
          {effectOptions.map((e) => (
            <Tile
              key={e.id}
              active={theme.effect === e.id}
              onClick={() => setTheme({ effect: e.id })}
              className="px-1 py-2.5 text-center"
            >
              <span className="text-[0.78rem] text-fg">{e.label}</span>
            </Tile>
          ))}
        </div>
      </Fold>
    </>
  );
}
