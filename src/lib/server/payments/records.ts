import "server-only";
import { db } from "../db";
import { randomId } from "../ids";
import type { PaymentEvent } from "./types";

export type PaymentStatus = "pending" | "paid" | "failed" | "cancelled";

export interface PaymentRecord {
  id: string;
  invitationId: string;
  plan: string;
  /** In the currency's smallest unit. */
  amount: number;
  currency: string;
  provider: string;
  providerRef: string;
  status: PaymentStatus;
  failure: string;
  createdAt: number;
  updatedAt: number;
  paidAt: number | null;
}

type Row = Record<string, unknown>;

function toRecord(row: Row): PaymentRecord {
  return {
    id: String(row.id),
    invitationId: String(row.invitation_id),
    plan: String(row.plan),
    amount: Number(row.amount),
    currency: String(row.currency),
    provider: String(row.provider),
    providerRef: String(row.provider_ref ?? ""),
    status: String(row.status) as PaymentStatus,
    failure: String(row.failure ?? ""),
    createdAt: Number(row.created_at),
    updatedAt: Number(row.updated_at),
    paidAt: row.paid_at == null ? null : Number(row.paid_at),
  };
}

export async function createPayment(input: {
  invitationId: string;
  plan: string;
  amount: number;
  currency: string;
  provider: string;
}): Promise<PaymentRecord> {
  const c = await db();
  const id = `pay_${randomId(20)}`;
  const now = Date.now();
  await c.execute({
    sql: `INSERT INTO payments (id, invitation_id, plan, amount, currency, provider, status, created_at, updated_at)
          VALUES (?, ?, ?, ?, ?, ?, 'pending', ?, ?)`,
    args: [id, input.invitationId, input.plan, input.amount, input.currency, input.provider, now, now],
  });
  return (await getPayment(id))!;
}

export async function getPayment(id: string): Promise<PaymentRecord | null> {
  if (!/^pay_[a-z0-9]{20}$/.test(String(id ?? ""))) return null;
  const c = await db();
  const res = await c.execute({ sql: "SELECT * FROM payments WHERE id = ?", args: [id] });
  return res.rows[0] ? toRecord(res.rows[0] as Row) : null;
}

export async function listPayments(invitationId: string): Promise<PaymentRecord[]> {
  const c = await db();
  const res = await c.execute({ sql: "SELECT * FROM payments WHERE invitation_id = ? ORDER BY created_at DESC", args: [invitationId] });
  return res.rows.map((r) => toRecord(r as Row));
}

export async function setProviderRef(id: string, providerRef: string): Promise<void> {
  const c = await db();
  await c.execute({ sql: "UPDATE payments SET provider_ref = ?, updated_at = ? WHERE id = ?", args: [providerRef, Date.now(), id] });
}

/** Mark a checkout that never reached the gateway, so it does not wait forever. */
export async function failPayment(id: string, reason: string): Promise<void> {
  const c = await db();
  await c.execute({
    sql: "UPDATE payments SET status = 'failed', failure = ?, updated_at = ? WHERE id = ? AND status = 'pending'",
    args: [reason.slice(0, 200), Date.now(), id],
  });
}

export type ApplyResult = "applied" | "duplicate" | "unknown" | "mismatch";

/**
 * Record what a verified webhook says. Gateways retry deliveries, so this is safe to run
 * more than once for the same event. A paid payment upgrades the card to the plan bought and
 * publishes it, in one transaction. A later failure or cancel never undoes a payment.
 */
export async function applyPaymentEvent(provider: string, event: PaymentEvent): Promise<ApplyResult> {
  const payment = await getPayment(event.paymentId);
  if (!payment || payment.provider !== provider) return "unknown";
  if (event.amount !== payment.amount || event.currency.toUpperCase() !== payment.currency.toUpperCase()) {
    console.error(`Payment ${payment.id}: the gateway reported ${event.amount} ${event.currency}, expected ${payment.amount} ${payment.currency}`);
    return "mismatch";
  }
  if (payment.providerRef && event.providerRef && payment.providerRef !== event.providerRef) return "mismatch";

  const c = await db();
  const now = Date.now();
  if (event.status === "paid") {
    if (payment.status === "paid") return "duplicate";
    await c.batch([
      // Runs first, while the payment still reads as unpaid, so a repeated delivery changes nothing.
      {
        sql: `UPDATE invitations SET plan = ?, status = 'published', published_at = COALESCE(published_at, ?), updated_at = ?
              WHERE id = ? AND EXISTS (SELECT 1 FROM payments WHERE id = ? AND status <> 'paid')`,
        args: [payment.plan, now, now, payment.invitationId, payment.id],
      },
      {
        sql: `UPDATE payments SET status = 'paid', failure = '', paid_at = ?, updated_at = ?,
                provider_ref = CASE WHEN provider_ref = '' THEN ? ELSE provider_ref END
              WHERE id = ? AND status <> 'paid'`,
        args: [now, now, event.providerRef ?? "", payment.id],
      },
    ]);
    return "applied";
  }

  const res = await c.execute({
    sql: "UPDATE payments SET status = ?, failure = ?, updated_at = ? WHERE id = ? AND status = 'pending'",
    args: [event.status, (event.reason ?? "").slice(0, 200), now, payment.id],
  });
  return res.rowsAffected > 0 ? "applied" : "duplicate";
}
