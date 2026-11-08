import React, { useEffect } from 'react';
import { Text, View } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  FadeIn,
  FadeOut,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import type { Profile } from '@/config/couple';
import { alpha } from '@/theme/tokens';

function Dot({ v, color }: { v: SharedValue<number>; color: string }) {
  const style = useAnimatedStyle(() => ({
    opacity: 0.45 + v.value * 0.55,
    transform: [{ translateY: -v.value * 5 }, { scale: 0.9 + v.value * 0.2 }],
  }));
  return <Animated.View style={[{ width: 8, height: 8, borderRadius: 4, backgroundColor: color }, style]} />;
}

/** Tiga titik yang melompat bergantian di dalam bubble berwarna milik pasangan. */
export function TypingIndicator({ profile }: { profile: Profile }) {
  const dots = [useSharedValue(0), useSharedValue(0), useSharedValue(0)];

  useEffect(() => {
    dots.forEach((d, i) => {
      d.value = withDelay(
        i * 150,
        withRepeat(
          withSequence(
            withTiming(1, { duration: 300, easing: Easing.out(Easing.quad) }),
            withTiming(0, { duration: 300, easing: Easing.in(Easing.quad) }),
            withTiming(0, { duration: 300 }),
          ),
          -1,
        ),
      );
    });
    return () => dots.forEach(cancelAnimation);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <Animated.View entering={FadeIn.duration(220)} exiting={FadeOut.duration(180)} className="mb-2 mt-1 flex-row items-end px-4">
      <View
        className="flex-row items-center gap-1.5 rounded-3xl rounded-bl-md px-4 py-3.5"
        style={{ backgroundColor: profile.bubble, boxShadow: `0px 6px 16px ${alpha(profile.bubble, 0.6)}` }}
      >
        {dots.map((d, i) => (
          <Dot key={i} v={d} color={profile.bubbleText} />
        ))}
      </View>
      <Text className="mb-1 ml-2 font-nunito-semibold text-[11px] text-ink-faint">{profile.nickname} lagi ngetik…</Text>
    </Animated.View>
  );
}
