"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

const EVERY_MS = 2000;
const GIVE_UP_MS = 90_000;

/** Reloads the page's data until the gateway's webhook has settled the payment, or a while has passed. */
export function PaymentWaiter() {
  const router = useRouter();
  const [gaveUp, setGaveUp] = useState(false);

  useEffect(() => {
    const started = Date.now();
    const timer = setInterval(() => {
      if (Date.now() - started > GIVE_UP_MS) {
        clearInterval(timer);
        setGaveUp(true);
        return;
      }
      router.refresh();
    }, EVERY_MS);
    return () => clearInterval(timer);
  }, [router]);

  return gaveUp ? (
    <p className="mt-4 text-sm leading-relaxed text-fg/85">
      This is taking longer than usual. You can leave this page. Your invitation goes live by itself as soon as the payment is confirmed.
    </p>
  ) : (
    <p className="mt-4 flex items-center gap-2 text-sm text-fg/85" aria-live="polite">
      <span aria-hidden className="size-2 animate-pulse rounded-full bg-brand" />
      Checking with the payment gateway…
    </p>
  );
}
