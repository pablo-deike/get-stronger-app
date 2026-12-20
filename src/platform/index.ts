import { Capacitor } from '@capacitor/core';
import { nativePlatform } from './native';
import type { Platform } from './types';
import { webPlatform } from './web';

export type { AlertPrefs, Platform, RestAlert } from './types';

export const platform: Platform = Capacitor.isNativePlatform() ? nativePlatform : webPlatform;
