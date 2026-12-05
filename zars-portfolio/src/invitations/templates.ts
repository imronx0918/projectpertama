import type { ComponentType } from "react";
import type { InvitationContent } from "./content";
import { TEMPLATE_NAMES, type TemplateKey } from "./template-keys";
import Klasik from "./templates/klasik/Klasik";
import { klasikDemo } from "./templates/klasik/demo";
import Zamrud from "./templates/zamrud/Zamrud";
import { zamrudDemo } from "./templates/zamrud/demo";
import type { TemplateProps } from "./types";

export const TEMPLATES: Record<TemplateKey, { name: string; Component: ComponentType<TemplateProps>; demo: () => InvitationContent }> = {
  klasik: { name: TEMPLATE_NAMES.klasik, Component: Klasik, demo: klasikDemo },
  zamrud: { name: TEMPLATE_NAMES.zamrud, Component: Zamrud, demo: zamrudDemo },
};
