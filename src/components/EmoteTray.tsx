import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { BlurView } from 'expo-blur';
import Animated, {
  FadeIn,
  FadeOut,
  ZoomIn,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { EMOTES, type EmoteKey } from '@/config/emotes';
import { haptic } from '@/lib/haptics';
import { motion, shadows } from '@/theme/tokens';

interface Props {
  visible: boolean;
  bottom: number;
  onPick: (key: EmoteKey) => void;
  onClose: () => void;
}

function EmoteChip({ index, emoji, label, onPress }: { index: number; emoji: string; label: string; onPress: () => void }) {
  const scale = useSharedValue(1);
  const style = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return (
    // Muncul berurutan dengan pegas → terasa "mekar" dari tombol hati
    <Animated.View entering={ZoomIn.delay(index * 45).springify().damping(12)}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        onPressIn={() => {
          scale.value = withSpring(1.25, motion.spring);
          haptic.select();
        }}
        onPressOut={() => (scale.value = withSpring(1, motion.spring))}
        onPress={onPress}
        hitSlop={4}
      >
        <Animated.View style={style} className="items-center px-1.5">
          <View className="h-12 w-12 items-center justify-center rounded-full bg-white/80" style={shadows.soft}>
            <Text style={{ fontSize: 26, lineHeight: 32 }}>{emoji}</Text>
          </View>
          <Text className="mt-1 font-nunito-bold text-[10.5px] text-ink-soft">{label}</Text>
        </Animated.View>
      </Pressable>
    </Animated.View>
  );
}

/** Baki emote kaca yang melayang di atas bar ketik. Ketuk di luar untuk menutup. */
export function EmoteTray({ visible, bottom, onPick, onClose }: Props) {
  if (!visible) return null;
  return (
    <Animated.View entering={FadeIn.duration(160)} exiting={FadeOut.duration(160)} style={StyleSheet.absoluteFill}>
      <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="Tutup emote" />
      <View pointerEvents="box-none" style={{ position: 'absolute', right: 12, left: 12, bottom }} className="items-end">
        <View className="overflow-hidden rounded-[30px] border border-white/80" style={shadows.float}>
          <BlurView intensity={55} tint="light" experimentalBlurMethod="dimezisBlurView">
            <View className="flex-row bg-white/50 px-2 py-2.5">
              {EMOTES.map((e, i) => (
                <EmoteChip key={e.key} index={i} emoji={e.emoji} label={e.label} onPress={() => onPick(e.key)} />
              ))}
            </View>
          </BlurView>
        </View>
      </View>
    </Animated.View>
  );
}
