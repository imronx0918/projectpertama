/**
 * Synthesizer ambient piano + chime berbasis Web Audio API.
 * Dipakai otomatis bila belum ada MP3 (atau MP3 gagal dimuat),
 * sehingga tombol musik tidak pernah error maupun bisu.
 */

const BPM = 72;
const BEAT = 60 / BPM;
const BAR = BEAT * 4;

interface Chord {
  bass: number;
  tones: number[];
}

// Cmaj7 – Am9 – Fmaj7 – G6sus (hangat, romantis, berulang dengan lembut)
const PROGRESSION: Chord[] = [
  { bass: 36, tones: [48, 52, 55, 59, 64] },
  { bass: 33, tones: [45, 48, 52, 55, 59] },
  { bass: 41, tones: [53, 57, 60, 64, 67] },
  { bass: 43, tones: [55, 59, 62, 64, 67] },
];
// Pentatonik C mayor untuk lonceng/chime
const CHIME_NOTES = [72, 74, 76, 79, 81, 84, 86, 88];

const mtof = (m: number) => 440 * Math.pow(2, (m - 69) / 12);

type AudioCtor = typeof AudioContext;

export class AmbientSynth {
  readonly ctx: AudioContext;
  readonly analyser: AnalyserNode;
  private master: GainNode;
  private dry: GainNode;
  private wet: GainNode;
  private timer: ReturnType<typeof setInterval> | null = null;
  private nextBarTime = 0;
  private bar = 0;
  private startedAt = 0;
  private seed = 1;
  /** Penanda operasi terakhir agar jeda yang tertunda tidak menghentikan pemutaran baru. */
  private op = 0;

  constructor() {
    const Ctor: AudioCtor =
      window.AudioContext ?? (window as unknown as { webkitAudioContext: AudioCtor }).webkitAudioContext;
    // iOS 16.4+: putar walau tombol senyap aktif.
    const session = (navigator as unknown as { audioSession?: { type: string } }).audioSession;
    if (session) {
      try {
        session.type = "playback";
      } catch {
        /* abaikan */
      }
    }
    this.ctx = new Ctor({ latencyHint: "playback" });
    const ctx = this.ctx;

    const compressor = ctx.createDynamicsCompressor();
    compressor.threshold.value = -18;
    compressor.ratio.value = 3;

    this.master = ctx.createGain();
    this.master.gain.value = 0;
    this.analyser = ctx.createAnalyser();
    this.analyser.fftSize = 64;
    this.analyser.smoothingTimeConstant = 0.82;

    this.dry = ctx.createGain();
    this.dry.gain.value = 0.85;
    this.wet = ctx.createGain();
    this.wet.gain.value = 0.42;

    const reverb = ctx.createConvolver();
    reverb.buffer = this.impulse(3.2, 2.4);

    const delay = ctx.createDelay(2);
    delay.delayTime.value = BEAT * 0.75;
    const feedback = ctx.createGain();
    feedback.gain.value = 0.28;
    const delayTone = ctx.createBiquadFilter();
    delayTone.type = "lowpass";
    delayTone.frequency.value = 2400;
    delay.connect(delayTone).connect(feedback).connect(delay);

    this.dry.connect(compressor);
    this.wet.connect(reverb).connect(compressor);
    this.wet.connect(delay);
    delayTone.connect(reverb);
    compressor.connect(this.master).connect(this.analyser).connect(ctx.destination);
  }

  /** Respons impuls reverb sintetis (derau stereo yang meluruh). */
  private impulse(seconds: number, decay: number): AudioBuffer {
    const rate = this.ctx.sampleRate;
    const len = Math.floor(rate * seconds);
    const buf = this.ctx.createBuffer(2, len, rate);
    for (let ch = 0; ch < 2; ch++) {
      const data = buf.getChannelData(ch);
      for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
    }
    return buf;
  }

  private rand(): number {
    this.seed = (this.seed * 16807) % 2147483647;
    return (this.seed - 1) / 2147483646;
  }

  /** Nada piano: fundamental + harmonik, serangan cepat dan peluruhan eksponensial. */
  private piano(midi: number, time: number, velocity: number, length = 2.4) {
    const ctx = this.ctx;
    const f = mtof(midi);
    const out = ctx.createGain();
    out.gain.setValueAtTime(0.0001, time);
    out.gain.exponentialRampToValueAtTime(velocity, time + 0.008);
    out.gain.exponentialRampToValueAtTime(velocity * 0.35, time + 0.35);
    out.gain.exponentialRampToValueAtTime(0.0001, time + length);

    const tone = ctx.createBiquadFilter();
    tone.type = "lowpass";
    tone.frequency.setValueAtTime(Math.min(6000, f * 8), time);
    tone.frequency.exponentialRampToValueAtTime(Math.max(400, f * 2), time + length * 0.8);

    const partials: [number, OscillatorType, number][] = [
      [1, "triangle", 0.7],
      [2, "sine", 0.25],
      [3, "sine", 0.08],
    ];
    for (const [mult, type, gain] of partials) {
      const osc = ctx.createOscillator();
      osc.type = type;
      osc.frequency.value = f * mult;
      osc.detune.value = (this.rand() - 0.5) * 6;
      const g = ctx.createGain();
      g.gain.value = gain;
      osc.connect(g).connect(tone);
      osc.start(time);
      osc.stop(time + length + 0.05);
    }
    tone.connect(out);
    out.connect(this.dry);
    out.connect(this.wet);
  }

  /** Lonceng/chime dengan parsial inharmonik. */
  private chime(midi: number, time: number, velocity: number) {
    const ctx = this.ctx;
    const f = mtof(midi);
    const ratios: [number, number, number][] = [
      [1, 1, 3.2],
      [2.76, 0.35, 1.6],
      [5.4, 0.15, 0.9],
    ];
    for (const [ratio, amp, decay] of ratios) {
      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.value = f * ratio;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, time);
      g.gain.exponentialRampToValueAtTime(velocity * amp, time + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, time + decay);
      osc.connect(g);
      g.connect(this.wet);
      const d = ctx.createGain();
      d.gain.value = 0.4;
      g.connect(d).connect(this.dry);
      osc.start(time);
      osc.stop(time + decay + 0.05);
    }
  }

  /** Pad lembut berdurasi satu bar. */
  private pad(tones: number[], time: number) {
    const ctx = this.ctx;
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 1100;
    filter.Q.value = 0.4;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, time);
    g.gain.linearRampToValueAtTime(0.045, time + 1.2);
    g.gain.linearRampToValueAtTime(0.03, time + BAR - 0.4);
    g.gain.linearRampToValueAtTime(0.0001, time + BAR + 0.8);
    filter.connect(g);
    g.connect(this.wet);
    g.connect(this.dry);
    for (const m of tones.slice(0, 4)) {
      for (const det of [-7, 7]) {
        const osc = ctx.createOscillator();
        osc.type = "sawtooth";
        osc.frequency.value = mtof(m);
        osc.detune.value = det;
        const og = ctx.createGain();
        og.gain.value = 0.12;
        osc.connect(og).connect(filter);
        osc.start(time);
        osc.stop(time + BAR + 0.9);
      }
    }
  }

  private scheduleBar(time: number) {
    const chord = PROGRESSION[this.bar % PROGRESSION.length];
    const phrase = Math.floor(this.bar / PROGRESSION.length) % 4;

    // Bass
    this.piano(chord.bass, time, 0.32, BAR * 1.1);
    this.piano(chord.bass + 12, time, 0.12, BAR);
    this.pad(chord.tones, time);

    // Arpeggio piano 8 ketukan (naik-turun) dengan variasi per frase
    const order = phrase % 2 === 0 ? [0, 1, 2, 3, 4, 3, 2, 1] : [0, 2, 1, 3, 2, 4, 3, 1];
    order.forEach((idx, step) => {
      if (phrase === 3 && step % 4 === 3) return; // ruang bernapas
      const t = time + step * (BEAT / 2) + (this.rand() - 0.5) * 0.012;
      const vel = 0.1 + (step === 0 ? 0.06 : 0) + this.rand() * 0.04;
      this.piano(chord.tones[idx] + 12, t, vel, 2.2);
    });

    // Chime sesekali
    const chimes = phrase === 0 ? 1 : 2;
    for (let i = 0; i < chimes; i++) {
      if (this.rand() < 0.75) {
        const note = CHIME_NOTES[Math.floor(this.rand() * CHIME_NOTES.length)];
        const beat = Math.floor(this.rand() * 4);
        this.chime(note, time + beat * BEAT + BEAT * 0.5, 0.05 + this.rand() * 0.03);
      }
    }
    this.bar += 1;
  }

  private tick = () => {
    while (this.nextBarTime < this.ctx.currentTime + 0.6) {
      this.scheduleBar(this.nextBarTime);
      this.nextBarTime += BAR;
    }
  };

  async start(): Promise<void> {
    this.op += 1;
    await this.ctx.resume();
    if (!this.timer) {
      this.startedAt = this.ctx.currentTime + 0.1;
      this.nextBarTime = this.startedAt;
      this.tick();
      this.timer = setInterval(this.tick, 120);
    }
    const now = this.ctx.currentTime;
    this.master.gain.cancelScheduledValues(now);
    this.master.gain.setValueAtTime(this.master.gain.value, now);
    this.master.gain.linearRampToValueAtTime(0.9, now + 1.6);
  }

  async pause(): Promise<void> {
    const token = ++this.op;
    const now = this.ctx.currentTime;
    this.master.gain.cancelScheduledValues(now);
    this.master.gain.setValueAtTime(this.master.gain.value, now);
    this.master.gain.linearRampToValueAtTime(0, now + 0.35);
    await new Promise((r) => setTimeout(r, 380));
    if (token !== this.op) return;
    // Suspend membekukan currentTime → posisi lirik ikut berhenti.
    await this.ctx.suspend();
  }

  /** Detik berjalan sejak mulai (berhenti saat dijeda). */
  get time(): number {
    return Math.max(0, this.ctx.currentTime - this.startedAt);
  }

  get running(): boolean {
    return this.ctx.state === "running";
  }

  async dispose(): Promise<void> {
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
    await this.ctx.close().catch(() => undefined);
  }
}
