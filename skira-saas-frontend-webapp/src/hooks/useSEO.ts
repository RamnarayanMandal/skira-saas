/**
 * SEO Hook
 * React hook for managing SEO metadata in components
 */

import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import seoService from '@/services/seoService';
import type { PageSEO } from '@/types/seo';

export const useSEO = (pageSEO: Partial<PageSEO> = {}) => {
  const location = useLocation();

  // Serialize pageSEO to avoid complex dependency
  const pageSEOString = JSON.stringify(pageSEO);

  useEffect(() => {
    // Parse the serialized pageSEO
    const parsedPageSEO = JSON.parse(pageSEOString) as Partial<PageSEO>;

    // Get page-specific SEO configuration
    const pageConfig = seoService.getPageSEO(location.pathname);

    // Merge page config with provided SEO data
    const mergedSEO = {
      url: location.pathname,
      ...pageConfig,
      ...parsedPageSEO,
    };

    // Generate complete metadata
    const metadata = seoService.generateMetadata(mergedSEO);

    // Update document title
    document.title = metadata.page.title || 'Skira Enterprise';

    // Update or create meta tags
    updateMetaTag('description', metadata.page.description || '');
    updateMetaTag(
      'keywords',
      Array.isArray(metadata.page.keywords) ? metadata.page.keywords.join(', ') : ''
    );
    updateMetaTag('author', metadata.page.author || '');

    // Canonical URL
    updateLinkTag('canonical', metadata.page.canonical || '');

    // Robots meta tags
    const robotsContent = [];
    if (metadata.page.noindex) robotsContent.push('noindex');
    if (metadata.page.nofollow) robotsContent.push('nofollow');
    if (robotsContent.length === 0) robotsContent.push('index', 'follow');
    updateMetaTag('robots', robotsContent.join(', '));

    // Open Graph tags
    updateMetaTag('og:title', metadata.openGraph.title, 'property');
    updateMetaTag('og:description', metadata.openGraph.description, 'property');
    updateMetaTag('og:type', metadata.openGraph.type, 'property');
    updateMetaTag('og:url', metadata.openGraph.url, 'property');
    updateMetaTag('og:image', metadata.openGraph.image, 'property');
    updateMetaTag('og:site_name', metadata.openGraph.siteName, 'property');
    updateMetaTag('og:locale', metadata.openGraph.locale || 'en_US', 'property');

    if (metadata.openGraph.publishedTime) {
      updateMetaTag('article:published_time', metadata.openGraph.publishedTime, 'property');
    }
    if (metadata.openGraph.modifiedTime) {
      updateMetaTag('article:modified_time', metadata.openGraph.modifiedTime, 'property');
    }
    if (metadata.openGraph.section) {
      updateMetaTag('article:section', metadata.openGraph.section, 'property');
    }

    // Twitter Card tags
    updateMetaTag('twitter:card', metadata.twitter.card);
    updateMetaTag('twitter:title', metadata.twitter.title);
    updateMetaTag('twitter:description', metadata.twitter.description);
    updateMetaTag('twitter:image', metadata.twitter.image);
    updateMetaTag('twitter:site', metadata.twitter.site);
    if (metadata.twitter.creator) {
      updateMetaTag('twitter:creator', metadata.twitter.creator);
    }

    // Structured data
    if (metadata.structuredData) {
      updateStructuredData('page-structured-data', metadata.structuredData);
    }

    // Breadcrumbs structured data
    if (metadata.breadcrumbs && metadata.breadcrumbs.length > 0) {
      const breadcrumbSchema = seoService.generateBreadcrumbSchema(metadata.breadcrumbs);
      updateStructuredData('breadcrumb-structured-data', breadcrumbSchema);
    }
  }, [location.pathname, pageSEOString]);

  return {
    updateSEO: () => {
      // This would trigger a re-run of the effect with new SEO data
      // Implementation depends on how you want to handle dynamic updates
      // For now, this is a placeholder for future enhancement
    },
  };
};

/**
 * Update or create a meta tag
 */
const updateMetaTag = (name: string, content: string, attribute: 'name' | 'property' = 'name') => {
  if (!content) return;

  let meta = document.querySelector(`meta[${attribute}="${name}"]`) as HTMLMetaElement;

  if (!meta) {
    meta = document.createElement('meta');
    meta.setAttribute(attribute, name);
    document.head.appendChild(meta);
  }

  meta.setAttribute('content', content);
};

/**
 * Update or create a link tag
 */
const updateLinkTag = (rel: string, href: string) => {
  if (!href) return;

  let link = document.querySelector(`link[rel="${rel}"]`) as HTMLLinkElement;

  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', rel);
    document.head.appendChild(link);
  }

  link.setAttribute('href', href);
};

/**
 * Update or create structured data script
 */
const updateStructuredData = (id: string, data: object) => {
  let script = document.getElementById(id) as HTMLScriptElement;

  if (!script) {
    script = document.createElement('script');
    script.id = id;
    script.type = 'application/ld+json';
    document.head.appendChild(script);
  }

  script.textContent = JSON.stringify(data);
};

export default useSEO;
