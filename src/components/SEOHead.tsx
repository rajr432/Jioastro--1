import React, { useEffect } from 'react';

interface SEOHeadProps {
  title: string;
  description: string;
  path?: string;
}

export const SEOHead: React.FC<SEOHeadProps> = ({ title, description, path = '/' }) => {
  useEffect(() => {
    const fullTitle = `${title} – JioAstro`;
    document.title = fullTitle;

    const updateMeta = (selector: string, attr: string, value: string) => {
      const el = document.querySelector(selector);
      if (el) el.setAttribute(attr, value);
    };

    updateMeta('meta[name="description"]', 'content', description);
    updateMeta('meta[property="og:title"]', 'content', fullTitle);
    updateMeta('meta[property="og:description"]', 'content', description);
    updateMeta('meta[name="twitter:title"]', 'content', fullTitle);
    updateMeta('meta[name="twitter:description"]', 'content', description);

    const origin =
      typeof window !== 'undefined' && window.location.hostname !== 'localhost'
        ? window.location.origin
        : 'https://jioastro.org';
    const canonicalUrl = `${origin}${path}`;
    updateMeta('meta[property="og:url"]', 'content', canonicalUrl);

    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', canonicalUrl);
  }, [title, description, path]);

  return null;
};
