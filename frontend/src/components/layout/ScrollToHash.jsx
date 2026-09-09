import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const NAVBAR_OFFSET = 68;
const EXTRA_OFFSET = 12;

/**
 * Scroll to element with id, accounting for fixed navbar height.
 * Respects prefers-reduced-motion.
 */
export function scrollToId(id, behavior) {
  const el = document.getElementById(id);
  if (!el) return false;
  const prefersReduced =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finalBehavior = behavior || (prefersReduced ? 'auto' : 'smooth');
  const top =
    el.getBoundingClientRect().top + window.scrollY - NAVBAR_OFFSET - EXTRA_OFFSET;
  window.scrollTo({ top, behavior: finalBehavior });
  return true;
}

/**
 * Global hash scroll handler.
 * - On pathname/hash change: scroll to target with offset.
 * - On initial load with hash: scroll after mount.
 * - On pathname change without hash: scroll to top.
 */
export default function ScrollToHash() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const id = hash.replace('#', '');
      // Timeout ensures DOM is ready, especially after navigation from /projects -> /#work
      const t = setTimeout(() => {
        const found = scrollToId(id);
        // If element not found immediately (e.g., lazy render), retry once
        if (!found) {
          setTimeout(() => scrollToId(id), 250);
        }
      }, 50);
      return () => clearTimeout(t);
    } else {
      // No hash: if pathname changed, scroll to top
      // Use instant behavior for route changes to avoid weird smooth scroll from previous position
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [pathname, hash]);

  return null;
}
