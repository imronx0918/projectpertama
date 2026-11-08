import { registerRootComponent } from 'expo';
import { getApp } from '@react-native-firebase/app';
import { getMessaging, setBackgroundMessageHandler } from '@react-native-firebase/messaging';
import { displayIncomingNative, endNativeCall } from './src/services/callkeep';
import App from './App';

/**
 * WAJIB di entry file (sebelum registerRootComponent): handler ini berjalan
 * sebagai Headless JS saat app di background / dimatikan / HP terkunci.
 * Cloud Function mengirim FCM *data-only* priority "high" → kita munculkan
 * layar panggilan sistem lewat CallKeep (ConnectionService).
 */
setBackgroundMessageHandler(getMessaging(getApp()), async (message) => {
  const data = message.data ?? {};
  if (data.type === 'incoming_call' && typeof data.callId === 'string') {
    await displayIncomingNative(data.callId, String(data.callerName ?? 'Kesayangan'), data.kind === 'video');
  }
  if (data.type === 'call_cancelled' && typeof data.callId === 'string') {
    endNativeCall(data.callId);
  }
});

registerRootComponent(App);
