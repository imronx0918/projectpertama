import React, { useState } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Animated, {
  FadeIn,
  FadeInDown,
  ZoomIn,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { PIN_LENGTH, PROFILES, type PartnerId } from '@/config/couple';
import { useProfile } from '@/store/useProfileStore';
import { BreathingGradient } from '@/components/BreathingGradient';
import { GradientAvatar } from '@/components/GradientAvatar';
import { haptic } from '@/lib/haptics';
import { signInWithPin } from '@/services/auth';
import { ApiError } from '@/lib/api';
import { gradients, motion, palette, shadows } from '@/theme/tokens';

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'del'] as const;

/** Tanpa register: pilih "siapa kamu", lalu masukkan PIN 6 digit. */
export default function LoginScreen() {
  const insets = useSafeAreaInsets();
  const [who, setWho] = useState<PartnerId | null>(null);
  const [pin, setPin] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const shake = useSharedValue(0);

  const shakeStyle = useAnimatedStyle(() => ({ transform: [{ translateX: shake.value }] }));

  const submit = async (code: string) => {
    if (!who) return;
    setLoading(true);
    try {
      await signInWithPin(who, code);
      haptic.success();
    } catch (e) {
      haptic.error();
      shake.value = withSequence(
        ...[-12, 12, -9, 9, -5, 5, 0].map((v) => withTiming(v, { duration: 55 })),
      );
      const status = e instanceof ApiError ? e.status : 0;
      setError(
        status === 429
          ? 'Terlalu banyak salah, istirahat 5 menit dulu ya 🌙'
          : status === 401
            ? 'PIN-nya belum pas, coba lagi ya 🥺'
            : 'Server belum bisa dihubungi 📡',
      );
      setPin('');
    } finally {
      setLoading(false);
    }
  };

  const onKey = (k: (typeof KEYS)[number]) => {
    if (loading || !k) return;
    haptic.select();
    setError(null);
    if (k === 'del') return setPin((p) => p.slice(0, -1));
    if (pin.length >= PIN_LENGTH) return;
    const next = pin + k;
    setPin(next);
    if (next.length === PIN_LENGTH) void submit(next);
  };

  return (
    <View className="flex-1" style={{ paddingTop: insets.top + 32, paddingBottom: insets.bottom + 20 }}>
      <BreathingGradient from={gradients.dawnA} to={gradients.dawnB} duration={6000} />

      <Animated.View entering={FadeInDown.duration(600)} className="items-center">
        <Text className="font-script text-[64px] leading-[72px] text-ink">Kita</Text>
        <Text className="mt-1 font-nunito text-[14px] text-ink-soft">ruang kecil, cuma untuk kita berdua</Text>
      </Animated.View>

      <Text className="mt-10 text-center font-nunito-bold text-[15px] text-ink">Siapa kamu, sayang?</Text>
      <View className="mt-5 flex-row justify-center gap-6">
        {(Object.keys(PROFILES) as PartnerId[]).map((id) => (
          <WhoCard
            key={id}
            id={id}
            selected={who === id}
            dimmed={!!who && who !== id}
            onPress={() => {
              haptic.tap();
              setWho(id);
              setPin('');
              setError(null);
            }}
          />
        ))}
      </View>

      {who && (
        <Animated.View entering={FadeInDown.springify().damping(16)} className="mt-8 flex-1 items-center">
          <Animated.View style={shakeStyle} className="h-8 flex-row items-center gap-3.5">
            {Array.from({ length: PIN_LENGTH }, (_, i) =>
              i < pin.length ? (
                <Animated.View key={`f${i}`} entering={ZoomIn.springify().damping(10)}>
                  <Ionicons name="heart" size={22} color={palette.roseDeep} />
                </Animated.View>
              ) : (
                <Ionicons key={`e${i}`} name="heart-outline" size={22} color={palette.inkFaint} />
              ),
            )}
          </Animated.View>

          <View className="h-6 justify-center">
            {loading ? (
              <ActivityIndicator color={palette.roseDeep} />
            ) : error ? (
              <Animated.Text entering={FadeIn} className="font-nunito-semibold text-[13px] text-rose-deep">
                {error}
              </Animated.Text>
            ) : null}
          </View>

          <View className="mt-4 w-[276px] flex-row flex-wrap justify-between gap-y-4">
            {KEYS.map((k, i) => (
              <Key key={i} value={k} onPress={() => onKey(k)} />
            ))}
          </View>
        </Animated.View>
      )}
    </View>
  );
}

function WhoCard({ id, selected, dimmed, onPress }: { id: PartnerId; selected: boolean; dimmed: boolean; onPress: () => void }) {
  const p = useProfile(id);
  const scale = useSharedValue(1);
  const style = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }], opacity: withTiming(dimmed ? 0.5 : 1) }));

  React.useEffect(() => {
    scale.value = withSpring(selected ? 1.06 : 1, motion.spring);
  }, [selected, scale]);

  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={`Masuk sebagai ${p.name}`}>
      <Animated.View
        style={[style, selected ? shadows.glow(p.gradient[1], 0.45) : shadows.soft]}
        className={`w-[128px] items-center rounded-[28px] border px-3 py-5 ${selected ? 'border-white bg-white/90' : 'border-white/70 bg-white/55'}`}
      >
        <GradientAvatar profile={p} size={72} ring={3} />
        <Text className="mt-3 font-nunito-bold text-[15px] text-ink">{p.name}</Text>
        <Text className="font-nunito text-[12px] text-ink-soft">{p.nickname}</Text>
      </Animated.View>
    </Pressable>
  );
}

function Key({ value, onPress }: { value: (typeof KEYS)[number]; onPress: () => void }) {
  const scale = useSharedValue(1);
  const style = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  if (!value) return <View className="h-[76px] w-[76px]" />;

  return (
    <Pressable
      onPress={onPress}
      onPressIn={() => (scale.value = withSpring(0.9, motion.spring))}
      onPressOut={() => (scale.value = withSpring(1, motion.spring))}
      accessibilityLabel={value === 'del' ? 'Hapus' : value}
    >
      <Animated.View
        style={[style, value === 'del' ? undefined : shadows.soft]}
        className={`h-[76px] w-[76px] items-center justify-center rounded-full ${value === 'del' ? '' : 'border border-white/80 bg-white/65'}`}
      >
        {value === 'del' ? (
          <Ionicons name="backspace-outline" size={26} color={palette.inkSoft} />
        ) : (
          <Text className="font-nunito-semibold text-[28px] text-ink">{value}</Text>
        )}
      </Animated.View>
    </Pressable>
  );
}
