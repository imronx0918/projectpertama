import React, { memo, useState } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { withSpring, withTiming, type EntryAnimationsValues } from 'react-native-reanimated';
import { PROFILES, partnerOf } from '@/config/couple';
import { emoteByKey } from '@/config/emotes';
import { useProfile } from '@/store/useProfileStore';
import { mediaSource } from '@/lib/api';
import { formatTime } from '@/lib/format';
import { alpha, palette } from '@/theme/tokens';
import type { Message, ReadState } from '@/types/chat';

interface Props {
  message: Message;
  isMine: boolean;
  readState: ReadState;
  /** Bubble terakhir dari rangkaian pengirim yang sama → tampilkan "ekor" */
  isTail: boolean;
  /** Pesan baru (bukan dari cache) → animasi masuk */
  fresh: boolean;
  /** Tampilkan label "Dibaca" di bawah bubble ini */
  showReadLabel: boolean;
  /** Kartu permintaan nama: pasangan menekan Setuju / Nanti dulu */
  onRespondNickname?: (id: string, approve: boolean) => Promise<boolean>;
}

/**
 * Animasi masuk custom: opacity + scale pegas dari titik pengirim.
 * Sengaja tidak memakai translateY karena FlatList `inverted` membalik sumbu Y.
 */
const bubbleEntering = (_v: EntryAnimationsValues) => {
  'worklet';
  return {
    initialValues: { opacity: 0, transform: [{ scale: 0.86 }] },
    animations: {
      opacity: withTiming(1, { duration: 200 }),
      transform: [{ scale: withSpring(1, { damping: 13, stiffness: 190, mass: 0.8 }) }],
    },
  };
};

function ReadIcon({ state, color }: { state: ReadState; color: string }) {
  if (state === 'pending') return <Ionicons name="time-outline" size={12} color={color} />;
  return (
    <Ionicons
      name={state === 'read' ? 'checkmark-done' : 'checkmark'}
      size={14}
      color={state === 'read' ? palette.roseDeep : color}
    />
  );
}

/** Kartu emote (termasuk "kangen") di tengah chat, warnanya mengikuti jenis emote. */
function EmoteBubble({ message, isMine }: { message: Message; isMine: boolean }) {
  const emote = emoteByKey(message.type === 'love' ? 'love' : message.meta?.emote);
  const sender = useProfile(message.senderId);
  const partner = useProfile(partnerOf(message.senderId));
  return (
    <View className="my-3 items-center px-6">
      <LinearGradient
        colors={emote.card}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{ borderRadius: 999, paddingHorizontal: 16, paddingVertical: 9, flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: alpha(emote.accent, 0.25), boxShadow: `0px 8px 22px ${alpha(emote.accent, 0.22)}` }}
      >
        <Text style={{ fontSize: 17 }}>{emote.emoji}</Text>
        <Text className="ml-2 shrink font-nunito-bold text-[13px]" style={{ color: emote.accent }}>
          {isMine ? emote.mine(partner.nickname) : emote.theirs(sender.nickname)}
        </Text>
        <Text className="ml-2 font-nunito text-[10px] text-ink-faint">{formatTime(message.createdAt)}</Text>
      </LinearGradient>
    </View>
  );
}

/** Kartu permintaan ganti nama panggilan. Hanya pasangan si peminta yang bisa memutuskan. */
function NicknameCard({ message, isMine, onRespond }: { message: Message; isMine: boolean; onRespond?: Props['onRespondNickname'] }) {
  const sender = useProfile(message.senderId);
  const partner = useProfile(partnerOf(message.senderId));
  const meta = message.meta ?? {};
  const [busy, setBusy] = useState(false);
  const selfRename = meta.target === message.senderId;
  const status = meta.status ?? 'pending';

  const headline = selfRename
    ? isMine
      ? `Kamu ingin dipanggil`
      : `${sender.nickname} ingin dipanggil`
    : isMine
      ? `Kamu ingin memanggil ${partner.nickname}`
      : `${sender.nickname} ingin memanggilmu`;

  const decide = async (approve: boolean) => {
    if (!onRespond || busy) return;
    setBusy(true);
    const ok = await onRespond(message.id, approve);
    if (!ok) setBusy(false);
  };

  return (
    <View className="my-3 items-center px-8">
      <LinearGradient
        colors={['#FFFFFF', '#FFF3F7']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{ borderRadius: 28, paddingHorizontal: 20, paddingVertical: 16, alignItems: 'center', alignSelf: 'stretch', borderWidth: 1, borderColor: 'rgba(244,143,177,0.3)', boxShadow: `0px 12px 30px ${alpha(palette.rose, 0.18)}` }}
      >
        <Text className="text-[22px]">💌</Text>
        <Text className="mt-1 text-center font-nunito-semibold text-[13px] text-ink-soft">{headline}</Text>
        <Text className="mt-0.5 text-center font-script text-[28px] leading-[34px] text-rose-deep">“{meta.nickname}”</Text>
        {meta.previous ? (
          <Text className="font-nunito text-[11px] text-ink-faint">sebelumnya: {meta.previous}</Text>
        ) : null}

        {status === 'pending' && !isMine && (
          <View className="mt-3.5 flex-row gap-2.5">
            <Pressable
              disabled={busy}
              onPress={() => void decide(false)}
              className="rounded-full border border-ink-faint/40 bg-white px-4 py-2"
            >
              <Text className="font-nunito-bold text-[13px] text-ink-soft">Nanti dulu</Text>
            </Pressable>
            <Pressable disabled={busy} onPress={() => void decide(true)}>
              <LinearGradient
                colors={['#FFB3C6', '#E8618C']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={{ borderRadius: 999, paddingHorizontal: 18, paddingVertical: 9, flexDirection: 'row', alignItems: 'center', opacity: busy ? 0.6 : 1, boxShadow: `0px 6px 16px ${alpha(palette.roseDeep, 0.35)}` }}
              >
                {busy ? <ActivityIndicator size="small" color="#fff" /> : <Ionicons name="heart" size={14} color="#fff" />}
                <Text className="ml-1.5 font-nunito-bold text-[13px] text-white">Setuju</Text>
              </LinearGradient>
            </Pressable>
          </View>
        )}

        <Text
          className="mt-3 font-nunito-bold text-[11.5px]"
          style={{ color: status === 'approved' ? palette.mintDeep : status === 'rejected' ? palette.inkSoft : palette.roseDeep }}
        >
          {status === 'approved'
            ? '🎉 Disetujui — nama baru sudah dipakai'
            : status === 'rejected'
              ? '🙈 Belum disetujui'
              : isMine
                ? '⏳ Menunggu persetujuan…'
                : 'Ketuk “Setuju” kalau kamu suka 🥰'}
        </Text>
      </LinearGradient>
    </View>
  );
}

function BubbleBase({ message, isMine, readState, isTail, fresh, showReadLabel, onRespondNickname }: Props) {
  if (message.type === 'love' || message.type === 'emote') return <EmoteBubble message={message} isMine={isMine} />;
  if (message.type === 'nickname') return <NicknameCard message={message} isMine={isMine} onRespond={onRespondNickname} />;

  const sender = PROFILES[message.senderId];
  const metaColor = alpha(sender.bubbleText, 0.55);
  // Ekor bubble: sudut yang mengarah ke pengirim dibuat lebih tajam
  const tail = isTail ? (isMine ? 'rounded-br-md' : 'rounded-bl-md') : '';

  return (
    <Animated.View
      entering={fresh ? bubbleEntering : undefined}
      className={`px-4 ${isMine ? 'items-end' : 'items-start'} ${isTail ? 'mb-2.5' : 'mb-1'}`}
    >
      {message.type === 'image' ? (
        <ImageBubble message={message} isMine={isMine} readState={readState} tailClass={tail} />
      ) : (
        <View
          className={`max-w-[78%] rounded-3xl px-4 pb-2 pt-2.5 ${tail}`}
          style={{ backgroundColor: sender.bubble, boxShadow: `0px 6px 16px ${alpha(sender.bubble, 0.55)}` }}
        >
          <Text className="font-nunito text-[15.5px] leading-[22px]" style={{ color: sender.bubbleText }}>
            {message.text}
          </Text>
          <View className="mt-0.5 flex-row items-center justify-end gap-1">
            <Text className="font-nunito-semibold text-[10.5px]" style={{ color: metaColor }}>
              {formatTime(message.createdAt)}
            </Text>
            {isMine && <ReadIcon state={readState} color={metaColor} />}
          </View>
        </View>
      )}

      {showReadLabel && (
        <Text className="mr-1 mt-1 font-nunito-semibold text-[10.5px] text-rose-deep/80">Dibaca 💗</Text>
      )}
    </Animated.View>
  );
}

function ImageBubble({ message, isMine, readState, tailClass }: { message: Message; isMine: boolean; readState: ReadState; tailClass: string }) {
  const W = 232;
  const ratio = Math.min(1.5, Math.max(0.65, (message.height ?? 1) / (message.width ?? 1)));
  const uploading = !!message.localUri && !message.failed;

  return (
    // Bingkai putih tebal ala polaroid — terasa seperti foto kenangan, bukan lampiran file
    <View className={`rounded-3xl bg-white p-1.5 ${tailClass}`} style={{ boxShadow: '0px 10px 26px rgba(59,63,92,0.12)' }}>
      <Image
        source={mediaSource(message.imageUrl) ?? { uri: message.localUri }}
        placeholder={message.localUri ? { uri: message.localUri } : undefined}
        style={{ width: W, height: W * ratio, borderRadius: 20 }}
        contentFit="cover"
        transition={250}
      />
      {(uploading || message.failed) && (
        <View className="absolute inset-1.5 items-center justify-center rounded-[20px] bg-white/40">
          {message.failed ? (
            <Ionicons name="alert-circle" size={32} color={palette.coral} />
          ) : (
            <ActivityIndicator color={palette.roseDeep} />
          )}
        </View>
      )}
      <View className="absolute bottom-3 right-3 flex-row items-center gap-1 rounded-full bg-black/30 px-2 py-0.5">
        <Text className="font-nunito-semibold text-[10px] text-white">{formatTime(message.createdAt)}</Text>
        {isMine && <ReadIcon state={readState} color="#FFFFFF" />}
      </View>
    </View>
  );
}

export const MessageBubble = memo(BubbleBase);
