import { revalidatePath } from "next/cache";

/** Segarkan halaman publik (ISR) + seluruh admin setelah perubahan data. */
export function revalidateContent() {
  revalidatePath("/");
  revalidatePath("/projects/[slug]", "page");
  revalidatePath("/admin", "layout");
}
