import { useEffect } from 'react';
import { useNavigate } from 'react-router';
import { platform } from '@/platform';
import { handleBack } from '@/ui/backHandlers';

/** Android back: close the top overlay, else go back in the app, else leave it. */
export function useNativeBack() {
  const navigate = useNavigate();
  useEffect(
    () =>
      platform.onBackButton(() => {
        if (handleBack()) return;
        const state: unknown = window.history.state;
        const idx = typeof state === 'object' && state !== null && 'idx' in state ? state.idx : 0;
        if (typeof idx === 'number' && idx > 0) void navigate(-1);
        else platform.exitApp();
      }),
    [navigate],
  );
}
