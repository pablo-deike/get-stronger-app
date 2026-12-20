let audio: AudioContext | null = null;

/** Browsers only allow audio after a tap: call this from one. */
export async function unlockAudio() {
  audio ??= new AudioContext();
  if (audio.state === 'suspended') await audio.resume();
}

/** Two short beeps. Mixes with music from other apps instead of stopping it (RT-9). */
export function beep() {
  if (audio?.state !== 'running') return;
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
