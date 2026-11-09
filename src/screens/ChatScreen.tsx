import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FlatList, Pressable, Text, TextInput, View, useWindowDimensions, type ListRenderItem } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { KeyboardAvoidingView, useReanimatedKeyboardAnimation } from 'react-native-keyboard-controller';
import Animated, {
  FadeIn,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';

import { PROFILES, partnerOf, type PartnerId } from '@/config/couple';
import { FloatingHearts, type FloatingHeartsHandle } from '@/components/FloatingHearts';
import { GradientAvatar } from '@/components/GradientAvatar';
import { MessageBubble } from '@/components/MessageBubble';
import { MissYouButton } from '@/components/MissYouButton';
import { TypingIndicator } from '@/components/TypingIndicator';
import { useChatSync } from '@/hooks/useChatSync';
import { usePartnerTyping } from '@/hooks/usePartnerTyping';
import { formatDay, isSameDay } from '@/lib/format';
import { haptic } from '@/lib/haptics';
import { sendImage, sendLove, sendText, setTyping } from '@/services/chatService';
import { startCall } from '@/services/callManager';
import { useAuthStore } from '@/store/useAuthStore';
import { useChatStore } from '@/store/useChatStore';
import { alpha, gradients, motion, palette, shadows } from '@/theme/tokens';
import type { Message, ReadState } from '@/types/chat';

const HEADER_HEIGHT = 72;
const MISS_YOU_COOLDOWN_MS = 1500;
const BLUR_METHOD = 'dimezisBlurView' as const; // blur asli di Android (bukan sekadar transparan)

// ════════════════════════════════════════════════════════════════════
//  ChatScreen
// ════════════════════════════════════════════════════════════════════

export default function ChatScreen() {
  const me = useAuthStore((s) => s.me) as PartnerId;
  const partner = PROFILES[partnerOf(me)];
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();

  useChatSync(me);
  const partnerTyping = usePartnerTyping();
  const messages = useChatStore((s) => s.messages);
  const outbox = useChatStore((s) => s.outbox);
  const partnerLastReadAt = useChatStore((s) => s.partnerLastReadAt);

  const heartsRef = useRef<FloatingHeartsHandle>(null);
  const mountedAt = useRef(Date.now()).current;
  const lastMissYou = useRef(0);
  const seenLove = useRef(new Set<string>());

  // ── Data list: outbox (upload foto) + pesan server, terbaru di index 0 ──
  const data = useMemo(() => {
    const serverIds = new Set(messages.map((m) => m.id));
    const local = outbox.filter((m) => !serverIds.has(m.id));
    return [...local, ...messages].sort((a, b) => b.createdAt - a.createdAt);
  }, [messages, outbox]);

  // Pesan saya paling baru yang sudah dibaca → satu label "Dibaca 💗" saja, tidak berisik
  const lastReadMineId = useMemo(
    () => data.find((m) => m.senderId === me && m.type !== 'love' && !m.pending && m.createdAt <= partnerLastReadAt)?.id,
    [data, me, partnerLastReadAt],
  );

  // ── Ledakan hati ──
  const burstFromButton = useCallback(() => {
    heartsRef.current?.burst({
      count: 30,
      originX: width - 38,
      originY: height - insets.bottom - 40,
      spread: width * 0.9,
    });
  }, [width, height, insets.bottom]);

  const onMissYou = useCallback(() => {
    const now = Date.now();
    haptic.heartbeat();
    burstFromButton();
    if (now - lastMissYou.current < MISS_YOU_COOLDOWN_MS) return; // spam lokal boleh, kirim ke server dibatasi
    lastMissYou.current = now;
    sendLove(me);
  }, [burstFromButton, me]);

  // Saat pasangan menekan "Miss You", HP kita ikut bergetar & hujan hati 💞
  useEffect(() => {
    const incoming = data.find((m) => m.type === 'love' && m.senderId !== me);
    if (!incoming || seenLove.current.has(incoming.id)) return;
    seenLove.current.add(incoming.id);
    if (incoming.createdAt < mountedAt) return; // dari cache / riwayat, jangan diputar ulang
    haptic.heartbeat();
    heartsRef.current?.burst({ count: 36, originX: width / 2, originY: height - 40, spread: width });
  }, [data, me, mountedAt, width, height]);

  const renderItem = useCallback<ListRenderItem<Message>>(
    ({ item, index }) => {
      const newer = data[index - 1];
      const older = data[index + 1];
      const isMine = item.senderId === me;
      const readState: ReadState = item.pending
        ? 'pending'
        : item.createdAt <= partnerLastReadAt
          ? 'read'
          : 'sent';
      const showDay = !older || !isSameDay(older.createdAt, item.createdAt);

      return (
        <View>
          {showDay && <DaySeparator ms={item.createdAt} />}
          <MessageBubble
            message={item}
            isMine={isMine}
            readState={readState}
            isTail={!newer || newer.senderId !== item.senderId || newer.type === 'love'}
            fresh={item.createdAt > mountedAt}
            showReadLabel={item.id === lastReadMineId}
          />
        </View>
      );
    },
    [data, me, partnerLastReadAt, mountedAt, lastReadMineId],
  );

  const headerSpace = insets.top + HEADER_HEIGHT + 20;

  return (
    <View className="flex-1 bg-cream">
      <LinearGradient colors={gradients.chatBackdrop} style={{ position: 'absolute', inset: 0 }} />

      <KeyboardAvoidingView behavior="padding" style={{ flex: 1 }}>
        <FlatList
          data={data}
          inverted
          keyExtractor={(m) => m.id}
          renderItem={renderItem}
          // inverted → paddingTop = bawah layar, paddingBottom = atas layar (di balik header kaca)
          contentContainerStyle={{ paddingTop: 12, paddingBottom: headerSpace }}
          ListHeaderComponent={partnerTyping ? <TypingIndicator profile={partner} /> : null}
          keyboardDismissMode="on-drag"
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          initialNumToRender={18}
          maxToRenderPerBatch={12}
          windowSize={11}
        />

        {data.length === 0 && <EmptyState nickname={partner.nickname} />}

        <Composer me={me} partnerNickname={partner.nickname} onMissYou={onMissYou} />
      </KeyboardAvoidingView>

      <ChatHeader me={me} typing={partnerTyping} topInset={insets.top} />

      {/* Paling atas: hati melayang di atas segalanya, tidak menangkap sentuhan */}
      <FloatingHearts ref={heartsRef} />
    </View>
  );
}

// ════════════════════════════════════════════════════════════════════
//  Header kaca (glassmorphism) — melayang, konten chat lewat di baliknya
// ════════════════════════════════════════════════════════════════════

function ChatHeader({ me, typing, topInset }: { me: PartnerId; typing: boolean; topInset: number }) {
  const partner = PROFILES[partnerOf(me)];

  return (
    <View pointerEvents="box-none" className="absolute left-0 right-0 top-0 px-3" style={{ paddingTop: topInset + 6 }}>
      <View className="overflow-hidden rounded-[28px] border border-white/70" style={[shadows.float, { height: HEADER_HEIGHT }]}>
        <BlurView intensity={45} tint="light" experimentalBlurMethod={BLUR_METHOD} style={{ flex: 1 }}>
          <View className="flex-1 flex-row items-center bg-white/45 px-3">
            <GradientAvatar profile={partner} size={48} online={typing ? true : undefined} />

            <View className="ml-3 flex-1">
              <Text className="font-script text-[24px] leading-[28px] text-ink" numberOfLines={1}>
                {partner.nickname}
              </Text>
              {typing ? (
                <Animated.Text entering={FadeIn} className="font-nunito-semibold text-[12px] text-rose-deep">
                  sedang mengetik…
                </Animated.Text>
              ) : (
                <Text className="font-nunito text-[12px] text-ink-soft">♡ selalu di sini untukmu</Text>
              )}
            </View>

            <HeaderAction icon="call" label="Telepon suara" onPress={() => void startCall('voice')} />
            <HeaderAction icon="videocam" label="Video call" onPress={() => void startCall('video')} accent />
          </View>
        </BlurView>
      </View>
    </View>
  );
}

function HeaderAction({ icon, label, onPress, accent }: { icon: keyof typeof Ionicons.glyphMap; label: string; onPress: () => void; accent?: boolean }) {
  const scale = useSharedValue(1);
  const style = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={6}
      onPressIn={() => (scale.value = withSpring(0.88, motion.spring))}
      onPressOut={() => (scale.value = withSpring(1, motion.spring))}
      onPress={() => {
        haptic.tap();
        onPress();
      }}
    >
      <Animated.View
        style={[style, accent ? shadows.glow(palette.rose, 0.35) : undefined]}
        className={`ml-2 h-11 w-11 items-center justify-center rounded-full ${accent ? 'bg-blush' : 'bg-white/80'}`}
      >
        <Ionicons name={icon} size={20} color={accent ? palette.roseDeep : palette.ink} />
      </Animated.View>
    </Pressable>
  );
}

// ════════════════════════════════════════════════════════════════════
//  Composer — pill kaca melayang, ikut naik mulus bersama keyboard
// ════════════════════════════════════════════════════════════════════

function Composer({ me, partnerNickname, onMissYou }: { me: PartnerId; partnerNickname: string; onMissYou: () => void }) {
  const insets = useSafeAreaInsets();
  const [text, setText] = useState('');
  const typingState = useRef<{ lastSent: number; idle: ReturnType<typeof setTimeout> | null }>({ lastSent: 0, idle: null });

  // Progress keyboard (0 → 1) dari react-native-keyboard-controller, frame-by-frame di UI thread.
  // Saat keyboard terbuka, jarak gesture-bar tidak perlu lagi → padding bawah menyusut mulus.
  const { progress } = useReanimatedKeyboardAnimation();
  const bottomPad = Math.max(insets.bottom, 12);
  const padStyle = useAnimatedStyle(() => ({
    paddingBottom: interpolate(progress.value, [0, 1], [bottomPad, 10]),
  }));

  const canSend = text.trim().length > 0;
  const sendScale = useSharedValue(0.85);
  useEffect(() => {
    sendScale.value = withSpring(canSend ? 1 : 0.85, motion.spring);
  }, [canSend, sendScale]);
  const sendStyle = useAnimatedStyle(() => ({
    opacity: interpolate(sendScale.value, [0.85, 1], [0.45, 1]),
    transform: [{ scale: sendScale.value }, { rotate: `${interpolate(sendScale.value, [0.85, 1], [-20, 0])}deg` }],
  }));

  useEffect(() => () => {
    if (typingState.current.idle) clearTimeout(typingState.current.idle);
  }, []);

  const onChangeText = (value: string) => {
    setText(value);
    const st = typingState.current;
    const now = Date.now();
    // Throttle: kirim "sedang mengetik" maksimal sekali tiap 3 detik
    if (value.trim() && now - st.lastSent > 3000) {
      st.lastSent = now;
      void setTyping(me, true);
    }
    if (st.idle) clearTimeout(st.idle);
    st.idle = setTimeout(() => {
      st.lastSent = 0;
      void setTyping(me, false);
    }, 2500);
  };

  const onSend = () => {
    const body = text.trim();
    if (!body) return;
    haptic.tap();
    sendText(me, body);
    setText('');
    typingState.current.lastSent = 0;
    void setTyping(me, false);
  };

  const onPickImage = async () => {
    haptic.select();
    const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.72 });
    const asset = res.assets?.[0];
    if (res.canceled || !asset) return;
    void sendImage(me, { uri: asset.uri, width: asset.width, height: asset.height, mimeType: asset.mimeType });
  };

  return (
    <Animated.View style={padStyle} className="flex-row items-end px-3 pt-2">
      <View className="flex-1 overflow-hidden rounded-[30px] border border-white/80" style={shadows.float}>
        <BlurView intensity={50} tint="light" experimentalBlurMethod={BLUR_METHOD}>
          <View className="flex-row items-end bg-white/55 px-1.5 py-1.5">
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Kirim foto"
              onPress={onPickImage}
              className="h-11 w-11 items-center justify-center rounded-full bg-lavender"
            >
              <Ionicons name="image-outline" size={21} color={palette.inkSoft} />
            </Pressable>

            <TextInput
              value={text}
              onChangeText={onChangeText}
              placeholder={`Tulis sesuatu untuk ${partnerNickname}…`}
              placeholderTextColor={palette.inkFaint}
              multiline
              cursorColor={palette.roseDeep}
              selectionColor={alpha(palette.rose, 0.4)}
              className="flex-1 px-3 font-nunito text-[16px] text-ink"
              style={{ maxHeight: 120, minHeight: 44, paddingTop: 11, paddingBottom: 11 }}
            />

            <Pressable accessibilityRole="button" accessibilityLabel="Kirim" onPress={onSend} disabled={!canSend}>
              <Animated.View style={[sendStyle, shadows.glow(palette.roseDeep, 0.4), { borderRadius: 22 }]}>
                <LinearGradient
                  colors={gradients.love}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={{ width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' }}
                >
                  <Ionicons name="paper-plane" size={19} color="#FFFFFF" style={{ marginLeft: -2 }} />
                </LinearGradient>
              </Animated.View>
            </Pressable>
          </View>
        </BlurView>
      </View>

      {/* Tombol Miss You di pojok kanan bawah, sejajar bar ketik → tidak menutupi pesan */}
      <MissYouButton onPress={onMissYou} size={52} style={{ marginLeft: 8, marginBottom: 2 }} />
    </Animated.View>
  );
}

// ════════════════════════════════════════════════════════════════════
//  Pelengkap kecil
// ════════════════════════════════════════════════════════════════════

function DaySeparator({ ms }: { ms: number }) {
  return (
    <View className="my-4 items-center">
      <View className="rounded-full border border-white bg-white/70 px-3.5 py-1" style={shadows.soft}>
        <Text className="font-nunito-bold text-[11px] tracking-wider text-ink-soft">{formatDay(ms)}</Text>
      </View>
    </View>
  );
}

function EmptyState({ nickname }: { nickname: string }) {
  return (
    <Animated.View entering={FadeIn.duration(500)} pointerEvents="none" className="absolute inset-0 items-center justify-center px-10">
      <Text className="text-[44px]">💌</Text>
      <Text className="mt-3 text-center font-script text-[28px] text-ink">Halaman pertama kita</Text>
      <Text className="mt-2 text-center font-nunito text-[14px] leading-5 text-ink-soft">
        Sapa {nickname} duluan, atau tekan tombol hati kalau lagi kangen.
      </Text>
    </Animated.View>
  );
}
