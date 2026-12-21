import { App } from '@capacitor/app';
import { Directory, Encoding, Filesystem } from '@capacitor/filesystem';
import { Haptics } from '@capacitor/haptics';
import { LocalNotifications, type Channel } from '@capacitor/local-notifications';
import { Share } from '@capacitor/share';
import type { AlertPrefs, Platform } from './types';
import { beep, unlockAudio } from './webAudio';

const REST_NOTIFICATION_ID = 1;

/**
 * Android fixes a channel's sound and vibration once created, so each
 * combination of the settings gets its own channel.
 * - With sound: created by the Android app (RestChannels.java) so the sound
 *   plays as media, which vibration mode doesn't mute (RT-10).
 * - Vibration only: plays a silent sound (`res/raw/silence.wav`), as a
 *   channel without one beeps.
 */
function channelFor({ sound, vibrate }: AlertPrefs): { id: string; create?: Channel } {
  if (sound) return { id: vibrate ? 'rest-media-sound-vibrate' : 'rest-media-sound' };
  const base = { visibility: 1, description: 'Tells you when your rest is over' } as const;
  if (vibrate) {
    const id = 'rest-vibrate';
    return {
      id,
      create: {
        ...base,
        id,
        name: 'Rest over (vibrate only)',
        importance: 5,
        vibration: true,
        sound: 'silence.wav',
      },
    };
  }
  const id = 'rest-silent';
  return {
    id,
    create: { ...base, id, name: 'Rest over (silent)', importance: 2, vibration: false },
  };
}

let notificationsAllowed = false;
let exactAlarms = true;
const createdChannels = new Set<string>();
/** endsAt of the alert Android will deliver; that notification alerts instead of the app. */
let scheduledAt: number | null = null;

async function checkNotifications() {
  let { display } = await LocalNotifications.checkPermissions();
  if (display === 'prompt' || display === 'prompt-with-rationale') {
    ({ display } = await LocalNotifications.requestPermissions());
  }
  notificationsAllowed = display === 'granted';
  // Without exact alarms, scheduling would open the "Alarms & reminders"
  // settings screen on every set; fall back to a slightly inexact alert instead.
  exactAlarms =
    (await LocalNotifications.checkExactNotificationSetting()).exact_alarm === 'granted';
}

/** Capacitor (Android). Alerts go through a scheduled notification, so they work locked (RT-5). */
export const nativePlatform: Platform = {
  async prepareAlerts() {
    await Promise.all([unlockAudio(), checkNotifications()]);
  },

  async scheduleRestAlert(alert, prefs) {
    scheduledAt = null;
    if (!notificationsAllowed) return;
    const channel = channelFor(prefs);
    if (channel.create && !createdChannels.has(channel.id)) {
      await LocalNotifications.createChannel(channel.create);
      createdChannels.add(channel.id);
    }
    await LocalNotifications.schedule({
      notifications: [
        {
          id: REST_NOTIFICATION_ID,
          title: alert.title,
          body: alert.body,
          channelId: channel.id,
          smallIcon: 'ic_stat_rest',
          autoCancel: true,
          isExactNotification: exactAlarms,
          schedule: { at: new Date(alert.at), allowWhileIdle: true },
        },
      ],
    });
    scheduledAt = alert.at;
  },

  async cancelRestAlert() {
    scheduledAt = null;
    await LocalNotifications.cancel({ notifications: [{ id: REST_NOTIFICATION_ID }] });
    await LocalNotifications.removeDeliveredNotificationsById({ ids: [REST_NOTIFICATION_ID] });
  },

  alertInApp(prefs) {
    // The notification is already sounding/vibrating: don't double it.
    if (scheduledAt !== null && scheduledAt <= Date.now()) return;
    if (prefs.vibrate) void Haptics.vibrate({ duration: 600 });
    if (prefs.sound) beep();
  },

  async saveFile(name, text) {
    const { uri } = await Filesystem.writeFile({
      path: name,
      data: text,
      directory: Directory.Cache,
      encoding: Encoding.UTF8,
    });
    try {
      await Share.share({ title: name, files: [uri] });
      return true;
    } catch {
      return false; // closed the share sheet
    }
  },

  onBackButton(listener) {
    const handle = App.addListener('backButton', listener);
    return () => void handle.then((h) => h.remove());
  },

  exitApp() {
    void App.exitApp();
  },
};
