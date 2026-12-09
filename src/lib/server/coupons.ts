import "server-only";
import type { PlanId } from "@/lib/plans";

/*
 * Payments are not built yet. Publishing is free, and a coupon puts a card on a paid plan.
 * Codes live on the server only and are matched without regard to case or spaces.
 */
const coupons: Record<string, PlanId> = {
  pamudu: "signature",
};

/** The plan a coupon unlocks, or null when the code is not known. */
export function couponPlan(code: string): PlanId | null {
  return coupons[String(code ?? "").trim().toLowerCase()] ?? null;
}
