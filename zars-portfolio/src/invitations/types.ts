import type { InvitationContent } from "./content";
import type { WishDTO } from "./wishes";

export type TemplateProps = {
  content: InvitationContent;
  mode: "draft" | "full";
  guest?: string;
  /** Pratinjau di editor: tanpa kunci sampul & animasi, elemen fixed tetap di dalam panel. */
  preview?: boolean;
  /** Buku tamu publik (null = demo/pratinjau: formulir tampil tanpa daftar dari DB). */
  wishes?: { slug: string; list: WishDTO[] };
};
