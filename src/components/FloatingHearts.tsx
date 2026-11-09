import React, { forwardRef, memo, useCallback, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import Animated, {
  Easing,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';
import LottieView from 'lottie-react-native';
import heartAnimation from '../../assets/lottie/heart.json';

/**
 * FloatingHearts — lapisan overlay full-screen (pointerEvents="none").
 *
 * Pembagian kerja:
 *  • Lottie   → "pop" + detak jantung pada tiap hati (bentuk, kilau, elastisitas).
 *  • Reanimated → lintasan terbang dari bawah ke atas (UI thread, 60fps),
 *                 goyangan sinus kiri-kanan, rotasi halus, fade masuk/keluar.
 *
 * Pemakaian:
 *   const hearts = useRef<FloatingHeartsHandle>(null);
 *   hearts.current?.burst({ originX: 320, originY: 700 });
 */

export interface HeartsBurstOptions {
  /** Jumlah hati per ledakan (default 28) */
  count?: number;
  /** Titik asal (px). Default: tengah bawah layar */
  originX?: number;
  originY?: number;
  /** Lebar sebaran horizontal (px). Default: 85% lebar layar */
  spread?: number;
  colors?: string[];
  /** Emoji partikel (mis. ['⭐','✨']). Kosong = hati Lottie */
  glyphs?: string[];
  /** 'up' = naik dari bawah (default), 'down' = berjatuhan dari atas */
  direction?: 'up' | 'down';
}

export interface FloatingHeartsHandle {
  burst: (options?: HeartsBurstOptions) => void;
}

interface Particle {
  key: string;
  x: number;
  y: number;
  size: number;
  travel: number;
  duration: number;
  delay: number;
  sway: number;
  waves: number;
  tilt: number;
  color: string;
  speed: number;
  glyph?: string;
  dir: 1 | -1;
}

const DEFAULT_COLORS = ['#FFD1DC', '#F48FB1', '#E8618C', '#FFB3C6', '#CDB4DB', '#F9A8C9'];
/** Batas partikel hidup bersamaan — menjaga frame tetap mulus di HP mid-range */
const MAX_ALIVE = 64;

const rand = (min: number, max: number) => min + Math.random() * (max - min);
const pick = <T,>(arr: T[]) => arr[Math.floor(Math.random() * arr.length)];
/** Distribusi segitiga: lebih padat di tengah, tipis di pinggir → terlihat natural */
const triangular = () => Math.random() + Math.random() - 1;

const HeartParticle = memo(function HeartParticle({ p }: { p: Particle }) {
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = withDelay(
      p.delay,
      withTiming(1, { duration: p.duration, easing: Easing.bezier(0.25, 0.6, 0.35, 1) }),
    );
  }, [p.delay, p.duration, progress]);

  const style = useAnimatedStyle(() => {
    const t = progress.value;
    return {
      opacity: interpolate(t, [0, 0.06, 0.7, 1], [0, 1, 0.95, 0]),
      transform: [
        { translateX: Math.sin(t * Math.PI * p.waves) * p.sway },
        { translateY: -t * p.travel * p.dir },
        { scale: interpolate(t, [0, 0.12, 0.35, 1], [0.35, 1.12, 1, 0.7]) },
        { rotate: `${Math.sin(t * Math.PI * 2) * p.tilt}deg` },
      ],
    };
  });

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.particle,
        { left: p.x - p.size / 2, top: p.y - p.size / 2, width: p.size, height: p.size },
        style,
      ]}
    >
      {p.glyph ? (
        <Text style={{ fontSize: p.size * 0.82, lineHeight: p.size, textAlign: 'center' }}>{p.glyph}</Text>
      ) : (
        <LottieView
          source={heartAnimation}
          autoPlay
          loop={false}
          speed={p.speed}
          style={styles.fill}
          colorFilters={[{ keypath: 'heart', color: p.color }]}
        />
      )}
    </Animated.View>
  );
});

export const FloatingHearts = forwardRef<FloatingHeartsHandle>(function FloatingHearts(_props, ref) {
  const { width, height } = useWindowDimensions();
  const [particles, setParticles] = useState<Particle[]>([]);
  const seq = useRef(0);
  const timers = useRef(new Set<ReturnType<typeof setTimeout>>());

  useEffect(() => {
    const pending = timers.current;
    return () => pending.forEach(clearTimeout);
  }, []);

  const burst = useCallback(
    ({
      count = 28,
      originX = width / 2,
      originY = height - 96,
      spread = width * 0.85,
      colors = DEFAULT_COLORS,
      glyphs = [],
      direction = 'up',
    }: HeartsBurstOptions = {}) => {
      const down = direction === 'down';
      const fresh: Particle[] = Array.from({ length: count }, (_, i) => {
        const size = rand(20, 48);
        // Berjatuhan: mulai tersebar di atas layar, jatuh melewati batas bawah
        const startY = down ? rand(-80, height * 0.15) : originY + rand(-12, 24);
        return {
          key: `h${seq.current++}`,
          x: down
            ? rand(size / 2, width - size / 2)
            : Math.min(width - size / 2, Math.max(size / 2, originX + triangular() * (spread / 2))),
          y: startY,
          size,
          travel: down ? height - startY + rand(60, 160) : originY + rand(80, 220),
          dir: down ? -1 : 1,
          glyph: glyphs.length ? pick(glyphs) : undefined,
          // hati kecil terbang lebih lambat → ilusi kedalaman (parallax)
          duration: rand(2300, 3600) + (48 - size) * 25,
          // gelombang: 4 hati pertama keluar seketika, sisanya menyusul
          delay: i < 4 ? i * 40 : rand(60, 900),
          sway: rand(10, 38) * (Math.random() > 0.5 ? 1 : -1),
          waves: rand(1.5, 3.5),
          tilt: rand(8, 22),
          color: pick(colors.length ? colors : DEFAULT_COLORS),
          speed: rand(0.8, 1.25),
        };
      });

      setParticles((prev) => [...prev, ...fresh].slice(-MAX_ALIVE));

      const ttl = Math.max(...fresh.map((f) => f.delay + f.duration)) + 120;
      const keys = new Set(fresh.map((f) => f.key));
      const timer = setTimeout(() => {
        timers.current.delete(timer);
        setParticles((prev) => prev.filter((p) => !keys.has(p.key)));
      }, ttl);
      timers.current.add(timer);
    },
    [width, height],
  );

  useImperativeHandle(ref, () => ({ burst }), [burst]);

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {particles.map((p) => (
        <HeartParticle key={p.key} p={p} />
      ))}
    </View>
  );
});

const styles = StyleSheet.create({
  particle: { position: 'absolute' },
  fill: { width: '100%', height: '100%' },
});
