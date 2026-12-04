export type InvitationState = "DRAFT" | "ACTIVE" | "EXPIRED" | "DISABLED";

const YEAR_MS = 365 * 24 * 3600 * 1000;

/** Masa aktif = paidAt + 1 tahun, kecuali admin memperpanjang (override). */
export function activeUntil(paidAt: Date | null, override: Date | null): Date | null {
  if (!paidAt) return null;
  return override ?? new Date(paidAt.getTime() + YEAR_MS);
}

/** Status diturunkan dari pembayaran agar kedua jalur lunas (Midtrans & manual) tak perlu kait tambahan. */
export function invitationState(inv: { disabled: boolean; activeUntilOverride: Date | null }, paidAt: Date | null, now: Date): InvitationState {
  if (inv.disabled) return "DISABLED";
  const until = activeUntil(paidAt, inv.activeUntilOverride);
  if (!until) return "DRAFT";
  return now < until ? "ACTIVE" : "EXPIRED";
}
