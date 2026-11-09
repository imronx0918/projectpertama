import React, { forwardRef, useImperativeHandle, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withSequence, withTiming } from 'react-native-reanimated';

export interface ScreenGlowHandle {
  /**
   * embrace = cahaya hangat dari tepi atas & bawah (seperti dipeluk)
   * dim     = layar meredup sebentar (selamat tidur)
   * flash   = kilau lembut dari tengah bawah
   */
  play: (colors: readonly [string, string], mode: 'embrace' | 'dim' | 'flash') => void;
}

export const ScreenGlow = forwardRef<ScreenGlowHandle>(function ScreenGlow(_props, ref) {
  const o = useSharedValue(0);
  const [look, setLook] = useState<{ colors: readonly [string, string]; mode: 'embrace' | 'dim' | 'flash' } | null>(null);

  useImperativeHandle(ref, () => ({
    play: (colors, mode) => {
      setLook({ colors, mode });
      const hold = mode === 'dim' ? 1600 : mode === 'embrace' ? 900 : 250;
      o.value = withSequence(
        withTiming(1, { duration: mode === 'flash' ? 220 : 650, easing: Easing.out(Easing.quad) }),
        withTiming(1, { duration: hold }),
        withTiming(0, { duration: mode === 'dim' ? 1400 : 900, easing: Easing.inOut(Easing.sin) }),
      );
    },
  }));

  const style = useAnimatedStyle(() => ({ opacity: o.value }));
  if (!look) return null;
  const [c1, c2] = look.colors;

  return (
    <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, style]}>
      {look.mode === 'dim' ? (
        <LinearGradient colors={[c1, c2, c1]} style={StyleSheet.absoluteFill} />
      ) : look.mode === 'embrace' ? (
        <View style={StyleSheet.absoluteFill}>
          <LinearGradient colors={[c1, c2]} style={[styles.edge, { top: 0 }]} />
          <LinearGradient colors={[c2, c1]} style={[styles.edge, { bottom: 0 }]} />
          <LinearGradient colors={[c1, c2]} start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} style={[styles.side, { left: 0 }]} />
          <LinearGradient colors={[c2, c1]} start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} style={[styles.side, { right: 0 }]} />
        </View>
      ) : (
        <LinearGradient colors={[c2, c2, c1]} style={StyleSheet.absoluteFill} />
      )}
    </Animated.View>
  );
});

const styles = StyleSheet.create({
  edge: { position: 'absolute', left: 0, right: 0, height: '32%' },
  side: { position: 'absolute', top: 0, bottom: 0, width: '22%' },
});
