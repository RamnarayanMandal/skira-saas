/**
 * SEO Types and Interfaces
 * Comprehensive type definitions for SEO metadata management
 */

export interface SEOConfig {
  title: string;
  description: string;
  keywords: string;
  author: string;
  siteUrl: string;
  image: string;
  twitterHandle: string;
}

export interface PageSEO {
  title?: string;
  description?: string;
  keywords?: string[];
  image?: string;
  url?: string;
  type?: 'website' | 'article' | 'product' | 'profile';
  publishedTime?: string;
  modifiedTime?: string;
  section?: string;
  tags?: string[];
  author?: string;
  canonical?: string;
  noindex?: boolean;
  nofollow?: boolean;
}

export interface OpenGraphData {
  title: string;
  description: string;
  type: 'website' | 'article' | 'product' | 'profile';
  url: string;
  image: string;
  siteName: string;
  locale?: string;
  publishedTime?: string;
  modifiedTime?: string;
  section?: string;
  tags?: string[];
  author?: string;
}

export interface TwitterCardData {
  card: 'summary' | 'summary_large_image' | 'app' | 'player';
  title: string;
  description: string;
  image: string;
  site: string;
  creator?: string;
}

export interface StructuredData {
  '@context': string;
  '@type': string;
  name?: string;
  description?: string;
  url?: string;
  logo?: string;
  headline?: string;
  datePublished?: string;
  dateModified?: string;
  author?: {
    '@type': string;
    name: string;
  };
  itemListElement?: Array<{
    '@type': string;
    position: number;
    name: string;
    item: string;
  }>;
  contactPoint?: {
    '@type': string;
    telephone?: string;
    contactType?: string;
    email?: string;
  };
  address?: {
    '@type': string;
    addressCountry?: string;
    addressRegion?: string;
    addressLocality?: string;
  };
  sameAs?: string[];
  potentialAction?: {
    '@type': string;
    target: string;
  };
  [key: string]: unknown; // Allow additional properties
}

export interface BreadcrumbItem {
  name: string;
  url: string;
}

export interface SEOMetadata {
  page: PageSEO;
  openGraph: OpenGraphData;
  twitter: TwitterCardData;
  structuredData?: StructuredData;
  breadcrumbs?: BreadcrumbItem[];
}
