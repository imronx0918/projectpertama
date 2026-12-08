import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage } from "@/components/legal/LegalPage";
import { getProfile } from "@/lib/data";
import { whatsappLink } from "@/lib/utils";

export const metadata: Metadata = { title: "Kontak", description: "Alamat, email, dan nomor telepon/WhatsApp zars.my.id.", alternates: { canonical: "/kontak" } };

export default async function ContactPage() {
  const profile = await getProfile();
  const email = profile.email ?? "hello@zars.my.id";
  return (
    <LegalPage title="Kontak" updated="8 Desember 2026" profile={profile}>
      <p>zars.my.id dijalankan oleh {profile.displayName}. Hubungi kami untuk pertanyaan pesanan, pembayaran, keluhan, atau permintaan pengembalian dana.</p>

      <h2>Alamat</h2>
      <p className="whitespace-pre-line">{profile.address ?? profile.location ?? "Indonesia"}</p>

      <h2>Email</h2>
      <p>
        <a href={`mailto:${email}`}>{email}</a>
      </p>

      {profile.whatsapp && (
        <>
          <h2>Telepon / WhatsApp</h2>
          <p>
            <a href={whatsappLink(profile.whatsapp)} target="_blank" rel="noopener noreferrer">
              {profile.whatsapp}
            </a>
          </p>
        </>
      )}

      <h2>Waktu respons</h2>
      <p>Pesan biasanya kami balas kurang dari 24 jam.</p>

      <h2>Bantuan lain</h2>
      <p>
        Lihat juga <Link href="/faq">FAQ</Link>, <Link href="/syarat-ketentuan">Syarat &amp; Ketentuan</Link>, <Link href="/kebijakan-refund">Kebijakan Refund</Link>, dan{" "}
        <Link href="/privasi">Kebijakan Privasi</Link>. Saat menghubungi soal pesanan, sertakan kode pesanan Anda.
      </p>
    </LegalPage>
  );
}
