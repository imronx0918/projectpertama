import * as Haptics from 'expo-haptics';

const safe = (p: Promise<unknown>) => p.catch(() => undefined);

export const haptic = {
  tap: () => safe(Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)),
  select: () => safe(Haptics.selectionAsync()),
  press: () => safe(Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)),
  success: () => safe(Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)),
  error: () => safe(Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error)),
  /**
   * Pola "lub-dub" seperti detak jantung: hentakan kuat, jeda singkat,
   * hentakan sedang — lalu diulang sekali lebih pelan.
   */
  heartbeat: () => {
    void safe(Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy));
    setTimeout(() => void safe(Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)), 140);
    setTimeout(() => void safe(Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy)), 620);
    setTimeout(() => void safe(Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)), 760);
  },
  /** Pelukan: getaran lembut yang "merambat" panjang lalu mereda */
  hug: () => {
    const steps = [0, 90, 180, 270, 360, 470, 600];
    steps.forEach((t, i) =>
      setTimeout(
        () => void safe(Haptics.impactAsync(i < 4 ? Haptics.ImpactFeedbackStyle.Medium : Haptics.ImpactFeedbackStyle.Light)),
        t,
      ),
    );
  },
  /** Cium: dua kecupan cepat */
  kiss: () => {
    void safe(Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium));
    setTimeout(() => void safe(Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)), 120);
  },
  /** Selamat tidur: satu sentuhan sangat lembut */
  night: () => {
    void safe(Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light));
    setTimeout(() => void safe(Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Soft)), 400);
  },
  /** Semangat: hentakan mantap + "berhasil" */
  cheer: () => {
    void safe(Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy));
    setTimeout(() => void safe(Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)), 160);
  },
  /** Maaf: dua sentuhan pelan, ragu-ragu */
  sorry: () => {
    void safe(Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light));
    setTimeout(() => void safe(Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)), 380);
  },
};

export const emoteHaptic = (key: string) => {
  const fn = (haptic as Record<string, (() => void) | undefined>)[key === 'love' ? 'heartbeat' : key];
  (fn ?? haptic.heartbeat)();
};
