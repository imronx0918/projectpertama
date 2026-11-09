import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FlatList, Keyboard, Pressable, Text, TextInput, View, useWindowDimensions, type ListRenderItem } from 'react-native';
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

import { partnerOf, type PartnerId } from '@/config/couple';
import { emoteByKey, type EmoteKey } from '@/config/emotes';
import { EmoteTray } from '@/components/EmoteTray';
import { FloatingHearts, type FloatingHeartsHandle } from '@/components/FloatingHearts';
import { NicknameSheet } from '@/components/NicknameSheet';
import { ScreenGlow, type ScreenGlowHandle } from '@/components/ScreenGlow';
import { GradientAvatar } from '@/components/GradientAvatar';
import { MessageBubble } from '@/components/MessageBubble';
import { MissYouButton } from '@/components/MissYouButton';
import { TypingIndicator } from '@/components/TypingIndicator';
import { useChatSync } from '@/hooks/useChatSync';
import { usePartnerTyping } from '@/hooks/usePartnerTyping';
import { formatDay, isSameDay } from '@/lib/format';
import { emoteHaptic, haptic } from '@/lib/haptics';
import { respondNickname, sendEmote, sendImage, sendText, setTyping } from '@/services/chatService';
import { startCall } from '@/services/callManager';
import { useAuthStore } from '@/store/useAuthStore';
import { useChatStore } from '@/store/useChatStore';
import { useProfile } from '@/store/useProfileStore';
import { alpha, gradients, motion, palette, shadows } from '@/theme/tokens';
import type { Message, ReadState } from '@/types/chat';

const HEADER_HEIGHT = 72;
const MISS_YOU_COOLDOWN_MS = 1500;
const EMOTE_COOLDOWN_MS = 800;
/** Pesan "bubble" biasa; tipe lain (emote, kartu nama) tampil sebagai kartu di tengah */
const isBubble = (m?: Message) => m?.type === 'text' || m?.type === 'image';
const BLUR_METHOD = 'dimezisBlurView' as const; // blur asli di Android (bukan sekadar transparan)

// ════════════════════════════════════════════════════════════════════
//  ChatScreen
// ════════════════════════════════════════════════════════════════════

export default function ChatScreen() {
  const me = useAuthStore((s) => s.me) as PartnerId;
  const partner = useProfile(partnerOf(me));
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const [trayOpen, setTrayOpen] = useState(false);
  const [nicknameOpen, setNicknameOpen] = useState(false);

  useChatSync(me);
  const partnerTyping = usePartnerTyping();
  const messages = useChatStore((s) => s.messages);
  const outbox = useChatStore((s) => s.outbox);
  const partnerLastReadAt = useChatStore((s) => s.partnerLastReadAt);

  const heartsRef = useRef<FloatingHeartsHandle>(null);
  const glowRef = useRef<ScreenGlowHandle>(null);
  const mountedAt = useRef(Date.now()).current;
  const lastSent = useRef(0);
  const seenEmotes = useRef(new Set<string>());
  const nicknameStatus = useRef(new Map<string, string | undefined>());

  // ── Data list: outbox (upload foto) + pesan server, terbaru di index 0 ──
  const data = useMemo(() => {
    const serverIds = new Set(messages.map((m) => m.id));
    const local = outbox.filter((m) => !serverIds.has(m.id));
    return [...local, ...messages].sort((a, b) => b.createdAt - a.createdAt);
  }, [messages, outbox]);

  // Pesan saya paling baru yang sudah dibaca → satu label "Dibaca 💗" saja, tidak berisik
  const lastReadMineId = useMemo(
    () => data.find((m) => m.senderId === me && isBubble(m) && !m.pending && m.createdAt <= partnerLastReadAt)?.id,
    [data, me, partnerLastReadAt],
  );

  // ── Emote: getaran + partikel + efek layar ──
  const playEmote = useCallback(
    (key: EmoteKey, fromButton: boolean) => {
      const e = emoteByKey(key);
      emoteHaptic(key);
      heartsRef.current?.burst({
        count: e.count,
        glyphs: e.glyphs,
        colors: e.colors,
        direction: e.direction,
        // Dikirim sendiri → memancar dari tombol hati; diterima → dari bawah tengah layar
        originX: fromButton ? width - 38 : width / 2,
        originY: fromButton ? height - insets.bottom - 40 : height - 40,
        spread: fromButton ? width * 0.9 : width,
      });
      if (e.glow) glowRef.current?.play(e.glow.colors, e.glow.mode);
    },
    [width, height, insets.bottom],
  );

  const sendEmoteThrottled = useCallback(
    (key: EmoteKey, cooldown: number) => {
      playEmote(key, true);
      const now = Date.now();
      if (now - lastSent.current < cooldown) return; // spam lokal boleh, kiriman ke server dibatasi
      lastSent.current = now;
      sendEmote(me, key);
    },
    [me, playEmote],
  );

  const onMissYou = useCallback(() => sendEmoteThrottled('love', MISS_YOU_COOLDOWN_MS), [sendEmoteThrottled]);
  const onPickEmote = useCallback(
    (key: EmoteKey) => {
      setTrayOpen(false);
      sendEmoteThrottled(key, EMOTE_COOLDOWN_MS);
    },
    [sendEmoteThrottled],
  );
  const openTray = useCallback(() => {
    Keyboard.dismiss();
    haptic.press();
    setTrayOpen(true);
  }, []);

  // Emote dari pasangan → HP kita ikut bergetar & menampilkan efeknya 💞
  useEffect(() => {
    const incoming = data.find((m) => (m.type === 'love' || m.type === 'emote') && m.senderId !== me);
    if (!incoming || seenEmotes.current.has(incoming.id)) return;
    seenEmotes.current.add(incoming.id);
    if (incoming.createdAt < mountedAt) return; // dari cache / riwayat, jangan diputar ulang
    playEmote(incoming.type === 'love' ? 'love' : (emoteByKey(incoming.meta?.emote).key), false);
  }, [data, me, mountedAt, playEmote]);

  // Permintaan nama disetujui → rayakan di kedua HP 🎉
  const celebrate = useCallback(() => {
    haptic.success();
    heartsRef.current?.burst({ count: 28, glyphs: ['🎉', '💗', '✨', '🥰'], originX: width / 2, originY: height - 60, spread: width });
  }, [width, height]);

  useEffect(() => {
    for (const m of data) {
      if (m.type !== 'nickname') continue;
      const prev = nicknameStatus.current.get(m.id);
      if (prev === 'pending' && m.meta?.status === 'approved') celebrate();
      nicknameStatus.current.set(m.id, m.meta?.status);
    }
  }, [data, celebrate]);

  const onRespondNickname = useCallback(async (id: string, approve: boolean) => {
    const ok = await respondNickname(id, approve);
    if (!ok) haptic.error();
    return ok;
  }, []);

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
            isTail={!newer || newer.senderId !== item.senderId || !isBubble(newer)}
            fresh={item.createdAt > mountedAt}
            showReadLabel={item.id === lastReadMineId}
            onRespondNickname={onRespondNickname}
          />
        </View>
      );
    },
    [data, me, partnerLastReadAt, mountedAt, lastReadMineId, onRespondNickname],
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

        <Composer me={me} partnerNickname={partner.nickname} onMissYou={onMissYou} onOpenEmotes={openTray} />
      </KeyboardAvoidingView>

      <ChatHeader me={me} typing={partnerTyping} topInset={insets.top} onOpenNickname={() => setNicknameOpen(true)} />

      <EmoteTray
        visible={trayOpen}
        bottom={Math.max(insets.bottom, 12) + 72}
        onPick={onPickEmote}
        onClose={() => setTrayOpen(false)}
      />

      {/* Paling atas: efek layar & partikel, tidak menangkap sentuhan */}
      <ScreenGlow ref={glowRef} />
      <FloatingHearts ref={heartsRef} />

      <NicknameSheet me={me} visible={nicknameOpen} onClose={() => setNicknameOpen(false)} />
    </View>
  );
}

// ════════════════════════════════════════════════════════════════════
//  Header kaca (glassmorphism) — melayang, konten chat lewat di baliknya
// ════════════════════════════════════════════════════════════════════

function ChatHeader({ me, typing, topInset, onOpenNickname }: { me: PartnerId; typing: boolean; topInset: number; onOpenNickname: () => void }) {
  const partner = useProfile(partnerOf(me));

  return (
    <View pointerEvents="box-none" className="absolute left-0 right-0 top-0 px-3" style={{ paddingTop: topInset + 6 }}>
      <View className="overflow-hidden rounded-[28px] border border-white/70" style={[shadows.float, { height: HEADER_HEIGHT }]}>
        <BlurView intensity={45} tint="light" experimentalBlurMethod={BLUR_METHOD} style={{ flex: 1 }}>
          <View className="flex-1 flex-row items-center bg-white/45 px-3">
            {/* Ketuk avatar / nama → atur nama panggilan */}
            <Pressable
              onPress={() => {
                haptic.tap();
                onOpenNickname();
              }}
              accessibilityRole="button"
              accessibilityLabel="Atur nama panggilan"
              className="flex-1 flex-row items-center"
            >
            <GradientAvatar profile={partner} size={48} online={typing ? true : undefined} />

            <View className="ml-3 flex-1">
              <View className="flex-row items-center">
                <Text className="shrink font-script text-[24px] leading-[28px] text-ink" numberOfLines={1}>
                  {partner.nickname}
                </Text>
                <Ionicons name="create-outline" size={13} color={palette.inkFaint} style={{ marginLeft: 5 }} />
              </View>
              {typing ? (
                <Animated.Text entering={FadeIn} className="font-nunito-semibold text-[12px] text-rose-deep">
                  sedang mengetik…
                </Animated.Text>
              ) : (
                <Text className="font-nunito text-[12px] text-ink-soft">♡ selalu di sini untukmu</Text>
              )}
            </View>
            </Pressable>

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

function Composer({ me, partnerNickname, onMissYou, onOpenEmotes }: { me: PartnerId; partnerNickname: string; onMissYou: () => void; onOpenEmotes: () => void }) {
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
      {/* Ketuk = kangen 💗 · Tekan lama = pilih emote lain */}
      <MissYouButton onPress={onMissYou} onLongPress={onOpenEmotes} size={52} style={{ marginLeft: 8, marginBottom: 2 }} />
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
