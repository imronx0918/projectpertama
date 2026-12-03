// Label & warna status pesanan untuk panel admin.
export const STATUS_LABEL: Record<string, string> = { PENDING: "Menunggu bayar", PAID: "Lunas", EXPIRED: "Kedaluwarsa", FAILED: "Gagal" };
export const STATUS_CLS: Record<string, string> = { PENDING: "bg-orange-50 text-orange-700", PAID: "bg-emerald-50 text-emerald-700", EXPIRED: "bg-slate-100 text-slate-600", FAILED: "bg-red-50 text-red-700" };
export const WORK_LABEL: Record<string, string> = { WAITING_BRIEF: "Menunggu brief", IN_PROGRESS: "Sedang dikerjakan", DONE: "Selesai" };
