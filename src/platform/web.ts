import type { Platform } from './types';

let audio: AudioContext | null = null;

/** Two short beeps. Web Audio needs a context unlocked by an earlier tap. */
function beep() {
  if (!audio || audio.state !== 'running') return;
  const start = audio.currentTime;
  for (const offset of [0, 0.25]) {
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.frequency.value = 880;
    gain.gain.setValueAtTime(0.25, start + offset);
    gain.gain.exponentialRampToValueAtTime(0.001, start + offset + 0.18);
    osc.connect(gain).connect(audio.destination);
    osc.start(start + offset);
    osc.stop(start + offset + 0.2);
  }
}

/**
 * Browser / PWA. No background alerts: a web page can't reliably wake the
 * phone (see PRD 8.2), so the timer only alerts while the app is open.
 */
export const webPlatform: Platform = {
  async prepareAlerts() {
    audio ??= new AudioContext();
    if (audio.state === 'suspended') await audio.resume();
  },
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
};
