import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { Studio } from "@/components/studio/Studio";
import { hasSignature } from "@/lib/plans";
import { getInvitationByToken, listWishes } from "@/lib/server/invitations";

export const metadata: Metadata = {
  title: "Design studio",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

async function SavedStudio({ params }: { params: PageProps<"/studio/[token]">["params"] }) {
  // Saved cards are read at request time, never while prerendering.
  await connection();
  const { token } = await params;
  const inv = await getInvitationByToken(token);
  if (!inv) notFound();
  const signature = hasSignature(inv.plan);
  return <Studio saved={{ id: inv.manageToken, updatedAt: inv.updatedAt, status: inv.status, data: inv.data }}
    signature={signature} wishes={signature ? await listWishes(inv.id) : []} />;
}

export default function Page({ params }: PageProps<"/studio/[token]">) {
  return (
    <Suspense fallback={<div className="fixed inset-0 bg-page" />}>
      <SavedStudio params={params} />
    </Suspense>
  );
}
