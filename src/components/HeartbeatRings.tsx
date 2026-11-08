import React, { useEffect } from 'react';
import { View } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';

function Ring({ t, size, color }: { t: SharedValue<number>; size: number; color: string }) {
  const style = useAnimatedStyle(() => ({
    opacity: 0.55 * (1 - t.value),
    transform: [{ scale: 1 + t.value * 0.9 }],
  }));
  return (
    <Animated.View
      pointerEvents="none"
      style={[
        { position: 'absolute', width: size, height: size, borderRadius: size / 2, borderWidth: 2, borderColor: color, backgroundColor: 'rgba(255,255,255,0.18)' },
        style,
      ]}
    />
  );
}

/** Tiga cincin yang memancar bergantian — "riak" di sekitar avatar saat berdering. */
export function HeartbeatRings({ size, color = 'rgba(255,255,255,0.9)', active = true, children }: {
  size: number;
  color?: string;
  active?: boolean;
  children: React.ReactNode;
}) {
  const a = useSharedValue(0);
  const b = useSharedValue(0);
  const c = useSharedValue(0);

  useEffect(() => {
    const loop = (v: SharedValue<number>, delay: number) => {
      v.value = 0;
      v.value = withDelay(delay, withRepeat(withTiming(1, { duration: 2400, easing: Easing.out(Easing.cubic) }), -1, false));
    };
    if (active) {
      loop(a, 0);
      loop(b, 800);
      loop(c, 1600);
    }
    return () => [a, b, c].forEach(cancelAnimation);
  }, [active, a, b, c]);

  return (
    <View className="items-center justify-center" style={{ width: size * 1.9, height: size * 1.9 }}>
      {active && [a, b, c].map((t, i) => <Ring key={i} t={t} size={size} color={color} />)}
      {children}
    </View>
  );
}
