"use client";

import { useEffect, useState } from "react";
import { myCardsAction } from "@/app/actions/invitations";
import type { InvitationData } from "@/lib/invitation/types";
import type { InvitationSummary } from "@/lib/server/invitations";
import { getCardTokens } from "./cards";
import { localDrafts } from "./drafts";

export function draftHref(data: InvitationData, fromList = false) {
  const params = new URLSearchParams({ template: data.templateId, occasion: data.occasion });
  if (fromList) params.set("from", "my");
  if (data.cards?.print?.base) params.set("print", data.cards.print.base);
  return `/studio/new?${params}`;
}

interface DeviceInvitations {
  cards: InvitationSummary[] | null;
  drafts: InvitationData[];
  failed: boolean;
}

export function invitationDestination({ cards, drafts, failed }: DeviceInvitations) {
  if (failed || (cards && cards.length + drafts.length > 1)) {
    return { label: "My invitations", href: "/my" };
  }
  if (cards?.[0]) {
    const card = cards[0];
    return card.status === "published"
      ? { label: "My invitation", href: `/m/${card.manageToken}` }
      : { label: "Continue editing", href: `/studio/${card.manageToken}` };
  }
  if (drafts[0]) return { label: "Continue editing", href: draftHref(drafts[0]) };
  return { label: "Create invitation", href: "/templates" };
}

export function useDeviceInvitations(excludeToken?: string) {
  const [items, setItems] = useState<DeviceInvitations>({ cards: null, drafts: [], failed: false });

  useEffect(() => {
    let request = 0;
    async function refresh() {
      const current = ++request;
      const tokens = getCardTokens().filter((token) => token !== excludeToken);
      try {
        // Only count saved invitations that still exist.
        const cards = tokens.length ? await myCardsAction(tokens) : [];
        if (current === request) setItems({ cards, drafts: localDrafts(), failed: false });
      } catch {
        if (current === request) setItems({ cards: null, drafts: localDrafts(), failed: true });
      }
    }
    function onStorage({ key }: StorageEvent) {
      if (!key || key.startsWith("invitely:cards:")) void refresh();
      if (key?.startsWith("invitely:draft:")) {
        const drafts = localDrafts();
        setItems((previous) => ({ ...previous, drafts }));
      }
    }
    function onPageShow(event: PageTransitionEvent) {
      if (event.persisted) void refresh();
    }
    void refresh();
    window.addEventListener("storage", onStorage);
    window.addEventListener("pageshow", onPageShow);
    return () => {
      request++;
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("pageshow", onPageShow);
    };
  }, [excludeToken]);
  return items;
}
