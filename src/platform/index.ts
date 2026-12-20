import type { Platform } from './types';
import { webPlatform } from './web';

export type { AlertPrefs, Platform, RestAlert } from './types';

export const platform: Platform = webPlatform;
