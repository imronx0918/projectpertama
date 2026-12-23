import type { ComponentType } from "react";
import type { SchoolDemoSlug } from "@/lib/school-templates";
import { AdiluhungDemo } from "./adiluhung/AdiluhungDemo";
import { AlMizanDemo } from "./almizan/AlMizanDemo";
import { CendekiaDemo } from "./cendekia/CendekiaDemo";
import { FalakDemo } from "./falak/FalakDemo";
import { NusantaraDemo } from "./nusantara/NusantaraDemo";

/** Komponen halaman demo per slug template. */
export const SCHOOL_DEMOS: Record<SchoolDemoSlug, ComponentType> = {
  "nusantara-akademika": NusantaraDemo,
  "cendekia-modern": CendekiaDemo,
  "al-mizan-terpadu": AlMizanDemo,
  "adiluhung-prestise": AdiluhungDemo,
  "cakrawala-falak": FalakDemo,
};
