import type { Platform } from './types';
import { beep, unlockAudio } from './webAudio';

/**
 * Browser / PWA. No background alerts: a web page can't reliably wake the
 * phone (see PRD 8.2), so the timer only alerts while the app is open.
 */
export const webPlatform: Platform = {
  prepareAlerts: unlockAudio,
  // Nothing to schedule: background alerts are not possible on the web.
  scheduleRestAlert: () => Promise.resolve(),
  cancelRestAlert: () => Promise.resolve(),
  alertInApp({ sound, vibrate }) {
    if (vibrate) navigator.vibrate?.([300, 150, 300]);
    if (sound) beep();
  },
  saveFile(name, text) {
    const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = name;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
    return Promise.resolve(true);
  },
  // The browser handles its own back button.
  onBackButton: () => () => undefined,
  exitApp: () => undefined,
};
