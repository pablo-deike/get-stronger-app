import { getValue, setValue } from '@/db/keyValue';
import { getSettings } from '@/db/settingsRepository';
import { adjustRest, startRest, type RestTimer } from '@/domain/restTimer';
import { platform, type AlertPrefs } from '@/platform';

/** Sound and vibration preferences (RT-8). */
export async function alertPrefs(): Promise<AlertPrefs> {
  const { soundEnabled, vibrationEnabled } = await getSettings();
  return { sound: soundEnabled, vibrate: vibrationEnabled };
}

async function apply(timer: RestTimer | null) {
  await setValue('restTimer', timer);
  await platform.cancelRestAlert();
  if (timer) {
    await platform.scheduleRestAlert(
      { at: timer.endsAt, title: 'Rest over', body: `Time for your next set: ${timer.label}` },
      await alertPrefs(),
    );
  }
}

/** Starts (or replaces) the rest countdown (RT-1). */
export function startRestTimer(seconds: number, label: string) {
  return apply(startRest(Date.now(), seconds, label));
}

/** ±15 s; reschedules the alert (RT-6). */
export async function adjustRestTimer(deltaSeconds: number) {
  const timer = await getValue('restTimer');
  if (timer) await apply(adjustRest(timer, deltaSeconds, Date.now()));
}

/**
 * Stops the countdown. With `endsAt`, only stops that specific timer, so a
 * delayed clean-up can't cancel a newer one started meanwhile.
 */
export async function stopRestTimer(endsAt?: number) {
  const timer = await getValue('restTimer');
  if (!timer || (endsAt !== undefined && timer.endsAt !== endsAt)) return;
  await apply(null);
}
