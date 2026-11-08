import React, { useEffect } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { gradients } from '@/theme/tokens';

type Stops = readonly [string, string, ...string[]];

interface Props {
  from?: Stops;
  to?: Stops;
  /** Durasi satu tarikan napas (ms). 4–6 detik terasa paling menenangkan. */
  duration?: number;
}

/**
 * Background "bernapas": dua gradien di-crossfade bolak-balik + skala 1→1.08,
 * ditambah dua "orb" cahaya yang melayang pelan. Semuanya di UI thread.
 */
export function BreathingGradient({ from = gradients.breatheA, to = gradients.breatheB, duration = 5200 }: Props) {
  const { width, height } = useWindowDimensions();
  const t = useSharedValue(0);

  useEffect(() => {
    t.value = withRepeat(withTiming(1, { duration, easing: Easing.inOut(Easing.sin) }), -1, true);
    return () => cancelAnimation(t);
  }, [duration, t]);

  const breathe = useAnimatedStyle(() => ({ transform: [{ scale: 1 + t.value * 0.08 }] }));
  const overlay = useAnimatedStyle(() => ({ opacity: t.value }));
  const orbA = useAnimatedStyle(() => ({
    opacity: 0.35 + t.value * 0.25,
    transform: [{ translateX: -40 + t.value * 60 }, { translateY: t.value * 50 }, { scale: 1 + t.value * 0.15 }],
  }));
  const orbB = useAnimatedStyle(() => ({
    opacity: 0.55 - t.value * 0.25,
    transform: [{ translateX: 30 - t.value * 50 }, { translateY: -t.value * 70 }, { scale: 1.1 - t.value * 0.1 }],
  }));

  const orb = width * 0.95;

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Animated.View style={[StyleSheet.absoluteFill, breathe]}>
        <LinearGradient colors={from} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
        <Animated.View style={[StyleSheet.absoluteFill, overlay]}>
          <LinearGradient colors={to} start={{ x: 1, y: 0 }} end={{ x: 0, y: 1 }} style={StyleSheet.absoluteFill} />
        </Animated.View>
      </Animated.View>

      <Animated.View
        style={[
          styles.orb,
          { width: orb, height: orb, borderRadius: orb / 2, top: -orb * 0.25, left: -orb * 0.3 },
          orbA,
        ]}
      />
      <Animated.View
        style={[
          styles.orb,
          { width: orb, height: orb, borderRadius: orb / 2, top: height - orb * 0.7, left: width - orb * 0.6 },
          orbB,
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  orb: {
    position: 'absolute',
    backgroundColor: 'rgba(255,255,255,0.45)',
    boxShadow: '0px 0px 120px rgba(255,255,255,0.9)',
  },
});
