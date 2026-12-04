export type InvitationState = "DRAFT" | "ACTIVE" | "EXPIRED" | "DISABLED";

const DAY_MS = 24 * 3600 * 1000;

/** Masa aktif = paidAt + masa aktif paket (bawaan 365 hari), kecuali admin memperpanjang (override). */
export function activeUntil(paidAt: Date | null, override: Date | null, days = 365): Date | null {
  if (!paidAt) return null;
  return override ?? new Date(paidAt.getTime() + days * DAY_MS);
}

/** Status diturunkan dari pembayaran agar kedua jalur lunas (Midtrans & manual) tak perlu kait tambahan. */
export function invitationState(inv: { disabled: boolean; activeUntilOverride: Date | null }, paidAt: Date | null, now: Date, days = 365): InvitationState {
  if (inv.disabled) return "DISABLED";
  const until = activeUntil(paidAt, inv.activeUntilOverride, days);
  if (!until) return "DRAFT";
  return now < until ? "ACTIVE" : "EXPIRED";
}
