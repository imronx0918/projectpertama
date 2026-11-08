import RNCallKeep from 'react-native-callkeep';

let ready: Promise<void> | null = null;

/**
 * CallKeep = jembatan ke Android ConnectionService (layar telepon sistem).
 * Dipakai saat app di background / HP terkunci; saat app terbuka kita
 * memakai layar Incoming Call custom yang jauh lebih cantik.
 */
export function setupCallKeep() {
  ready ??= RNCallKeep.setup({
    ios: { appName: 'Kita' },
    android: {
      alertTitle: 'Izinkan panggilan Kita',
      alertDescription: 'Supaya telepon dari pasanganmu tetap berdering walau HP terkunci 💞',
      cancelButton: 'Nanti',
      okButton: 'Izinkan',
      additionalPermissions: [],
      foregroundService: {
        channelId: 'com.imron.kita.call',
        channelName: 'Panggilan Kita',
        notificationTitle: 'Sedang terhubung dengan kesayangan 💞',
      },
    },
  })
    .then(() => RNCallKeep.setAvailable(true))
    .catch((e) => {
      ready = null;
      console.warn('[callkeep] setup failed', e);
    });
  return ready;
}

export async function displayIncomingNative(callId: string, callerName: string, hasVideo: boolean) {
  await setupCallKeep();
  RNCallKeep.displayIncomingCall(callId, callerName, callerName, 'generic', hasVideo);
}

export const markNativeCallActive = (callId: string) => {
  try {
    RNCallKeep.setCurrentCallActive(callId);
  } catch {
    /* panggilan tidak lewat CallKeep */
  }
};

export const endNativeCall = (callId: string) => {
  try {
    RNCallKeep.endCall(callId);
  } catch {
    /* noop */
  }
};

export function registerCallKeepEvents(handlers: {
  onAnswer: (callId: string) => void;
  onEnd: (callId: string) => void;
}) {
  RNCallKeep.addEventListener('answerCall', ({ callUUID }) => {
    RNCallKeep.backToForeground();
    handlers.onAnswer(callUUID);
  });
  RNCallKeep.addEventListener('endCall', ({ callUUID }) => handlers.onEnd(callUUID));

  // Event yang terjadi sebelum JS siap (mis. user mengangkat dari lockscreen saat app mati)
  RNCallKeep.getInitialEvents()
    .then((events) => {
      for (const e of events) {
        if (e.name === 'RNCallKeepPerformAnswerCallAction') handlers.onAnswer(e.data.callUUID);
        if (e.name === 'RNCallKeepPerformEndCallAction') handlers.onEnd(e.data.callUUID);
      }
      RNCallKeep.clearInitialEvents?.();
    })
    .catch(() => undefined);

  return () => {
    RNCallKeep.removeEventListener('answerCall');
    RNCallKeep.removeEventListener('endCall');
  };
}
