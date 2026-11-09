import { registerRootComponent } from 'expo';
import notifee from '@notifee/react-native';
import { getApp } from '@react-native-firebase/app';
import { getMessaging, setBackgroundMessageHandler } from '@react-native-firebase/messaging';
import { cancelIncomingCall, displayIncomingCall, handleNotificationEvent } from './src/services/callNotifications';
import App from './App';

/*
 * WAJIB di entry file (sebelum registerRootComponent): semua handler ini juga berjalan
 * sebagai Headless JS saat app di background / dimatikan / HP terkunci.
 */

// Server mengirim FCM data-only priority "high" → tampilkan notifikasi panggilan bergaya "Kita"
setBackgroundMessageHandler(getMessaging(getApp()), async (message) => {
  const data = message.data ?? {};
  if (typeof data.callId !== 'string') return;
  if (data.type === 'incoming_call') {
    await displayIncomingCall(data.callId, String(data.callerName ?? 'Kesayangan'), data.kind === 'video' ? 'video' : 'voice');
  }
  if (data.type === 'call_cancelled') await cancelIncomingCall(data.callId);
});

// Tombol Tolak / Angkat / Akhiri di notifikasi saat app tidak di layar
notifee.onBackgroundEvent(handleNotificationEvent);

// Foreground service selama panggilan: cukup tetap hidup sampai stopForegroundService()
notifee.registerForegroundService(() => new Promise(() => undefined));

registerRootComponent(App);
