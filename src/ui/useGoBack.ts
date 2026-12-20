import { useNavigate } from 'react-router';

/**
 * Returns to the previous in-app page, or replaces the current one with
 * `fallback` when there is none (the page was opened via a deep link).
 */
export function useGoBack(fallback: string | undefined) {
  const navigate = useNavigate();
  return () => {
    const idx = (window.history.state as { idx?: number } | null)?.idx;
    if (idx) void navigate(-1);
    else if (fallback) void navigate(fallback, { replace: true });
  };
}
