"use client";

import { ArrowDown, ArrowRight, ArrowUpRight, Check, X } from "lucide-react";
import Image from "next/image";
import { useRef, useState, type FormEvent } from "react";
import { requestDesign } from "@/app/actions/design-requests";
import { Button, Field, Input, Select, Textarea } from "@/components/ui/kit";
import { designServices, type DesignService } from "@/lib/plans";

type Design = { id: string; name: string };
type Selection = { service: DesignService; design?: string };

export function DesignServices({ designs }: { designs: Design[] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [selection, setSelection] = useState<Selection | null>(null);
  const [expanded, setExpanded] = useState(false);
  const { personalisation, custom } = designServices;

  function open(service: DesignService, design?: string) {
    setSelection({ service, design });
    dialog.current?.showModal();
  }

  return (
    <section id="design-services" className="frost-band frost-section" aria-labelledby="services-title">
      <div className="frost-in">
        <h2 id="services-title" className="frost-h2">Designed <em>for you</em></h2>
        <div className="pricing-services">
          <article>
            <div className="service-art">
              <Image src="/collection/bellavista.webp" fill sizes="(max-width: 816px) 100vw, 50vw" alt="A couple illustrated on a lakeside terrace" />
            </div>
            <h3>{personalisation.name} <em>${personalisation.usd}</em></h3>
            <p>{personalisation.tagline}</p>
            <div className="service-actions">
              <a className="frost-btn" href="#personalise" onClick={() => setExpanded(true)}>See {designs.length} designs <ArrowDown size={17} /></a>
              <button className="frost-link" onClick={() => open("personalisation", "own")} aria-haspopup="dialog">
                Use my own design <ArrowRight size={16} />
              </button>
            </div>
          </article>
          <article>
            <div className="service-art">
              <Image src="/collection/spring.webp" fill sizes="(max-width: 816px) 100vw, 50vw" alt="Custom stationery with a botanical wax seal" />
            </div>
            <h3>{custom.name} <em>${custom.usd}</em></h3>
            <p>{custom.tagline}</p>
            <details>
              <summary className="cursor-pointer font-semibold text-brand">What’s included</summary>
              <ul>{custom.features.map((feature) => <li key={feature}><Check size={16} aria-hidden="true" />{feature}</li>)}</ul>
            </details>
            <div className="service-actions">
              <button className="frost-btn" onClick={() => open("custom")} aria-haspopup="dialog">{custom.cta} <ArrowRight size={17} /></button>
            </div>
          </article>
        </div>

        <div id="personalise">
          <h3>Designs we can <em>personalise</em></h3>
          <p>Choose an invitation to start your request. You can also <button className="font-semibold underline underline-offset-4" onClick={() => open("personalisation", "own")} aria-haspopup="dialog">bring your own design</button>.</p>
          <div className="service-gallery" id="design-options">
            {(expanded ? designs : designs.slice(0, 6)).map(({ id, name }) => (
              <button key={id} onClick={() => open("personalisation", id)} aria-haspopup="dialog" aria-label={`Personalise ${name}`}>
                <span data-art={id}>
                  <Image src={`/collection/${id}.webp`} alt="" fill sizes="(max-width: 560px) 44vw, (max-width: 960px) 30vw, 15vw" />
                </span>
                <span>{name} <ArrowUpRight size={17} aria-hidden="true" /></span>
              </button>
            ))}
          </div>
          {designs.length > 6 && (
            <button className="frost-quiet" aria-expanded={expanded} aria-controls="design-options" onClick={() => setExpanded(!expanded)}>
              {expanded ? "Show fewer designs" : `Show all ${designs.length} designs`}
            </button>
          )}
        </div>
      </div>
      <dialog ref={dialog} className="design-request" aria-labelledby="request-title" onClose={() => setSelection(null)}>
        <button className="absolute right-3 top-3 grid size-11 place-items-center rounded-full hover:bg-brand/10" aria-label="Close request" onClick={() => dialog.current?.close()}><X size={20} /></button>
        {selection && <RequestForm selection={selection} designs={designs} close={() => dialog.current?.close()} />}
      </dialog>
    </section>
  );
}

function RequestForm({ selection, designs, close }: { selection: Selection; designs: Design[]; close: () => void }) {
  const [design, setDesign] = useState(selection.design);
  const [pending, setPending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const service = designServices[selection.service];
  const personalising = selection.service === "personalisation";

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError("");
    try {
      const result = await requestDesign(new FormData(event.currentTarget));
      if (result.error) setError(result.error);
      else setSent(true);
    } catch {
      setError("We couldn’t confirm your request. Check your connection and try again.");
    } finally {
      setPending(false);
    }
  }

  if (sent) return (
    <div role="status" className="grid gap-5">
      <h2 id="request-title" className="display text-4xl">Request received</h2>
      <p>Our team will email you about your design and any photos we need. You haven’t been charged.</p>
      <Button onClick={close}>Done</Button>
    </div>
  );

  return (
    <form onSubmit={submit} className="grid gap-4">
      <div>
        <h2 id="request-title" className="display pr-8 text-3xl">{service.name}</h2>
        <p className="mt-2 text-sm text-fg-2">${service.usd} USD per design. No payment today.</p>
      </div>
      <input type="hidden" name="service" value={selection.service} />
      {personalising && (
        <div>
          <Field label="Starting design">
            <Select name="design" value={design} onChange={(e) => setDesign(e.target.value)}>
              <option value="own">My own design</option>
              {designs.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
            </Select>
          </Field>
          {design !== "own" && <a href={`/templates/${design}`} target="_blank" rel="noopener" className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-brand">Preview invitation <ArrowUpRight size={15} /></a>}
        </div>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Your name"><Input name="name" autoComplete="name" required maxLength={80} /></Field>
        <Field label="Email"><Input type="email" name="email" autoComplete="email" required maxLength={254} /></Field>
      </div>
      <Field label={personalising ? "What would you like us to personalise?" : "Tell us about your design"}>
        <Textarea name="ideas" rows={4} required maxLength={2000} placeholder={personalising ? "We’d love our wedding outfits and the garden where we met…" : "Tell us about the occasion, colours, style and details you have in mind…"} />
      </Field>
      <Field label="Photo or design link (optional)" hint="Share a link to images you have permission to use, or send them when we reply.">
        <Input type="url" name="reference" placeholder="https://" pattern="https://.+" maxLength={2048} />
      </Field>
      {error && <p role="alert" className="text-sm text-red-800">{error}</p>}
      <Button type="submit" disabled={pending}>{pending ? "Sending…" : "Send design request"} <ArrowRight size={16} /></Button>
    </form>
  );
}
