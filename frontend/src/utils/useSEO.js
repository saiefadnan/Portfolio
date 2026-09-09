import { useEffect } from 'react';

/**
 * Sets page-level SEO metadata (title, description, OG, canonical).
 * Call at the top of each page component.
 *
 * @param {object} options
 * @param {string} options.title - Page title (appended with " — Saief Adnan")
 * @param {string} options.description - Meta description (150-160 chars recommended)
 * @param {string} [options.canonicalPath] - Canonical URL path (e.g. '/projects/medishare')
 * @param {string} [options.image] - OG image URL
 */
export function useSEO({ title, description, canonicalPath = '', image }) {
  useEffect(() => {
    const baseUrl = 'https://saiefadnan.vercel.app'; // TODO: update with production URL
    const fullTitle = title
      ? `${title} — Saief Adnan`
      : 'Saief Md. Hossain Adnan — Software Engineer';
    const ogImage = image || `${baseUrl}/og-image.png`;
    const canonical = `${baseUrl}${canonicalPath}`;

    // Title
    document.title = fullTitle;

    const setMeta = (selector, content, attr = 'content') => {
      const el = document.querySelector(selector);
      if (el) el.setAttribute(attr, content);
    };

    // Standard meta
    setMeta('meta[name="description"]', description || '');

    // Open Graph
    setMeta('meta[property="og:title"]', fullTitle);
    setMeta('meta[property="og:description"]', description || '');
    setMeta('meta[property="og:url"]', canonical);
    setMeta('meta[property="og:image"]', ogImage);

    // Twitter
    setMeta('meta[name="twitter:title"]', fullTitle);
    setMeta('meta[name="twitter:description"]', description || '');
    setMeta('meta[name="twitter:image"]', ogImage);

    // Canonical
    let canonicalEl = document.querySelector('link[rel="canonical"]');
    if (canonicalEl) canonicalEl.href = canonical;
  }, [title, description, canonicalPath, image]);
}
