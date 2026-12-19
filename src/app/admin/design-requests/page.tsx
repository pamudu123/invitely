import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { setContacted } from "@/app/actions/design-requests";
import { Badge, Button } from "@/components/ui/kit";
import { getTemplate } from "@/lib/invitation/templates";
import { designServices, type DesignService } from "@/lib/plans";
import { requireAdmin } from "@/lib/server/admin";
import { db } from "@/lib/server/db";

async function Requests() {
  await connection();
  await requireAdmin();
  const client = await db();
  const { rows } = await client.execute("SELECT * FROM design_requests ORDER BY contacted, created_at DESC");
  return (
    <>
      <Link href="/admin" className="label text-brand">← Review queue</Link>
      <h1 className="display my-6 text-5xl">Design requests</h1>
      {!rows.length && <p>No design requests yet.</p>}
      {rows.map((row) => {
        const service = row.service as DesignService;
        const design = row.template_id ? getTemplate(String(row.template_id)) : null;
        const contacted = Boolean(row.contacted);
        return (
          <article key={String(row.id)} className="mb-4 grid gap-3 rounded-2xl border border-fg/10 bg-page-2 p-6 [overflow-wrap:anywhere]">
            <div className="flex flex-wrap items-center gap-3">
              <Badge tone={contacted ? "neutral" : "flame"}>{contacted ? "Contacted" : "New"}</Badge>
              <span>{designServices[service].name} · ${String(row.price_usd)} USD</span>
              <span className="text-sm text-fg-2">{new Date(String(row.created_at)).toLocaleDateString("en-GB")}</span>
            </div>
            <h2 className="font-serif text-2xl">{String(row.name)}</h2>
            <a className="w-fit underline" href={`mailto:${row.email}`}>{String(row.email)}</a>
            {service === "personalisation" && (design
              ? <Link className="w-fit underline" href={`/templates/${design.id}`}>{design.name}</Link>
              : <p>Customer’s own design</p>)}
            <p className="whitespace-pre-wrap">{String(row.ideas)}</p>
            {row.reference_url ? (
              <a className="w-fit text-brand underline" href={String(row.reference_url)} target="_blank" rel="noopener noreferrer">
                Reference · {new URL(String(row.reference_url)).hostname} ↗
              </a>
            ) : null}
            <form action={setContacted.bind(null, String(row.id), !contacted)}>
              <Button variant="secondary" size="sm">{contacted ? "Mark as new" : "Mark as contacted"}</Button>
            </form>
          </article>
        );
      })}
    </>
  );
}

export default function DesignRequestsPage() {
  return <Suspense fallback={<p>Loading requests…</p>}><Requests /></Suspense>;
}
