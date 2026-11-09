import React, { useEffect, useState } from 'react';
import { ActivityIndicator, BackHandler, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { KeyboardAvoidingView } from 'react-native-keyboard-controller';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeIn, FadeOut, SlideInDown, SlideOutDown } from 'react-native-reanimated';
import { partnerOf, type PartnerId } from '@/config/couple';
import { GradientAvatar } from '@/components/GradientAvatar';
import { haptic } from '@/lib/haptics';
import { requestNickname, type NicknameError } from '@/services/chatService';
import { useProfile } from '@/store/useProfileStore';
import { alpha, palette, shadows } from '@/theme/tokens';

const MAX = 24;
const ERRORS: Record<NicknameError, string> = {
  'bad-nickname': 'Namanya 1–24 huruf ya 🙂',
  'same-nickname': 'Itu sudah nama yang sekarang 😄',
  offline: 'Belum tersambung ke server, coba lagi sebentar 📡',
  'bad-request': 'Ada yang salah, coba lagi ya',
};

/**
 * Lembar "Nama panggilan": pilih nama siapa yang ingin diubah (milikku / pasangan),
 * tulis nama baru, lalu kirim permintaan. Nama baru berlaku setelah pasangan menyetujui.
 */
export function NicknameSheet({ me, visible, onClose }: { me: PartnerId; visible: boolean; onClose: () => void }) {
  const insets = useSafeAreaInsets();
  const mine = useProfile(me);
  const partner = useProfile(partnerOf(me));
  const [target, setTarget] = useState<PartnerId>(me);
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (visible) {
      setTarget(me);
      setName('');
      setError(null);
      setBusy(false);
    }
  }, [visible, me]);

  // Tombol Back Android menutup lembar, bukan keluar dari app
  useEffect(() => {
    if (!visible) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      onClose();
      return true;
    });
    return () => sub.remove();
  }, [visible, onClose]);

  const current = target === me ? mine : partner;
  const canSend = name.trim().length > 0 && name.trim().length <= MAX && !busy;

  const submit = async () => {
    if (!canSend) return;
    setBusy(true);
    setError(null);
    const err = await requestNickname(target, name.trim());
    setBusy(false);
    if (err) {
      haptic.error();
      setError(ERRORS[err]);
      return;
    }
    haptic.success();
    onClose();
  };

  if (!visible) return null;

  // Overlay di jendela yang sama (bukan <Modal>) → animasi keyboard tetap frame-synced
  return (
    <View style={StyleSheet.absoluteFill}>
      <Animated.View
        entering={FadeIn.duration(200)}
        exiting={FadeOut.duration(200)}
        style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(59,63,92,0.28)' }]}
      >
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="Tutup" />
      </Animated.View>

      <KeyboardAvoidingView behavior="padding" style={{ flex: 1, justifyContent: 'flex-end' }} pointerEvents="box-none">
        <Animated.View
          entering={SlideInDown.springify().damping(18)}
          exiting={SlideOutDown.duration(220)}
          className="rounded-t-[36px] bg-cream px-6 pt-3"
          style={[{ paddingBottom: Math.max(insets.bottom, 16) + 12 }, shadows.float]}
        >
          <View className="mb-4 h-1.5 w-12 self-center rounded-full bg-ink-faint/40" />
          <Text className="text-center font-script text-[30px] text-ink">Nama panggilan</Text>
          <Text className="mb-5 text-center font-nunito text-[13px] text-ink-soft">
            Nama baru berlaku setelah {partner.nickname} setuju 💌
          </Text>

          {/* Pilih nama siapa yang diubah */}
          <View className="mb-5 flex-row gap-3">
            {([me, partnerOf(me)] as PartnerId[]).map((id) => {
              const active = target === id;
              const p = id === me ? mine : partner;
              return (
                <Pressable
                  key={id}
                  onPress={() => {
                    haptic.select();
                    setTarget(id);
                    setError(null);
                  }}
                  className={`flex-1 items-center rounded-[24px] border px-3 py-3.5 ${active ? 'border-rose bg-white' : 'border-white bg-white/60'}`}
                  style={active ? shadows.glow(palette.rose, 0.3) : undefined}
                >
                  <GradientAvatar profile={p} size={44} />
                  <Text className="mt-2 font-nunito-bold text-[13px] text-ink">{id === me ? 'Namaku' : `Nama ${p.name}`}</Text>
                  <Text className="font-nunito text-[11.5px] text-ink-soft" numberOfLines={1}>
                    sekarang: {p.nickname}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <View className="flex-row items-center rounded-[22px] border border-white bg-white px-4" style={shadows.soft}>
            <TextInput
              value={name}
              onChangeText={(t) => {
                setName(t.slice(0, MAX));
                setError(null);
              }}
              placeholder={target === me ? 'Ingin dipanggil apa?' : `Mau panggil ${partner.name} apa?`}
              placeholderTextColor={palette.inkFaint}
              autoFocus
              maxLength={MAX}
              returnKeyType="send"
              onSubmitEditing={() => void submit()}
              cursorColor={palette.roseDeep}
              selectionColor={alpha(palette.rose, 0.4)}
              className="flex-1 py-3.5 font-nunito-semibold text-[17px] text-ink"
            />
            <Text className="font-nunito text-[11px] text-ink-faint">
              {name.length}/{MAX}
            </Text>
          </View>
          <Text className="mt-1.5 h-5 font-nunito-semibold text-[12px] text-rose-deep">{error ?? ''}</Text>

          {name.trim() ? (
            <Animated.Text entering={FadeIn} className="mb-3 text-center font-nunito text-[12px] text-ink-soft">
              “{current.nickname}” → <Text className="font-nunito-bold text-rose-deep">“{name.trim()}”</Text>
            </Animated.Text>
          ) : null}

          <Pressable disabled={!canSend} onPress={() => void submit()}>
            <LinearGradient
              colors={['#FFB3C6', '#F48FB1', '#E8618C']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={{ borderRadius: 999, paddingVertical: 15, alignItems: 'center', opacity: canSend ? 1 : 0.45, boxShadow: `0px 10px 24px ${alpha(palette.roseDeep, 0.3)}` }}
            >
              {busy ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text className="font-nunito-black text-[15px] text-white">Kirim permintaan 💌</Text>
              )}
            </LinearGradient>
          </Pressable>
        </Animated.View>
      </KeyboardAvoidingView>
    </View>
  );
}
