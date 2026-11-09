/**
 * Config plugin "Kita" — semua penyesuaian native Android di satu tempat.
 * Dijalankan otomatis saat `expo prebuild` / `eas build`.
 *
 *  1. Repo Maven Notifee di root build.gradle (Notifee mengemas core-nya sebagai .aar lokal)
 *  2. ForegroundService Notifee bertipe microphone|camera → mic & kamera tetap hidup
 *     saat layar dikunci di tengah telepon (Android 14+ mewajibkan tipe ini)
 *  3. MainActivity boleh tampil di atas lockscreen & menyalakan layar (panggilan masuk)
 *  4. APK ramping: hanya arsitektur ARM (semua HP Android modern), tanpa x86 emulator
 *  5. Ikon notifikasi putih (status bar) + warna & channel default untuk notifikasi FCM
 */
const fs = require('fs');
const path = require('path');
const {
  AndroidConfig,
  withAndroidManifest,
  withDangerousMod,
  withGradleProperties,
  withProjectBuildGradle,
} = require('expo/config-plugins');

const NOTIF_ICON = 'ic_stat_kita';
const NOTIF_COLOR = '#F48FB1';

function withNotifeeRepo(config) {
  return withProjectBuildGradle(config, (cfg) => {
    const marker = '@notifee/react-native/android/libs';
    if (!cfg.modResults.contents.includes(marker)) {
      cfg.modResults.contents += `
// [Kita] Notifee core .aar
allprojects {
    repositories {
        maven { url "$rootDir/../node_modules/${marker}" }
    }
}
`;
    }
    return cfg;
  });
}

function withArchitectures(config) {
  return withGradleProperties(config, (cfg) => {
    const key = 'reactNativeArchitectures';
    cfg.modResults = cfg.modResults.filter((p) => !(p.type === 'property' && p.key === key));
    cfg.modResults.push({ type: 'property', key, value: 'arm64-v8a,armeabi-v7a' });
    return cfg;
  });
}

function withManifestTweaks(config) {
  return withAndroidManifest(config, (cfg) => {
    const manifest = cfg.modResults.manifest;
    manifest.$['xmlns:tools'] = 'http://schemas.android.com/tools';
    const app = AndroidConfig.Manifest.getMainApplicationOrThrow(cfg.modResults);

    // (2) Timpa tipe service Notifee: "shortService" (bawaan, maks 3 menit!) → microphone|camera
    app.service = (app.service ?? []).filter((s) => s.$['android:name'] !== 'app.notifee.core.ForegroundService');
    app.service.push({
      $: {
        'android:name': 'app.notifee.core.ForegroundService',
        'android:exported': 'false',
        'android:foregroundServiceType': 'microphone|camera',
        'tools:replace': 'android:foregroundServiceType',
      },
    });

    // (3) Panggilan masuk bisa muncul di atas lockscreen
    const main = AndroidConfig.Manifest.getMainActivityOrThrow(cfg.modResults);
    main.$['android:showWhenLocked'] = 'true';
    main.$['android:turnScreenOn'] = 'true';

    // (5) Default untuk notifikasi FCM (chat) yang ditampilkan langsung oleh sistem
    const meta = (app['meta-data'] ??= []);
    const setMeta = (name, attr, value) => {
      const i = meta.findIndex((m) => m.$['android:name'] === name);
      const entry = { $: { 'android:name': name, [attr]: value, 'tools:replace': attr } };
      if (i >= 0) meta[i] = entry;
      else meta.push(entry);
    };
    setMeta('com.google.firebase.messaging.default_notification_icon', 'android:resource', `@drawable/${NOTIF_ICON}`);
    setMeta('com.google.firebase.messaging.default_notification_color', 'android:resource', '@color/kita_notification');
    setMeta('com.google.firebase.messaging.default_notification_channel_id', 'android:value', 'chat');
    return cfg;
  });
}

function withNotificationResources(config) {
  return withDangerousMod(config, [
    'android',
    async (cfg) => {
      const res = path.join(cfg.modRequest.platformProjectRoot, 'app/src/main/res');
      const src = path.join(cfg.modRequest.projectRoot, 'assets/images/notification');
      for (const dir of fs.readdirSync(src)) {
        fs.mkdirSync(path.join(res, dir), { recursive: true });
        fs.copyFileSync(path.join(src, dir, `${NOTIF_ICON}.png`), path.join(res, dir, `${NOTIF_ICON}.png`));
      }
      fs.mkdirSync(path.join(res, 'values'), { recursive: true });
      fs.writeFileSync(
        path.join(res, 'values', 'kita_colors.xml'),
        `<?xml version="1.0" encoding="utf-8"?>\n<resources>\n  <color name="kita_notification">${NOTIF_COLOR}</color>\n</resources>\n`,
      );
      return cfg;
    },
  ]);
}

module.exports = function withKitaAndroid(config) {
  config = withNotifeeRepo(config);
  config = withArchitectures(config);
  config = withManifestTweaks(config);
  config = withNotificationResources(config);
  return config;
};
