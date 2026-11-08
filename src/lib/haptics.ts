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
};
