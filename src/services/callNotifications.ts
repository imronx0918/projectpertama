import notifee, {
  AndroidCategory,
  AndroidForegroundServiceType,
  AndroidImportance,
  AndroidVisibility,
  EventType,
  type Event,
} from '@notifee/react-native';
import { api } from '@/lib/api';
import { mmkv } from '@/lib/storage';
import type { CallKind } from '@/store/useCallStore';

/*
 * Pengganti CallKeep. Panggilan masuk tampil sebagai notifikasi bergaya "Kita"
 * (layar penuh di lockscreen, tombol Tolak / Angkat), BUKAN layar telepon sistem.
 * Selama panggilan berlangsung, foreground service menjaga mic & kamera tetap hidup
 * walau layar dikunci / app ditinggal ke latar belakang.
 */

const ICON = 'ic_stat_kita';
const COLOR = '#F48FB1';
const ONGOING_ID = 'kita-ongoing-call';
const PENDING_ACCEPT = 'kita.pendingAccept';

let channelsReady: Promise<void> | null = null;

export function ensureChannels() {
  channelsReady ??= (async () => {
    await notifee.createChannel({
      id: 'call',
      name: 'Panggilan masuk',
      importance: AndroidImportance.HIGH,
      visibility: AndroidVisibility.PUBLIC,
      sound: 'default',
      vibration: true,
      vibrationPattern: [400, 700, 400, 700],
    });
    await notifee.createChannel({
      id: 'chat',
      name: 'Pesan dari kesayangan',
      importance: AndroidImportance.HIGH,
      sound: 'default',
      vibration: true,
    });
    await notifee.createChannel({ id: 'ongoing', name: 'Panggilan berlangsung', importance: AndroidImportance.LOW });
  })().catch((e) => {
    channelsReady = null;
    console.warn('[notif] channel', e);
  });
  return channelsReady;
}

// ───────────── Panggilan masuk ─────────────

export async function displayIncomingCall(callId: string, callerName: string, kind: CallKind) {
  await ensureChannels();
  await notifee.displayNotification({
    id: callId,
    title: `${callerName} 💞`,
    body: kind === 'video' ? 'Ingin video call sama kamu… angkat ya 🥺' : 'Lagi nelpon kamu… angkat ya 🥺',
    android: {
      channelId: 'call',
      category: AndroidCategory.CALL,
      importance: AndroidImportance.HIGH,
      visibility: AndroidVisibility.PUBLIC,
      smallIcon: ICON,
      color: COLOR,
      ongoing: true,
      autoCancel: false,
      loopSound: true, // berdering terus sampai diangkat / ditolak (bukan sekali "ting")
      timeoutAfter: 45_000,
      // Layar terkunci → langsung membuka layar Incoming "Kita" yang custom
      fullScreenAction: { id: 'default', launchActivity: 'default' },
      pressAction: { id: 'default', launchActivity: 'default' },
      actions: [
        { title: '<span style="color:#E86363">Tolak</span>', pressAction: { id: 'reject' } },
        {
          title: `<span style="color:#3FAE87">${kind === 'video' ? 'Angkat 🎥' : 'Angkat 📞'}</span>`,
          pressAction: { id: 'accept', launchActivity: 'default' },
        },
      ],
    },
  });
}

export const cancelIncomingCall = (callId: string) => notifee.cancelNotification(callId).catch(() => undefined);

/** "Angkat" ditekan saat app mati/di background → diangkat begitu app terbuka. */
export function takePendingAccept(): string | null {
  const id = mmkv.getString(PENDING_ACCEPT) ?? null;
  if (id) mmkv.delete(PENDING_ACCEPT);
  return id;
}

// ───────────── Panggilan berlangsung (foreground service) ─────────────

export async function startOngoingCall(partnerName: string, kind: CallKind) {
  try {
    await ensureChannels();
    await notifee.displayNotification({
      id: ONGOING_ID,
      title: `${kind === 'video' ? 'Video call' : 'Telepon'} dengan ${partnerName} 💞`,
      body: 'Ketuk untuk kembali ke panggilan',
      android: {
        channelId: 'ongoing',
        asForegroundService: true,
        foregroundServiceTypes:
          kind === 'video'
            ? [
                AndroidForegroundServiceType.FOREGROUND_SERVICE_TYPE_MICROPHONE,
                AndroidForegroundServiceType.FOREGROUND_SERVICE_TYPE_CAMERA,
              ]
            : [AndroidForegroundServiceType.FOREGROUND_SERVICE_TYPE_MICROPHONE],
        ongoing: true,
        smallIcon: ICON,
        color: COLOR,
        colorized: true,
        pressAction: { id: 'default', launchActivity: 'default' },
        actions: [{ title: 'Akhiri', pressAction: { id: 'hangup' } }],
      },
    });
  } catch (e) {
    console.warn('[notif] foreground service', e);
  }
}

export async function stopOngoingCall() {
  await notifee.stopForegroundService().catch(() => undefined);
  await notifee.cancelNotification(ONGOING_ID).catch(() => undefined);
}

// ───────────── Event tombol notifikasi ─────────────

/**
 * Dipakai untuk onBackgroundEvent (app mati / di latar belakang) DAN onForegroundEvent.
 * callManager di-require secara malas untuk menghindari import melingkar.
 */
export async function handleNotificationEvent({ type, detail }: Event) {
  if (type !== EventType.ACTION_PRESS) return;
  const action = detail.pressAction?.id;
  const id = detail.notification?.id;
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const manager = require('./callManager') as typeof import('./callManager');
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { useCallStore } = require('@/store/useCallStore') as typeof import('@/store/useCallStore');
  const current = useCallStore.getState();

  if (action === 'hangup') return void manager.hangUp();
  if (!id) return;

  if (action === 'reject') {
    await cancelIncomingCall(id);
    if (current.callId === id && current.status !== 'idle') manager.rejectCall();
    else await api(`/calls/${id}/reject`, { method: 'POST' }).catch(() => undefined);
  }

  if (action === 'accept') {
    await cancelIncomingCall(id);
    // App sedang hidup → angkat langsung; kalau tidak, simpan untuk diangkat saat app terbuka
    if (current.callId === id && current.status === 'incoming') void manager.acceptCall(id);
    else mmkv.set(PENDING_ACCEPT, id);
  }
}
