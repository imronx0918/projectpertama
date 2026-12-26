export const W = {
  tinta: "#050B0A",
  arang: "#0A1613",
  zamrud: "#12332B",
  zamrudTerang: "#2F7463",
  krem: "#F5EDDF",
  putih: "#FFFCF5",
  salvia: "#8DA79D",
  emas: "#D6B069",
  emasTerang: "#F3DCA6",
  /** Emas lebih tua, dipakai sebagai aksen di latar terang supaya kontrasnya cukup. */
  emasTua: "#93671B",
  teksGelap: "#10211C",
};

export const F = {
  sans: "'Plus Jakarta Sans', sans-serif",
  serif: "'Fraunces', serif",
  arab: "'Amiri', serif",
};

/** Fraunces italic versi display: kontras tinggi, sudut lembut. */
export const SERIF = {
  fontFamily: F.serif,
  fontStyle: "italic" as const,
  fontWeight: 440,
  fontVariationSettings: '"opsz" 144, "SOFT" 100, "WONK" 0',
  letterSpacing: "-0.025em",
};
