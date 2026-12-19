"use client";

import { ArrowLeft, Eye, Undo2, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { saveInvitationAction, type OwnerInput } from "@/app/actions/invitations";
import { replacePhotos, uploadPhotos } from "@/lib/client/uploads";
import { Button, Field, Input } from "@/components/ui/kit";
import { readPreviewNames } from "@/lib/client/previewNames";
import { rememberCard } from "@/lib/client/cards";
import { clearDraft, localDraft, storeDraft } from "@/lib/client/drafts";
import { emptyCardDesign } from "@/lib/invitation/cardDesign";
import { allSections, getOccasion } from "@/lib/invitation/occasions";
import { limitError, type Editor } from "@/lib/invitation/studio";
import { applyTemplateDesign, createFromTemplate, displayNames, getTemplate } from "@/lib/invitation/templates";
import { todayPlus } from "@/lib/invitation/time";
import type { InvitationData, OccasionId, WishItem } from "@/lib/invitation/types";
import { Workspace } from "./Workspace";
import "./studio.css";

type SaveState = "idle" | "dirty" | "saving" | "saved" | "local" | "error";

export interface StudioProps {
  /** Saved card being edited, or undefined for a new draft. `id` is the card's manage token. */
  saved?: { id: string; updatedAt: number; status: "draft" | "published"; data: InvitationData };
  templateId?: string;
  occasion?: OccasionId;
  /** Start in this colour, for example from a design card on the home page */
  paletteId?: string;
  print?: { id: string; name: string };
  backTo?: string;
  /** Whether the card is on a plan with the Signature features. New drafts are not. */
  signature?: boolean;
  wishes?: WishItem[];
}

export function Studio({ saved, templateId, occasion, paletteId, print, backTo, signature = false, wishes = [] }: StudioProps) {
  const router = useRouter();
  const [id, setId] = useState<string | null>(saved?.id ?? null);
  const [data, setData] = useState<InvitationData>(() => saved?.data ?? createFromTemplate(templateId ?? "pahana", occasion));
  const [ready, setReady] = useState(false);
  const [active, setActive] = useState<Editor>("cover");
  const [selection, setSelection] = useState(0);
  const [guest, setGuest] = useState(false);
  const [replay, setReplay] = useState(false);
  const [undo, setUndo] = useState<InvitationData | null>(null);
  const [processing, setProcessing] = useState(0);
  const [resumed, setResumed] = useState(false);
  const [conflict, setConflict] = useState(false);
  const [recovery, setRecovery] = useState<InvitationData | null>(null);
  const [saveState, setSaveState] = useState<SaveState>(saved ? "saved" : "idle");
  const version = useRef(saved?.updatedAt);
  const sessionKey = saved ? `invitely:pending:${saved.id}` : null;
  const [asking, setAsking] = useState(false);
  const saveDialog = useRef<HTMLDialogElement>(null);
  const [owner, setOwner] = useState<OwnerInput>({ name: "", contact: "", pin: "" });
  const [ownerError, setOwnerError] = useState("");
  const dataRef = useRef(data);
  const idRef = useRef(id);
  const dirty = useRef(false);
  const saving = useRef(false);

  const studio = useRef<HTMLDivElement>(null);
  // Mobile keyboards can shrink the visual viewport without changing the layout viewport.
  useEffect(() => {
    const viewport = window.visualViewport;
    const root = studio.current;
    if (!viewport || !root) return;
    function resize() {
      if (!viewport || !root) return;
      const keyboard = viewport.scale === 1 && window.innerWidth < 1024 && window.innerHeight - viewport.height > 120;
      root.style.height = keyboard ? `${viewport.height}px` : "";
      root.style.top = keyboard ? `${viewport.offsetTop}px` : "";
      root.classList.toggle("typing", keyboard);
      if (keyboard && root.contains(document.activeElement)) document.activeElement?.scrollIntoView({ block: "nearest" });
    }
    viewport.addEventListener("resize", resize);
    viewport.addEventListener("scroll", resize);
    return () => {
      viewport.removeEventListener("resize", resize);
      viewport.removeEventListener("scroll", resize);
    };
  }, []);

  const issue = limitError(data);
  const open = (section: Editor) => {
    setActive(section);
    setGuest(false);
    setSelection((v) => v + 1);
  };

  // Write pending edits only in this tab. A new server revision requires an explicit choice.
  const backup = useCallback(() => {
    if (!sessionKey || !dirty.current) return;
    try {
      sessionStorage.setItem(sessionKey, JSON.stringify({ version: version.current, data: dataRef.current }));
      return true;
    } catch {
      return false;
    }
  }, [sessionKey]);

  const clearBackup = useCallback(() => {
    if (sessionKey) {
      try {
        sessionStorage.removeItem(sessionKey);
      } catch {
        /* Storage may be disabled. */
      }
    }
  }, [sessionKey]);

  useEffect(() => {
    const section = [...allSections, "cover", "footer", "date", "thanks", "style"].find((part) => location.hash === "#" + part);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (section) setActive(section as Editor);
    if (saved && sessionKey) {
      try {
        const pending = JSON.parse(sessionStorage.getItem(sessionKey) ?? "null");
        if (pending?.data?.templateId === saved.data.templateId) {
          if (pending.version === saved.updatedAt) {
            dirty.current = true;
            dataRef.current = pending.data;
            setData(pending.data);
            setSaveState("dirty");
            setResumed(true);
          } else setRecovery(pending.data);
        }
      } catch {
        clearBackup();
      }
      setReady(true);
      return;
    }
    const tpl = templateId ? getTemplate(templateId) : undefined;
    const draft = localDraft(occasion ?? tpl?.occasion ?? "wedding");
    let next: InvitationData;
    if (draft) {
      next = tpl && draft.templateId !== tpl.id ? applyTemplateDesign(draft, tpl.id) : draft;
    } else {
      // Never carry sample contact numbers or hashtags into a new invitation.
      next = { ...createFromTemplate(tpl?.id ?? "pahana", occasion, todayPlus(0)), hashtag: "", contacts: [] };
      if (backTo?.startsWith("/templates") && getOccasion(next.occasion).hosts === "couple") {
        const names = readPreviewNames();
        if (names) next = { ...next, ...names };
      }
    }
    if (paletteId) next = { ...next, theme: { ...next.theme, paletteId, custom: undefined } };
    if (print) {
      next = { ...next, cards: { ...next.cards, print: { ...emptyCardDesign(), ...next.cards?.print, base: print.id } } };
    }
    // The site is English only, so an older draft drops its other languages.
    next = { ...next, language: "en", languages: ["en"], translations: {} };
    // The draft lives in localStorage, so it can only be read after hydration.
    dataRef.current = next;
    setData(next);
    setResumed(Boolean(draft));
    setSaveState(draft ? "local" : "idle");
    setReady(true);
  }, [saved, templateId, occasion, paletteId, print, sessionKey, clearBackup, backTo]);

  const persist = useCallback(
    async (newOwner?: OwnerInput): Promise<"ok" | "busy" | "error"> => {
      if (saving.current) return "busy";
      if (limitError(dataRef.current)) return "error";
      saving.current = true;
      setSaveState("saving");
      const snapshot = dataRef.current;
      let stored = new Map<string, string>();
      try {
        stored = await uploadPhotos(snapshot);
        const res = await saveInvitationAction(idRef.current, replacePhotos(snapshot, stored), newOwner, version.current);
        if (res.ok) {
          dirty.current = dataRef.current !== snapshot;
          version.current = res.updatedAt;
          if (dirty.current) backup();
          else clearBackup();
          setId(res.id);
          idRef.current = res.id;
          setSaveState(dirty.current ? "dirty" : "saved");
          return "ok";
        }
        setSaveState("error");
        if (res.error === "conflict") setConflict(true);
        return res.error === "busy" ? "busy" : "error";
      } catch {
        setSaveState("error");
        return "error";
      } finally {
        // Keep uploaded photos even when the save failed, without touching anything typed since.
        if (stored.size) {
          dataRef.current = replacePhotos(dataRef.current, stored);
          setData(dataRef.current);
        }
        saving.current = false;
      }
    },
    [backup, clearBackup],
  );

  const saveLocal = useCallback(() => {
    const saved = storeDraft(dataRef.current);
    dirty.current = !saved;
    setSaveState(saved ? "local" : "error");
  }, []);

  useEffect(() => {
    const flush = () => {
      if (!dirty.current) return;
      if (idRef.current) backup();
      else storeDraft(dataRef.current);
    };
    const warn = (event: BeforeUnloadEvent) => {
      if (dirty.current && !(idRef.current ? backup() : storeDraft(dataRef.current))) {
        event.preventDefault();
        event.returnValue = true;
      }
    };
    window.addEventListener("beforeunload", warn);
    window.addEventListener("pagehide", flush);
    document.addEventListener("visibilitychange", flush);
    return () => {
      window.removeEventListener("beforeunload", warn);
      window.removeEventListener("pagehide", flush);
      document.removeEventListener("visibilitychange", flush);
      flush();
    };
  }, [backup]);

  useEffect(() => {
    const dialog = saveDialog.current;
    if (asking) dialog?.showModal();
    return () => dialog?.close();
  }, [asking]);

  // A saved invitation uses its private link. New drafts stay on this device.
  useEffect(() => {
    if (
      !ready ||
      conflict ||
      processing ||
      (idRef.current && limitError(data)) ||
      !dirty.current ||
      saveState !== "dirty" ||
      saving.current
    )
      return;
    const t = window.setTimeout(() => {
      if (idRef.current) void persist();
      else saveLocal();
    }, 750);
    return () => window.clearTimeout(t);
  }, [data, ready, conflict, processing, saveState, persist, saveLocal]);

  const change = (updater: (d: InvitationData) => InvitationData) => {
    const old = dataRef.current;
    const next = updater(old);
    setResumed(false);
    if (
      old.sections !== next.sections ||
      old.occasion !== next.occasion ||
      old.events.length > next.events.length ||
      old.nekath.length > next.nekath.length ||
      old.story.length > next.story.length ||
      (old.story !== next.story && old.story.some((chapter) => chapter.photo && !next.story.find((s) => s.id === chapter.id)?.photo)) ||
      old.gallery.length > next.gallery.length ||
      old.contacts.length > next.contacts.length ||
      (old.heroPhoto && !next.heroPhoto)
    )
      setUndo(old);
    else setUndo(null);
    dirty.current = true;
    dataRef.current = next;
    if (!saving.current) setSaveState("dirty");
    setData(next);
  };

  const preview = (withOpening = false) => {
    setReplay(withOpening);
    setGuest(true);
  };

  const finish = async () => {
    if (processing || conflict || recovery) return;
    if (issue) {
      open(issue.id);
      return;
    }
    if (idRef.current) {
      if (dirty.current && ((await persist()) !== "ok" || dirty.current)) return;
      router.push(`/m/${idRef.current}`);
      return;
    }
    // First save: there is no account, so ask how the host wants to get back in.
    saveLocal();
    setOwnerError("");
    setAsking(true);
  };

  const createCard = async (e: React.FormEvent) => {
    e.preventDefault();
    const pin = owner.pin.replace(/\D/g, "");
    if (owner.pin && (pin.length < 4 || pin.length > 8)) {
      setOwnerError("Use 4 to 8 digits for the PIN, or leave it empty.");
      return;
    }
    setOwnerError("");
    const res = await persist({ ...owner, pin });
    if (res === "ok" && idRef.current) {
      rememberCard(idRef.current);
      clearDraft(dataRef.current.occasion);
      router.replace(`/m/${idRef.current}?new=1`);
    } else {
      setOwnerError(
        res === "busy"
          ? "Too many cards were created from this network. Please try again in an hour."
          : "Could not save. Please check your connection and try again.",
      );
    }
  };

  const status =
    saveState === "saving"
      ? "Saving…"
      : saveState === "saved"
        ? saved?.status === "published"
          ? "Saved to live invitation"
          : "Private draft saved"
        : saveState === "local"
          ? "Draft on this device"
          : saveState === "error"
            ? "Could not save. Try again."
            : saveState === "dirty"
              ? "Unsaved changes"
              : "Design studio";

  const blocked = Boolean(processing || recovery || conflict || issue || saveState === "saving" || !ready);

  return (
    <div ref={studio} className="studio fixed inset-0 flex flex-col bg-page text-fg">
      <header className="flex min-h-14 shrink-0 items-center gap-1.5 border-b border-fg/10 bg-page-2 px-2 sm:gap-3 sm:px-5 lg:h-16">
        {guest ? (
          <>
            <Button variant="ghost" size="sm" onClick={() => open(active)}>
              <ArrowLeft size={16} /> Back to editing
            </Button>
            <p className="ml-auto truncate font-serif text-lg sm:text-xl">Guest preview</p>
          </>
        ) : (
          <>
            <Link
              href={id ? `/m/${id}` : (backTo ?? (print ? "/print-cards" : `/templates?occasion=${data.occasion}`))}
              onClick={(event) => {
                if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                if (processing || (id && dirty.current)) {
                  event.preventDefault();
                  void finish();
                } else if (!id && dirty.current && !storeDraft(dataRef.current)) {
                  event.preventDefault();
                  setSaveState("error");
                  setAsking(true);
                }
              }}
              aria-label="Back"
              className="grid size-9 shrink-0 place-items-center rounded-full hover:bg-fg/8"
            >
              <ArrowLeft size={18} />
            </Link>
            <div className="min-w-0 flex-1">
              <p className="truncate font-serif text-lg leading-tight">{displayNames(data) || "Your invitation"}</p>
              <p className="truncate text-xs text-fg-2" aria-live="polite">
                {processing ? "Adding photos…" : status}
              </p>
            </div>
            <Button
              size="sm"
              aria-label="Guest preview"
              variant="secondary"
              className="max-sm:w-10 max-sm:px-0"
              onClick={() => preview()}
            >
              <Eye size={16} />
              <span className="hidden sm:inline">Guest preview</span>
            </Button>
            <Button size="sm" onClick={() => void finish()} disabled={blocked} className="max-sm:px-3">
              {id ? (
                "Done"
              ) : (
                <>
                  <span className="sm:hidden">Save</span>
                  <span className="hidden sm:inline">Save & continue</span>
                </>
              )}
            </Button>
          </>
        )}
      </header>
      {!guest && saved?.status === "published" && (
        <p className="bg-brand px-3 py-1.5 text-center text-xs text-on-brand">
          Live invitation · Changes are visible to guests as you edit.
        </p>
      )}
      {!guest && print && (
        <p className="px-3 py-1.5 text-center text-xs">
          Edit your digital invitation first. Customise the {print.name} print card after saving.
        </p>
      )}
      {recovery ? (
        <div role="alert" className="studio-notice">
          A newer version was saved. Replace it with your unsaved edits from this tab?
          <button
            onClick={() => {
              change(() => recovery);
              setRecovery(null);
            }}
          >
            Restore my edits
          </button>
          <button
            onClick={() => {
              clearBackup();
              setRecovery(null);
            }}
          >
            Keep newer version
          </button>
        </div>
      ) : conflict ? (
        <div role="alert" className="studio-notice">
          This invitation changed in another tab.
          <button onClick={() => location.reload()}>Reload to review your edits</button>
        </div>
      ) : issue ? (
        <div role="alert" className="studio-notice">
          {issue.message}
          <button onClick={() => open(issue.id)}>Fix now</button>
        </div>
      ) : saveState === "error" && !asking ? (
        <div role="alert" className="studio-notice">
          {id ? "Changes haven’t been saved." : "Device storage is full or unavailable."}
          <button onClick={() => (id ? void persist() : void finish())}>{id ? "Retry save" : "Save online"}</button>
        </div>
      ) : !guest && undo ? (
        <div role="status" className="studio-notice">
          <button
            onClick={() => {
              change(() => undo);
              setUndo(null);
            }}
          >
            <Undo2 size={15} /> Undo last change
          </button>
          <button aria-label="Dismiss undo" onClick={() => setUndo(null)}>
            <X size={14} />
          </button>
        </div>
      ) : (
        !guest &&
        resumed && (
          <div className="studio-notice">
            {saved ? "Recovered pending edits from this tab." : "Continuing your draft on this device."}
            <button aria-label="Dismiss draft notice" onClick={() => setResumed(false)}>
              <X size={16} />
            </button>
          </div>
        )
      )}
      {ready && !recovery && (
        <Workspace
          data={data}
          active={active}
          open={open}
          selection={selection}
          guest={guest}
          signature={signature}
          saved={Boolean(id)}
          wishes={wishes}
          preview={() => preview()}
          replayOpening={replay}
          replay={() => preview(true)}
          manage={id && saveState === "saved" ? `/m/${id}` : undefined}
          update={change}
          processing={(busy) => setProcessing((n) => n + (busy ? 1 : -1))}
          set={(patch) => change((d) => ({ ...d, ...patch }))}
          setTheme={(patch) => change((d) => ({ ...d, theme: { ...d.theme, ...patch } }))}
        />
      )}
      {/* First save: no account, just a way back in */}
      {asking ? (
        <dialog
          ref={saveDialog}
          aria-labelledby="owner-title"
          onCancel={(event) => {
            if (saving.current) event.preventDefault();
            else setAsking(false);
          }}
          className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none bg-transparent p-0 text-fg backdrop:bg-fg/60 backdrop:backdrop-blur-sm open:flex open:items-end open:justify-center sm:p-6 sm:open:items-center"
        >
          <form
            onSubmit={createCard}
            className="max-h-[95dvh] w-full max-w-md overflow-y-auto rounded-t-3xl border border-fg/15 bg-page-2 p-6 sm:rounded-3xl sm:p-8"
          >
            <p className="label text-brand">No account needed</p>
            <h2 id="owner-title" className="display mt-3 text-4xl">
              Save your invitation
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-fg/85">
              Your invitation stays private until you publish it. Keep your edit link safe. Anyone with it can make changes.
            </p>
            {saveState === "error" && !ownerError && (
              <p role="alert" className="mt-3 text-sm text-red-700">
                This device couldn’t store your draft. Save your invitation before leaving.
              </p>
            )}
            <div className="mt-6 grid gap-4">
              <Field label="Your name (optional)">
                <Input
                  value={owner.name}
                  maxLength={80}
                  autoComplete="name"
                  onChange={(e) => setOwner({ ...owner, name: e.target.value })}
                />
              </Field>
              <Field label="WhatsApp number or email (optional)" hint="Only used to help you if you lose your link.">
                <Input value={owner.contact} maxLength={120} onChange={(e) => setOwner({ ...owner, contact: e.target.value })} />
              </Field>
              <Field label="Edit PIN (optional)" hint="Use 4 to 8 digits to access your invitation on another device.">
                <Input
                  type="password"
                  value={owner.pin}
                  inputMode="numeric"
                  maxLength={8}
                  autoComplete="new-password"
                  onChange={(e) => setOwner({ ...owner, pin: e.target.value.replace(/\D/g, "") })}
                />
              </Field>
            </div>
            {ownerError ? (
              <p role="alert" className="mt-4 text-sm text-red-700">
                {ownerError}
              </p>
            ) : null}
            <div className="mt-6 flex gap-2 max-[370px]:flex-col-reverse max-[370px]:[&>button]:flex-none">
              <Button
                type="button"
                variant="secondary"
                disabled={saveState === "saving"}
                onClick={() => setAsking(false)}
                className="flex-1"
              >
                Keep editing
              </Button>
              <Button type="submit" disabled={saveState === "saving"} className="flex-1">
                {saveState === "saving" ? "Saving…" : "Save draft"}
              </Button>
            </div>
          </form>
        </dialog>
      ) : null}
    </div>
  );
}
