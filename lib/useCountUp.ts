import { useState, useEffect } from 'react';

export function useCountUp(target: number, durationMs = 900, startDelay = 100): number {
  const [value, setValue] = useState(0);

  useEffect(() => {
    setValue(0);
    const delay = setTimeout(() => {
      const startTime = performance.now();
      const tick = (now: number) => {
        const elapsed  = now - startTime;
        const progress = Math.min(elapsed / durationMs, 1);
        // Ease out cubic
        const eased = 1 - Math.pow(1 - progress, 3);
        setValue(Math.round(eased * target));
        if (progress < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }, startDelay);

    return () => clearTimeout(delay);
  }, [target, durationMs, startDelay]);

  return value;
}
