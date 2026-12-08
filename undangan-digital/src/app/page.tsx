import type { Metadata } from "next";
import { cache } from "react";
import { InvitationApp } from "@/components/invitation/InvitationApp";
import { SetupNotice } from "@/components/ui/SetupNotice";
import { ThemeStyle } from "@/components/ui/ThemeStyle";
import { resolveTheme } from "@/config/themes";
import { getInvitationData, SetupRequiredError } from "@/lib/data";
import { formatLongDate } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { nameKey } from "@/lib/serialize";

export const dynamic = "force-dynamic";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

const loadData = cache(async () => {
  try {
    return await getInvitationData();
  } catch (err) {
    if (err instanceof SetupRequiredError) return null;
    throw err;
  }
});

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

export async function generateMetadata({ searchParams }: { searchParams: SearchParams }): Promise<Metadata> {
  const data = await loadData();
  if (!data) return { title: "Undangan Digital 3D" };
  const s = data.setting;
  const to = first((await searchParams).to).trim().slice(0, 80);
  const title = `The Wedding of ${s.groomNickname} & ${s.brideNickname}`;
  const description = `${to ? `Kepada ${to}: ` : ""}Kami mengundang Anda pada ${formatLongDate(s.akadDate)} di ${s.resepsiVenue}.`;
  return { title, description, openGraph: { title, description, type: "website" } };
}

export default async function Home({ searchParams }: { searchParams: SearchParams }) {
  const data = await loadData();
  if (!data) return <SetupNotice />;

  const sp = await searchParams;
  const theme = resolveTheme(sp.theme, data.setting.theme);
  const guestName = first(sp.to).replace(/\s+/g, " ").trim().slice(0, 80);

  // Kuota tamu dari daftar undangan (bila nama di link cocok), default 5 orang.
  let maxGuests = 5;
  if (guestName) {
    const key = nameKey(guestName);
    const guests = await prisma.guest.findMany({ select: { name: true, quota: true } });
    const match = guests.find((g) => nameKey(g.name) === key);
    if (match) maxGuests = match.quota;
  }

  return (
    <>
      <ThemeStyle theme={theme} />
      <InvitationApp data={data} theme={theme} guestName={guestName} maxGuests={maxGuests} />
    </>
  );
}
