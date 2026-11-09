import React, { useEffect } from 'react';
import { Pressable, View, type StyleProp, type ViewStyle } from 'react-native';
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
import { alpha, gradients, motion, palette } from '@/theme/tokens';

interface Props {
  onPress: () => void;
  /** Tekan lama → buka baki emote */
  onLongPress?: () => void;
  size?: number;
  style?: StyleProp<ViewStyle>;
}

/**
 * Tombol "Miss You" 💗 — idle-nya berdetak pelan seperti jantung (lub-dub, jeda),
 * saat ditekan: squish → pop membesar → kembali. Haptic & hati terbang di-handle parent.
 */
export function MissYouButton({ onPress, onLongPress, size = 58, style }: Props) {
  const beat = useSharedValue(1);
  const press = useSharedValue(1);
  const halo = useSharedValue(0);

  useEffect(() => {
    beat.value = withRepeat(
      withSequence(
        withTiming(1.09, { duration: 130, easing: Easing.out(Easing.quad) }),
        withTiming(1, { duration: 130 }),
        withTiming(1.13, { duration: 150, easing: Easing.out(Easing.quad) }),
        withTiming(1, { duration: 280 }),
        withTiming(1, { duration: 1700 }), // jeda istirahat
      ),
      -1,
    );
    halo.value = withRepeat(withTiming(1, { duration: 2400, easing: Easing.out(Easing.cubic) }), -1);
    return () => [beat, halo].forEach(cancelAnimation);
  }, [beat, halo]);

  const heartStyle = useAnimatedStyle(() => ({ transform: [{ scale: beat.value * press.value }] }));
  const haloStyle = useAnimatedStyle(() => ({
    opacity: 0.5 * (1 - halo.value),
    transform: [{ scale: 1 + halo.value * 0.6 }],
  }));

  return (
    <View style={style} pointerEvents="box-none">
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Kirim rasa kangen"
        hitSlop={10}
        onPressIn={() => {
          press.value = withSpring(0.82, motion.spring);
        }}
        onPressOut={() => {
          press.value = withSequence(withSpring(1.22, { damping: 6, stiffness: 260 }), withSpring(1, motion.spring));
        }}
        onPress={onPress}
        onLongPress={onLongPress}
        delayLongPress={320}
      >
        <View style={{ width: size, height: size }} className="items-center justify-center">
          <Animated.View
            pointerEvents="none"
            style={[
              { position: 'absolute', width: size, height: size, borderRadius: size / 2, backgroundColor: alpha(palette.rose, 0.55) },
              haloStyle,
            ]}
          />
          <Animated.View
            style={[
              { width: size, height: size, borderRadius: size / 2, boxShadow: `0px 10px 26px ${alpha(palette.roseDeep, 0.45)}` },
              heartStyle,
            ]}
          >
            <LinearGradient
              colors={gradients.love}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={{ flex: 1, borderRadius: size / 2, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: 'rgba(255,255,255,0.7)' }}
            >
              <Ionicons name="heart" size={size * 0.48} color="#FFFFFF" />
            </LinearGradient>
          </Animated.View>
        </View>
      </Pressable>
    </View>
  );
}
