import React, { useEffect } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { haptic } from '@/lib/haptics';
import { alpha, motion } from '@/theme/tokens';

type Stops = readonly [string, string, ...string[]];

interface Props {
  icon: keyof typeof Ionicons.glyphMap;
  colors: Stops;
  onPress: () => void;
  size?: number;
  label?: string;
  labelColor?: string;
  /** Halo berdenyut — untuk tombol Angkat */
  pulse?: boolean;
  /** Rotasi ikon, mis. 135 untuk gagang telepon "ditutup" */
  iconRotate?: number;
  accessibilityLabel?: string;
}

/** Tombol bulat besar dengan gradien + halo glow lembut + efek "squish" saat ditekan. */
export function GlowButton({
  icon,
  colors,
  onPress,
  size = 76,
  label,
  labelColor = '#3B3F5C',
  pulse = false,
  iconRotate = 0,
  accessibilityLabel,
}: Props) {
  const press = useSharedValue(1);
  const halo = useSharedValue(0);
  const glow = colors[colors.length - 1];

  useEffect(() => {
    if (!pulse) return;
    halo.value = withRepeat(withTiming(1, { duration: 1500, easing: Easing.out(Easing.quad) }), -1, false);
    press.value = withRepeat(
      withSequence(withTiming(1.06, { duration: 600 }), withTiming(1, { duration: 600 })),
      -1,
      true,
    );
    return () => {
      cancelAnimation(halo);
      cancelAnimation(press);
    };
  }, [pulse, halo, press]);

  const buttonStyle = useAnimatedStyle(() => ({ transform: [{ scale: press.value }] }));
  const haloStyle = useAnimatedStyle(() => ({
    opacity: pulse ? 0.55 * (1 - halo.value) : 0.35,
    transform: [{ scale: pulse ? 1 + halo.value * 0.7 : 1.15 }],
  }));

  return (
    <View className="items-center">
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel ?? label}
        onPressIn={() => {
          press.value = withSpring(0.9, motion.spring);
        }}
        onPressOut={() => {
          press.value = withSpring(1, motion.spring);
        }}
        onPress={() => {
          haptic.press();
          onPress();
        }}
        hitSlop={12}
      >
        <View style={{ width: size, height: size }} className="items-center justify-center">
          <Animated.View
            pointerEvents="none"
            style={[
              { position: 'absolute', width: size, height: size, borderRadius: size / 2, backgroundColor: alpha(glow, 0.6) },
              haloStyle,
            ]}
          />
          <Animated.View
            style={[
              { width: size, height: size, borderRadius: size / 2, boxShadow: `0px 12px 30px ${alpha(glow, 0.55)}` },
              buttonStyle,
            ]}
          >
            <LinearGradient
              colors={colors}
              start={{ x: 0.1, y: 0 }}
              end={{ x: 0.9, y: 1 }}
              style={{ flex: 1, borderRadius: size / 2, alignItems: 'center', justifyContent: 'center' }}
            >
              <Ionicons
                name={icon}
                size={size * 0.42}
                color="#FFFFFF"
                style={{ transform: [{ rotate: `${iconRotate}deg` }] }}
              />
            </LinearGradient>
          </Animated.View>
        </View>
      </Pressable>
      {label ? (
        <Text className="mt-3 font-nunito-bold text-[13px] tracking-wide" style={{ color: labelColor }}>
          {label}
        </Text>
      ) : null}
    </View>
  );
}
