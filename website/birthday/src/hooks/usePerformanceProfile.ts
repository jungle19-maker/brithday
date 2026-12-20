import { useEffect, useState } from 'react';

export function usePerformanceProfile() {
  const [isVisible, setIsVisible] = useState(() =>
    typeof document === 'undefined' ? true : document.visibilityState === 'visible'
  );
  const [isLowPower, setIsLowPower] = useState(() => {
    if (typeof window === 'undefined') return false;
    const mobile = window.innerWidth < 768;
    const lowCores = typeof navigator.hardwareConcurrency === 'number' && navigator.hardwareConcurrency <= 4;
    return mobile || lowCores;
  });

  useEffect(() => {
    const onVis = () => setIsVisible(document.visibilityState === 'visible');
    const onResize = () => {
      const mobile = window.innerWidth < 768;
      const lowCores = typeof navigator.hardwareConcurrency === 'number' && navigator.hardwareConcurrency <= 4;
      setIsLowPower(mobile || lowCores);
    };
    document.addEventListener('visibilitychange', onVis);
    window.addEventListener('resize', onResize, { passive: true });
    return () => {
      document.removeEventListener('visibilitychange', onVis);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  return { isVisible, isLowPower };
}
