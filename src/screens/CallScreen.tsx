import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { RTCView, type MediaStream } from 'react-native-webrtc';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  FadeIn,
  FadeInDown,
  FadeInUp,
  FadeOut,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { partnerOf, type PartnerId, type Profile } from '@/config/couple';
import { useProfile } from '@/store/useProfileStore';
import { BreathingGradient } from '@/components/BreathingGradient';
import { GlowButton } from '@/components/GlowButton';
import { GradientAvatar } from '@/components/GradientAvatar';
import { HeartbeatRings } from '@/components/HeartbeatRings';
import { useCallTimer } from '@/hooks/useCallTimer';
import { haptic } from '@/lib/haptics';
import {
  acceptCall,
  flipCamera,
  hangUp,
  rejectCall,
  toggleCamera,
  toggleMic,
  toggleSpeaker,
} from '@/services/callManager';
import { useAuthStore } from '@/store/useAuthStore';
import { useCallStore, type CallStatus, type EndReason } from '@/store/useCallStore';
import { gradients, motion, palette, shadows } from '@/theme/tokens';

const CONTROLS_AUTOHIDE_MS = 4500;
const BLUR_METHOD = 'dimezisBlurView' as const;

const END_COPY: Record<EndReason, string> = {
  ended: 'Panggilan selesai — sampai ketemu lagi 🤍',
  rejected: 'Dia lagi belum bisa angkat 🥺',
  missed: 'Belum terangkat, coba lagi sebentar ya',
  failed: 'Sinyalnya lagi manja, coba sambung ulang 💫',
  busy: 'Dia sedang di panggilan lain',
};

// ════════════════════════════════════════════════════════════════════
//  CallScreen — overlay full-screen, dirender App saat status ≠ idle
// ════════════════════════════════════════════════════════════════════

export default function CallScreen() {
  const me = useAuthStore((s) => s.me) as PartnerId;
  const partner = useProfile(partnerOf(me));
  const mine = useProfile(me);
  const insets = useSafeAreaInsets();

  const status = useCallStore((s) => s.status);
  const kind = useCallStore((s) => s.kind);
  const localStream = useCallStore((s) => s.localStream);
  const remoteStream = useCallStore((s) => s.remoteStream);
  const camOn = useCallStore((s) => s.camOn);
  const reconnecting = useCallStore((s) => s.reconnecting);

  const isVideo = kind === 'video';
  const liveVideo = isVideo && status === 'connected' && !!remoteStream;
  const outgoingPreview = isVideo && status === 'outgoing' && !!localStream && camOn;

  // ── Kontrol auto-hide saat video berjalan (tap layar untuk memunculkan) ──
  const [controlsVisible, setControlsVisible] = useState(true);
  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const controlsOpacity = useSharedValue(1);

  const showControls = useCallback(() => {
    setControlsVisible(true);
    controlsOpacity.value = withTiming(1, { duration: 220 });
    if (hideTimer.current) clearTimeout(hideTimer.current);
    if (liveVideo) {
      hideTimer.current = setTimeout(() => {
        controlsOpacity.value = withTiming(0, { duration: 400 });
        setControlsVisible(false);
      }, CONTROLS_AUTOHIDE_MS);
    }
  }, [liveVideo, controlsOpacity]);

  useEffect(() => {
    showControls();
    return () => {
      if (hideTimer.current) clearTimeout(hideTimer.current);
    };
  }, [showControls]);

  const controlsStyle = useAnimatedStyle(() => ({ opacity: controlsOpacity.value }));

  return (
    <Animated.View entering={FadeIn.duration(380)} exiting={FadeOut.duration(420)} style={[StyleSheet.absoluteFill, { zIndex: 50 }]}>
      <StatusBar style={liveVideo || outgoingPreview ? 'light' : 'dark'} />

      {/* ── Lapisan 1: background bernapas (selalu ada, jadi transisi ke video terasa lembut) ── */}
      <BreathingGradient />

      {/* ── Lapisan 2: video ── */}
      {outgoingPreview && (
        <Animated.View entering={FadeIn.duration(600)} style={StyleSheet.absoluteFill}>
          <RTCView streamURL={localStream!.toURL()} objectFit="cover" mirror style={StyleSheet.absoluteFill} zOrder={0} />
          {/* Tirai pastel di atas preview → kamera sendiri terasa "dreamy", bukan cermin dingin */}
          <LinearGradient colors={['rgba(205,180,219,0.55)', 'rgba(255,209,220,0.35)', 'rgba(174,198,207,0.6)']} style={StyleSheet.absoluteFill} />
        </Animated.View>
      )}

      {liveVideo && (
        <Pressable style={StyleSheet.absoluteFill} onPress={showControls}>
          <Animated.View entering={FadeIn.duration(700)} style={StyleSheet.absoluteFill}>
            <RTCView streamURL={remoteStream!.toURL()} objectFit="cover" style={StyleSheet.absoluteFill} zOrder={0} />
          </Animated.View>
          {/* Overlay gradient atas & bawah: teks dan tombol tetap terbaca di atas video apa pun */}
          <LinearGradient colors={gradients.videoTop} style={[styles.edge, { top: 0, height: 220 }]} pointerEvents="none" />
          <LinearGradient colors={gradients.videoBottom} style={[styles.edge, { bottom: 0, height: 300 }]} pointerEvents="none" />
        </Pressable>
      )}

      {/* ── Lapisan 3: konten ── */}
      <View pointerEvents="box-none" style={[StyleSheet.absoluteFill, { paddingTop: insets.top + 12, paddingBottom: insets.bottom + 28 }]}>
        {liveVideo ? (
          <Animated.View style={controlsStyle} pointerEvents={controlsVisible ? 'box-none' : 'none'}>
            <VideoTopBar partner={partner} reconnecting={reconnecting} />
          </Animated.View>
        ) : (
          <CenterStage partner={partner} status={status} isVideo={isVideo} reconnecting={reconnecting} light={outgoingPreview} />
        )}

        <View className="flex-1" pointerEvents="box-none" />

        {status === 'incoming' ? (
          <IncomingActions isVideo={isVideo} />
        ) : status === 'ended' ? (
          <EndedNote />
        ) : (
          <Animated.View style={liveVideo ? controlsStyle : undefined} pointerEvents={controlsVisible || !liveVideo ? 'box-none' : 'none'}>
            <InCallControls isVideo={isVideo} onInteract={showControls} />
          </Animated.View>
        )}
      </View>

      {/* ── Lapisan 4: PiP kamera sendiri, bisa digeser & menempel ke sudut ── */}
      {isVideo && localStream && (status === 'connected' || status === 'connecting') && (
        <DraggablePip stream={localStream} camOn={camOn} me={mine} topInset={insets.top} bottomInset={insets.bottom} />
      )}
    </Animated.View>
  );
}

// ════════════════════════════════════════════════════════════════════
//  Panggung tengah: avatar + riak detak jantung + nama + status
// ════════════════════════════════════════════════════════════════════

function CenterStage({ partner, status, isVideo, reconnecting, light }: { partner: Profile; status: CallStatus; isVideo: boolean; reconnecting: boolean; light: boolean }) {
  const startedAt = useCallStore((s) => s.startedAt);
  const endReason = useCallStore((s) => s.endReason);
  const timer = useCallTimer(startedAt);
  const ringing = status === 'incoming' || status === 'outgoing';

  const subtitle = (() => {
    if (reconnecting) return 'Menyambung ulang hati kita…';
    switch (status) {
      case 'incoming':
        return isVideo ? 'ingin video call sama kamu 💞' : 'lagi nelpon kamu, angkat ya 🥺';
      case 'outgoing':
        return 'Memanggil… sabar ya, dia pasti angkat';
      case 'connecting':
        return 'Menyambungkan…';
      case 'connected':
        return timer;
      case 'ended':
        return endReason ? END_COPY[endReason] : '';
      default:
        return '';
    }
  })();

  const textColor = light ? '#FFFFFF' : palette.ink;

  return (
    <Animated.View entering={FadeInDown.springify().damping(16)} className="mt-14 items-center">
      <HeartbeatRings size={148} active={ringing || status === 'connecting'}>
        <GradientAvatar profile={partner} size={148} ring={5} />
      </HeartbeatRings>

      <Text className="-mt-4 font-script text-[44px]" style={{ color: textColor, textShadowColor: 'rgba(255,255,255,0.6)', textShadowRadius: light ? 0 : 12 }}>
        {partner.nickname}
      </Text>

      <View className="mt-2 flex-row items-center rounded-full bg-white/45 px-4 py-1.5">
        {status === 'connected' && !reconnecting && <View className="mr-2 h-2 w-2 rounded-full bg-mint-deep" />}
        <Text className="font-nunito-semibold text-[14px]" style={{ color: light ? '#FFFFFF' : palette.inkSoft }}>
          {subtitle}
        </Text>
      </View>

      {!isVideo && status === 'connected' && (
        <Text className="mt-5 font-nunito text-[12px] text-ink-soft">🔒 Terenkripsi end-to-end, hanya untuk kalian berdua</Text>
      )}
    </Animated.View>
  );
}

function VideoTopBar({ partner, reconnecting }: { partner: Profile; reconnecting: boolean }) {
  const startedAt = useCallStore((s) => s.startedAt);
  const timer = useCallTimer(startedAt);
  return (
    <Animated.View entering={FadeInDown.duration(400)} className="mx-4 self-start overflow-hidden rounded-full border border-white/30">
      <BlurView intensity={30} tint="dark" experimentalBlurMethod={BLUR_METHOD}>
        <View className="flex-row items-center py-1.5 pl-1.5 pr-4">
          <GradientAvatar profile={partner} size={38} ring={2} />
          <View className="ml-2.5">
            <Text className="font-nunito-bold text-[14px] text-white">{partner.nickname}</Text>
            <Text className="font-nunito-semibold text-[11px] text-white/80">{reconnecting ? 'menyambung ulang…' : timer}</Text>
          </View>
        </View>
      </BlurView>
    </Animated.View>
  );
}

// ════════════════════════════════════════════════════════════════════
//  Tombol Incoming: Tolak / Angkat — bulat besar dengan glow
// ════════════════════════════════════════════════════════════════════

function IncomingActions({ isVideo }: { isVideo: boolean }) {
  return (
    <Animated.View entering={FadeInUp.delay(150).springify().damping(15)} className="flex-row items-end justify-around px-10">
      <GlowButton icon="call" iconRotate={135} colors={gradients.reject} onPress={rejectCall} label="Nanti dulu" size={78} />
      <GlowButton
        icon={isVideo ? 'videocam' : 'call'}
        colors={gradients.accept}
        onPress={() => void acceptCall()}
        label="Angkat"
        size={86}
        pulse
      />
    </Animated.View>
  );
}

function EndedNote() {
  return (
    <Animated.View entering={FadeInUp.duration(300)} className="items-center">
      <View className="rounded-full bg-white/60 px-5 py-2.5" style={shadows.soft}>
        <Text className="font-nunito-bold text-[13px] text-ink-soft">Menutup panggilan…</Text>
      </View>
    </Animated.View>
  );
}

// ════════════════════════════════════════════════════════════════════
//  Kontrol in-call: dock kaca + tombol akhiri
// ════════════════════════════════════════════════════════════════════

function InCallControls({ isVideo, onInteract }: { isVideo: boolean; onInteract: () => void }) {
  const micOn = useCallStore((s) => s.micOn);
  const camOn = useCallStore((s) => s.camOn);
  const speakerOn = useCallStore((s) => s.speakerOn);
  const status = useCallStore((s) => s.status);

  const wrap = (fn: () => void) => () => {
    haptic.select();
    fn();
    onInteract();
  };

  return (
    <Animated.View entering={FadeInUp.delay(120).springify().damping(16)} className="items-center">
      <View className="overflow-hidden rounded-[40px] border border-white/50" style={shadows.float}>
        <BlurView intensity={40} tint="light" experimentalBlurMethod={BLUR_METHOD}>
          <View className="flex-row items-center gap-3 bg-white/25 px-4 py-3.5">
            <ControlToggle icon={micOn ? 'mic' : 'mic-off'} active={micOn} label={micOn ? 'Mic' : 'Bisu'} onPress={wrap(toggleMic)} />
            {isVideo && (
              <ControlToggle icon={camOn ? 'videocam' : 'videocam-off'} active={camOn} label="Kamera" onPress={wrap(toggleCamera)} />
            )}
            {isVideo && <ControlToggle icon="camera-reverse" active label="Balik" onPress={wrap(flipCamera)} />}
            <ControlToggle icon={speakerOn ? 'volume-high' : 'ear'} active={speakerOn} label={speakerOn ? 'Speaker' : 'Telinga'} onPress={wrap(toggleSpeaker)} />
          </View>
        </BlurView>
      </View>

      <View className="mt-6">
        <GlowButton
          icon="call"
          iconRotate={135}
          colors={gradients.reject}
          onPress={() => void hangUp()}
          size={70}
          label={status === 'outgoing' ? 'Batalkan' : 'Akhiri'}
          labelColor={isVideo && status === 'connected' ? '#FFFFFF' : palette.ink}
        />
      </View>
    </Animated.View>
  );
}

function ControlToggle({ icon, active, label, onPress }: { icon: keyof typeof Ionicons.glyphMap; active: boolean; label: string; onPress: () => void }) {
  const scale = useSharedValue(1);
  const style = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityState={{ checked: active }}
      accessibilityLabel={label}
      onPressIn={() => (scale.value = withSpring(0.88, motion.spring))}
      onPressOut={() => (scale.value = withSpring(1, motion.spring))}
      onPress={onPress}
    >
      <Animated.View
        style={[style, active ? shadows.soft : undefined]}
        className={`h-[54px] w-[54px] items-center justify-center rounded-full ${active ? 'bg-white/90' : 'bg-ink/45'}`}
      >
        <Ionicons name={icon} size={23} color={active ? palette.ink : '#FFFFFF'} />
      </Animated.View>
    </Pressable>
  );
}

// ════════════════════════════════════════════════════════════════════
//  PiP kamera sendiri — drag & snap ke sudut terdekat dengan pegas
// ════════════════════════════════════════════════════════════════════

const PIP_W = 112;
const PIP_H = 160;
const PIP_MARGIN = 16;

function DraggablePip({ stream, camOn, me, topInset, bottomInset }: { stream: MediaStream; camOn: boolean; me: Profile; topInset: number; bottomInset: number }) {
  const { width, height } = useWindowDimensions();
  const minX = PIP_MARGIN;
  const maxX = width - PIP_W - PIP_MARGIN;
  const minY = topInset + 76;
  const maxY = height - PIP_H - bottomInset - 230; // di atas dock kontrol

  const x = useSharedValue(maxX);
  const y = useSharedValue(minY);
  const startX = useSharedValue(0);
  const startY = useSharedValue(0);
  const lifted = useSharedValue(0);

  useEffect(() => {
    lifted.value = withDelay(200, withSpring(0, motion.springSoft));
  }, [lifted]);

  const pan = Gesture.Pan()
    .onBegin(() => {
      startX.value = x.value;
      startY.value = y.value;
      lifted.value = withSpring(1, motion.spring);
    })
    .onUpdate((e) => {
      x.value = startX.value + e.translationX;
      y.value = startY.value + e.translationY;
    })
    .onEnd((e) => {
      // Proyeksikan arah lemparan → terasa "dilempar" ke sudut, bukan diseret kaku
      const projX = x.value + e.velocityX * 0.15;
      const projY = y.value + e.velocityY * 0.15;
      x.value = withSpring(projX < (minX + maxX) / 2 ? minX : maxX, { ...motion.spring, velocity: e.velocityX });
      y.value = withSpring(projY < (minY + maxY) / 2 ? minY : maxY, { ...motion.spring, velocity: e.velocityY });
    })
    .onFinalize(() => {
      lifted.value = withSpring(0, motion.spring);
    });

  const style = useAnimatedStyle(() => ({
    transform: [{ translateX: x.value }, { translateY: y.value }, { scale: 1 + lifted.value * 0.05 }],
  }));

  return (
    <GestureDetector gesture={pan}>
      <Animated.View entering={FadeIn.delay(300)} style={[styles.pip, shadows.float, style]}>
        <LinearGradient colors={me.gradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.pipFrame}>
          <View style={styles.pipInner}>
            {camOn ? (
              <RTCView streamURL={stream.toURL()} objectFit="cover" mirror zOrder={1} style={StyleSheet.absoluteFill} />
            ) : (
              <View className="flex-1 items-center justify-center bg-lavender">
                <GradientAvatar profile={me} size={56} />
              </View>
            )}
          </View>
        </LinearGradient>
      </Animated.View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  edge: { position: 'absolute', left: 0, right: 0 },
  pip: { position: 'absolute', left: 0, top: 0, width: PIP_W, height: PIP_H, borderRadius: 26, zIndex: 60 },
  pipFrame: { flex: 1, borderRadius: 26, padding: 2.5 },
  pipInner: { flex: 1, borderRadius: 23.5, overflow: 'hidden', backgroundColor: '#1E1830' },
});
