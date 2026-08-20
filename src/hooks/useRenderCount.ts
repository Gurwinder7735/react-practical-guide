import { useRef } from 'react';

/**
 * Returns an object with a `.count` ref that auto-increments every render.
 * Reading `.count.current` gives the current render count.
 */
export function useRenderCount() {
  const count = useRef(0);
  count.current += 1;
  return count;
}
