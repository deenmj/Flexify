import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

// Run after a lazy information page mounts, including direct fragment URLs.
export function useSectionAnchor() {
  const { hash } = useLocation();
  useEffect(() => {
    if (!hash) return;
    try {
      document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView({ block: 'start' });
    } catch {
      // A malformed fragment should not prevent the page from rendering.
    }
  }, [hash]);
}
