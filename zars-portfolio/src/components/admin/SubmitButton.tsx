import { Loader2, Save } from "lucide-react";

export function SubmitButton({
  pending,
  children = "Simpan",
  className = "admin-btn-primary",
}: {
  pending: boolean;
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <button type="submit" disabled={pending} className={className}>
      {pending ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
      {pending ? "Menyimpan…" : children}
    </button>
  );
}
