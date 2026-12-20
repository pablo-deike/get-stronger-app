export type RestAlert = { at: number; title: string; body: string };
export type AlertPrefs = { sound: boolean; vibrate: boolean };

/** Everything device-specific. Android (Capacitor) and web implement it. */
export type Platform = {
  /** Call from a user gesture (a tap): asks for permissions and unlocks audio. */
  prepareAlerts: () => Promise<void>;
  /** Alert that fires even if the app is in the background or killed (RT-5). */
  scheduleRestAlert: (alert: RestAlert, prefs: AlertPrefs) => Promise<void>;
  cancelRestAlert: () => Promise<void>;
  /** The rest ended while the app is on screen (RT-4). */
  alertInApp: (prefs: AlertPrefs) => void;
  /** Saves (web) or shares (Android) a text file. Resolves false if the user cancelled. */
  saveFile: (name: string, text: string) => Promise<boolean>;
  /** Android hardware/gesture back. Returns an unsubscribe function. */
  onBackButton: (listener: () => void) => () => void;
  exitApp: () => void;
};
