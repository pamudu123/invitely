/*
 * Visitors can like any design without signing in. Web and printed designs share some
 * names, so printed ones carry a prefix.
 */
export const printLikeId = (designId: string) => `print-${designId}`;

export interface LikesSnapshot {
  totals: Record<string, number>;
  mine: string[];
}
