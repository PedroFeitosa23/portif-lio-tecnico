import { useEffect, useRef, useState } from 'react';

export interface PointerState {
  targetX: number;
  targetY: number;
  currentX: number;
  currentY: number;
}

export function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const listener = (event: MediaQueryListEvent) => setReduced(event.matches);
    mediaQuery.addEventListener('change', listener);
    return () => mediaQuery.removeEventListener('change', listener);
  }, []);

  return reduced;
}

export function useInputParallax(reducedMotion: boolean) {
  const pointer = useRef<PointerState>({
    targetX: 0,
    targetY: 0,
    currentX: 0,
    currentY: 0,
  });

  useEffect(() => {
    if (reducedMotion) {
      pointer.current = { targetX: 0, targetY: 0, currentX: 0, currentY: 0 };
      return;
    }

    let touchOriginX = 0;
    let touchOriginY = 0;

    const clamp = (value: number, min: number, max: number) =>
      Math.max(min, Math.min(max, value));

    const handleMouseMove = (event: MouseEvent) => {
      const normalizedX = (event.clientX / window.innerWidth) * 2 - 1;
      const normalizedY = (event.clientY / window.innerHeight) * 2 - 1;
      pointer.current.targetX = clamp(normalizedX, -1, 1);
      pointer.current.targetY = clamp(normalizedY, -1, 1);
    };

    const handleTouchStart = (event: TouchEvent) => {
      if (event.touches.length === 1) {
        touchOriginX = event.touches[0].clientX;
        touchOriginY = event.touches[0].clientY;
      }
    };

    const handleTouchMove = (event: TouchEvent) => {
      if (event.touches.length === 1) {
        const deltaX = (event.touches[0].clientX - touchOriginX) / (window.innerWidth * 0.45);
        const deltaY = (event.touches[0].clientY - touchOriginY) / (window.innerHeight * 0.45);
        pointer.current.targetX = clamp(deltaX, -1, 1);
        pointer.current.targetY = clamp(deltaY, -1, 1);
      }
    };

    const handleTouchEnd = () => {
      pointer.current.targetX *= 0.25;
      pointer.current.targetY *= 0.25;
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: true });
    window.addEventListener('touchend', handleTouchEnd, { passive: true });

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleTouchEnd);
    };
  }, [reducedMotion]);

  return pointer;
}
