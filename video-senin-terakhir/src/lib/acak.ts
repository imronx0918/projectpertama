/** PRNG deterministik (mulberry32): hasil render selalu sama di setiap frame/thread. */
export const acak = (benih: number) => {
  let a = benih >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let x = a;
    x = Math.imul(x ^ (x >>> 15), x | 1);
    x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
};

const hash = (n: number) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

/** Value-noise 1D halus, -1..1. */
export const riak = (x: number, benih = 0) => {
  const i = Math.floor(x);
  const f = x - i;
  const u = f * f * f * (f * (f * 6 - 15) + 10);
  return (hash(i + benih * 57) * (1 - u) + hash(i + 1 + benih * 57) * u) * 2 - 1;
};

export const riakBertingkat = (x: number, benih = 0, oktaf = 4) => {
  let v = 0;
  let a = 0.55;
  let f = 1;
  for (let o = 0; o < oktaf; o++) {
    v += riak(x * f, benih + o * 13) * a;
    a *= 0.48;
    f *= 2.07;
  }
  return v;
};
