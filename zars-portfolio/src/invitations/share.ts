export const DEFAULT_WA =
  "Assalamu'alaikum Warahmatullahi Wabarakatuh\n\nKepada Yth.\n*{nama}*\n\nTanpa mengurangi rasa hormat, kami mengundang Bapak/Ibu/Saudara/i untuk hadir di acara pernikahan kami:\n\n*{mempelai}*\n{tanggal}\n\nInformasi lengkap acara dapat dilihat melalui tautan berikut:\n{link}\n\nMerupakan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu.\n\nWassalamu'alaikum Warahmatullahi Wabarakatuh";

export function shareLink(base: string, slug: string, guest: string) {
  const url = `${base.replace(/\/$/, "")}/u/${slug}`;
  const g = guest.trim();
  return g ? `${url}?to=${encodeURIComponent(g)}` : url;
}

export function waMessage(template: string, v: { nama: string; mempelai: string; tanggal: string; link: string }) {
  return template.replace(/\{(nama|mempelai|tanggal|link)\}/g, (_, k: keyof typeof v) => v[k]);
}

export const waLink = (text: string) => `https://wa.me/?text=${encodeURIComponent(text)}`;
