/**
 * Seeder data contoh pernikahan Indonesia.
 * Jalankan: npm run db:seed (atau npm run setup untuk db push + seed).
 * Aman dijalankan berulang: semua data contoh dibuat ulang dari awal.
 */
import { PrismaClient } from "@prisma/client";
import { hashPin } from "../src/lib/pin";

const prisma = new PrismaClient();

/** Lirik orisinal untuk demo sinkronisasi (format LRC). */
const SAMPLE_LYRICS = `[ti:Janji di Ujung Senja]
[ar:Lagu Contoh Undangan]
[00:03.30] Di ujung senja kita bertemu
[00:10.00] Dua hati yang dulu ragu
[00:16.60] Kini melangkah dalam satu doa
[00:23.30] Menuju rumah bernama kita
[00:30.00] ♪ ♪ ♪
[00:33.30] Genggam tanganku sampai nanti
[00:40.00] Saat rambut memutih perlahan
[00:46.60] Setiap pagi kupilih lagi
[00:53.30] Dirimu, jawaban semua doa
[01:00.00] ♪ ♪ ♪
[01:03.30] Terima kasih telah hadir
[01:10.00] Menjadi saksi janji suci kami
[01:16.60] Semoga cinta ini abadi
[01:23.30] Sakinah, mawaddah, warahmah`;

async function main() {
  await prisma.$transaction([
    prisma.wish.deleteMany(),
    prisma.guest.deleteMany(),
    prisma.story.deleteMany(),
    prisma.gift.deleteMany(),
    prisma.photo.deleteMany(),
  ]);

  const setting = {
    theme: "blue",
    pinHash: hashPin("123456"),

    groomNickname: "Raka",
    groomFullName: "Muhammad Raka Pradipta, S.T.",
    groomChildOrder: "pertama",
    groomFather: "H. Bambang Sutrisno",
    groomMother: "Hj. Siti Aminah",
    groomPhoto: "/sample/mempelai-pria.svg",
    groomInstagram: "",

    brideNickname: "Nadia",
    brideFullName: "Nadia Ayu Salsabila, S.Pd.",
    brideChildOrder: "kedua",
    brideFather: "Drs. Ahmad Fauzi",
    brideMother: "Ratna Kusumawati",
    bridePhoto: "/sample/mempelai-wanita.svg",
    brideInstagram: "",

    openingGreeting: "Assalamu'alaikum Warahmatullahi Wabarakatuh",
    openingText:
      "Dengan memohon rahmat dan ridho Allah SWT, kami bermaksud menyelenggarakan pernikahan putra-putri kami:",
    quoteText:
      "Dan di antara tanda-tanda kebesaran-Nya ialah Dia menciptakan pasangan-pasangan untukmu dari jenismu sendiri, agar kamu cenderung dan merasa tenteram kepadanya, dan Dia menjadikan di antaramu rasa kasih dan sayang.",
    quoteSource: "QS. Ar-Rum: 21",
    closingText:
      "Merupakan suatu kebahagiaan dan kehormatan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu. Atas kehadiran serta doa restunya, kami ucapkan terima kasih.",
    hashtag: "#RakaNadiaBerlabuh",

    timezone: "WIB",
    akadDate: "2027-02-13",
    akadStart: "08:00",
    akadEnd: "10:00",
    akadVenue: "Masjid Al-Hidayah",
    akadAddress: "Jl. Kenanga Raya No. 12, Cilandak, Jakarta Selatan",
    akadMapsUrl: "https://www.google.com/maps/search/?api=1&query=Masjid+Al-Hidayah+Cilandak+Jakarta+Selatan",
    resepsiDate: "2027-02-13",
    resepsiStart: "11:00",
    resepsiEnd: "14:00",
    resepsiVenue: "Graha Sarina Ballroom",
    resepsiAddress: "Jl. Melati Indah No. 45, Pasar Minggu, Jakarta Selatan",
    resepsiMapsUrl: "https://www.google.com/maps/search/?api=1&query=Pasar+Minggu+Jakarta+Selatan",

    musicUrl: "",
    musicTitle: "Janji di Ujung Senja",
    musicArtist: "Lagu Contoh Undangan",
    musicAutoplay: true,
    lyrics: SAMPLE_LYRICS,
  };

  await prisma.setting.upsert({ where: { id: 1 }, create: { id: 1, ...setting }, update: setting });

  await prisma.story.createMany({
    data: [
      {
        order: 0,
        dateLabel: "Agustus 2019",
        title: "Pertemuan Pertama",
        description:
          "Kami pertama kali bertemu di acara bakti sosial kampus di Bogor. Satu payung yang dipinjamkan saat hujan deras menjadi awal obrolan panjang yang tak pernah selesai.",
      },
      {
        order: 1,
        dateLabel: "Februari 2022",
        title: "Saling Menguatkan",
        description:
          "Setelah tiga tahun bersahabat, kami memutuskan untuk saling menguatkan—melewati skripsi, pekerjaan pertama, dan jarak Jakarta–Yogyakarta dengan doa yang sama.",
      },
      {
        order: 2,
        dateLabel: "Juni 2026",
        title: "Lamaran",
        description:
          "Dengan restu kedua keluarga, Raka datang bersilaturahmi untuk meminang Nadia. Hari itu kami sepakat: rumah terbaik adalah tempat kita pulang bersama.",
      },
    ],
  });

  await prisma.gift.createMany({
    data: [
      {
        order: 0,
        type: "bank",
        provider: "BCA",
        accountNumber: "1234567890",
        accountName: "Muhammad Raka Pradipta",
      },
      {
        order: 1,
        type: "ewallet",
        provider: "DANA",
        accountNumber: "081234567890",
        accountName: "Nadia Ayu Salsabila",
      },
    ],
  });

  await prisma.photo.createMany({
    data: [
      { order: 0, url: "/sample/galeri-1.svg", caption: "Senja pertama di Pantai Anyer" },
      { order: 1, url: "/sample/galeri-2.svg", caption: "Dua cincin, satu janji" },
      { order: 2, url: "/sample/galeri-3.svg", caption: "Melati untuk hari bahagia" },
      { order: 3, url: "/sample/galeri-4.svg", caption: "Mendaki bersama di Dieng" },
      { order: 4, url: "/sample/galeri-5.svg", caption: "Malam bertabur bintang" },
      { order: 5, url: "/sample/galeri-6.svg", caption: "Gerbang menuju babak baru" },
    ],
  });

  const guests = await Promise.all(
    [
      { name: "Bapak Hendra Wijaya", category: "VIP", whatsapp: "081200001111", quota: 2 },
      { name: "Ibu Sri Rahayu & Keluarga", category: "KELUARGA", whatsapp: "081200002222", quota: 4 },
      { name: "Andi Saputra", category: "REGULER", whatsapp: "081200003333", quota: 2 },
      { name: "Dewi Anggraini", category: "REGULER", whatsapp: "081200004444", quota: 1 },
      { name: "dr. Rizky Maulana", category: "VIP", whatsapp: "081200005555", quota: 2 },
    ].map((data) => prisma.guest.create({ data })),
  );

  const byName = (name: string) => guests.find((g) => g.name === name)?.id ?? null;
  const minutesAgo = (m: number) => new Date(Date.now() - m * 60_000);

  await prisma.wish.createMany({
    data: [
      {
        name: "Andi Saputra",
        attendance: "HADIR",
        guestCount: 2,
        message: "Selamat Raka & Nadia! Semoga menjadi keluarga yang sakinah, mawaddah, warahmah. Sampai jumpa di hari bahagia!",
        guestId: byName("Andi Saputra"),
        createdAt: minutesAgo(180),
      },
      {
        name: "Dewi Anggraini",
        attendance: "TIDAK_HADIR",
        guestCount: 0,
        message: "Mohon maaf belum bisa hadir karena sedang di luar kota. Barakallahu lakuma wa baraka 'alaikuma 🤍",
        guestId: byName("Dewi Anggraini"),
        createdAt: minutesAgo(95),
      },
      {
        name: "Bapak Hendra Wijaya",
        attendance: "HADIR",
        guestCount: 2,
        message: "Turut berbahagia. Semoga langgeng sampai kakek-nenek dan selalu dalam lindungan Allah SWT.",
        guestId: byName("Bapak Hendra Wijaya"),
        createdAt: minutesAgo(20),
      },
    ],
  });

  console.log("✓ Seed selesai: 1 pengaturan, 3 kisah, 2 amplop, 6 foto, 5 tamu, 3 ucapan. PIN admin: 123456");
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
