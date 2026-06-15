/**
 * SEO Component
 * Helmet-based SEO component for enterprise applications
 */

import React from 'react';
import { Helmet, HelmetProvider } from 'react-helmet-async';
import { useLocation } from 'react-router-dom';
import seoService from '@/services/seoService';
import type { PageSEO } from '@/types/seo';

interface SEOProps extends Partial<PageSEO> {
  children?: React.ReactNode;
}

export const SEOProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return <HelmetProvider>{children}</HelmetProvider>;
};

export const SEO: React.FC<SEOProps> = ({
  title,
  description,
  keywords,
  image,
  type = 'website',
  author,
  canonical,
  noindex = false,
  nofollow = false,
  publishedTime,
  modifiedTime,
  section,
  tags,
  children,
  ...rest
}) => {
  const location = useLocation();

  // Get page-specific SEO configuration
  const pageConfig = seoService.getPageSEO(location.pathname);

  // Merge page config with provided SEO data
  const pageSEO: Partial<PageSEO> = {
    url: location.pathname,
    ...pageConfig,
    title,
    description,
    keywords,
    image,
    type,
    author,
    canonical,
    noindex,
    nofollow,
    publishedTime,
    modifiedTime,
    section,
    tags,
    ...rest,
  };

  // Generate complete metadata
  const metadata = seoService.generateMetadata(pageSEO);

  // Build robots content
  const robotsContent = [];
  if (metadata.page.noindex) robotsContent.push('noindex');
  if (metadata.page.nofollow) robotsContent.push('nofollow');
  if (robotsContent.length === 0) robotsContent.push('index', 'follow');

  return (
    <Helmet>
      {/* Basic Meta Tags */}
      <title>{metadata.page.title}</title>
      <meta name="description" content={metadata.page.description || ''} />
      <meta
        name="keywords"
        content={Array.isArray(metadata.page.keywords) ? metadata.page.keywords.join(', ') : ''}
      />
      <meta name="author" content={metadata.page.author || ''} />
      <meta name="robots" content={robotsContent.join(', ')} />

      {/* Canonical URL */}
      {metadata.page.canonical && <link rel="canonical" href={metadata.page.canonical} />}

      {/* Open Graph Tags */}
      <meta property="og:title" content={metadata.openGraph.title} />
      <meta property="og:description" content={metadata.openGraph.description} />
      <meta property="og:type" content={metadata.openGraph.type} />
      <meta property="og:url" content={metadata.openGraph.url} />
      <meta property="og:image" content={metadata.openGraph.image} />
      <meta property="og:site_name" content={metadata.openGraph.siteName} />
      <meta property="og:locale" content={metadata.openGraph.locale || 'en_US'} />

      {/* Article-specific Open Graph tags */}
      {metadata.openGraph.publishedTime && (
        <meta property="article:published_time" content={metadata.openGraph.publishedTime} />
      )}
      {metadata.openGraph.modifiedTime && (
        <meta property="article:modified_time" content={metadata.openGraph.modifiedTime} />
      )}
      {metadata.openGraph.section && (
        <meta property="article:section" content={metadata.openGraph.section} />
      )}
      {metadata.openGraph.tags?.map((tag, index) => (
        <meta key={index} property="article:tag" content={tag} />
      ))}

      {/* Twitter Card Tags */}
      <meta name="twitter:card" content={metadata.twitter.card} />
      <meta name="twitter:title" content={metadata.twitter.title} />
      <meta name="twitter:description" content={metadata.twitter.description} />
      <meta name="twitter:image" content={metadata.twitter.image} />
      <meta name="twitter:site" content={metadata.twitter.site} />
      {metadata.twitter.creator && (
        <meta name="twitter:creator" content={metadata.twitter.creator} />
      )}

      {/* Structured Data */}
      {metadata.structuredData && (
        <script type="application/ld+json">{JSON.stringify(metadata.structuredData)}</script>
      )}

      {/* Breadcrumbs Structured Data */}
      {metadata.breadcrumbs && metadata.breadcrumbs.length > 0 && (
        <script type="application/ld+json">
          {JSON.stringify(seoService.generateBreadcrumbSchema(metadata.breadcrumbs))}
        </script>
      )}

      {/* Additional Meta Tags */}
      <meta name="format-detection" content="telephone=no" />
      <meta name="theme-color" content="#000000" />
      <meta name="apple-mobile-web-app-capable" content="yes" />
      <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
      <meta name="apple-mobile-web-app-title" content={metadata.page.title} />

      {/* PWA Meta Tags */}
      <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
      <link rel="manifest" href="/manifest.json" />

      {children}
    </Helmet>
  );
};

export default SEO;
