import { useState, useEffect } from 'react';

/**
 * Hook to track viewport size against a breakpoint.
 * Returns true when viewport width >= the given pixel value.
 */
export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(false);

  useEffect(() => {
    const mql = window.matchMedia(query);
    setMatches(mql.matches);

    const handler = (e: MediaQueryListEvent) => setMatches(e.matches);
    mql.addEventListener('change', handler);
    return () => mql.removeEventListener('change', handler);
  }, [query]);

  return matches;
}

export function useIsDesktop() {
  return useMediaQuery('(min-width: 1024px)');
}

export function useIsTablet() {
  return useMediaQuery('(min-width: 768px)');
}

export function useIsMobile() {
  return !useMediaQuery('(min-width: 768px)');
}
