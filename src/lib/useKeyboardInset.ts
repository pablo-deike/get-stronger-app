import { useEffect, useState } from 'react';

function inset() {
  const vv = window.visualViewport;
  if (!vv) return 0;
  return Math.max(0, Math.round(window.innerHeight - vv.height - vv.offsetTop));
}

/**
 * Height of the on-screen keyboard when it overlays the page (0 when the page
 * is resized instead), so fixed bars can sit just above it.
 */
export function useKeyboardInset(): number {
  const [value, setValue] = useState(inset);
  useEffect(() => {
    const vv = window.visualViewport;
    if (!vv) return;
    const update = () => setValue(inset());
    vv.addEventListener('resize', update);
    vv.addEventListener('scroll', update);
    return () => {
      vv.removeEventListener('resize', update);
      vv.removeEventListener('scroll', update);
    };
  }, []);
  return value;
}
