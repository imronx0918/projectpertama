import type { ReactNode } from "react";
import type { InvitationContent } from "./content";

export type TemplateProps = {
  content: InvitationContent;
  mode: "draft" | "full";
  guest?: string;
  /** Pratinjau di editor: tanpa kunci sampul & animasi, elemen fixed tetap di dalam panel. */
  preview?: boolean;
  slots?: { wishes?: ReactNode };
};
