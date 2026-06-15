/**
 * SEO Service
 * Centralized SEO management with enterprise-grade features
 */

import { config } from '@/config/environment';
import type {
  SEOConfig,
  PageSEO,
  OpenGraphData,
  TwitterCardData,
  StructuredData,
  SEOMetadata,
  BreadcrumbItem,
} from '@/types/seo';

class SEOService {
  private defaultConfig: SEOConfig;

  constructor() {
    this.defaultConfig = {
      title: config.getTyped<string>('seo.title'),
      description: config.getTyped<string>('seo.description'),
      keywords: config.getTyped<string>('seo.keywords'),
      author: config.getTyped<string>('seo.author'),
      siteUrl: config.getTyped<string>('seo.siteUrl'),
      image: config.getTyped<string>('seo.image'),
      twitterHandle: config.getTyped<string>('seo.twitterHandle'),
    };
  }

  /**
   * Generate complete SEO metadata for a page
   */
  generateMetadata(pageSEO: Partial<PageSEO> = {}): SEOMetadata {
    const title = pageSEO.title
      ? `${pageSEO.title} | ${this.defaultConfig.title}`
      : this.defaultConfig.title;
    const description = pageSEO.description || this.defaultConfig.description;
    const image = pageSEO.image || this.defaultConfig.image;
    const url = pageSEO.url
      ? `${this.defaultConfig.siteUrl}${pageSEO.url}`
      : this.defaultConfig.siteUrl;

    return {
      page: {
        title,
        description,
        keywords: pageSEO.keywords || this.defaultConfig.keywords.split(', '),
        image,
        url,
        type: pageSEO.type || 'website',
        author: pageSEO.author || this.defaultConfig.author,
        canonical: pageSEO.canonical || url,
        noindex: pageSEO.noindex || false,
        nofollow: pageSEO.nofollow || false,
        ...pageSEO,
      },
      openGraph: this.generateOpenGraph(title, description, image, url, pageSEO),
      twitter: this.generateTwitterCard(title, description, image),
      structuredData: this.generateStructuredData(pageSEO),
    };
  }

  /**
   * Generate Open Graph metadata
   */
  private generateOpenGraph(
    title: string,
    description: string,
    image: string,
    url: string,
    pageSEO: Partial<PageSEO>
  ): OpenGraphData {
    return {
      title,
      description,
      type: pageSEO.type || 'website',
      url,
      image,
      siteName: this.defaultConfig.title,
      locale: 'en_US',
      publishedTime: pageSEO.publishedTime,
      modifiedTime: pageSEO.modifiedTime,
      section: pageSEO.section,
      tags: pageSEO.tags,
      author: pageSEO.author || this.defaultConfig.author,
    };
  }

  /**
   * Generate Twitter Card metadata
   */
  private generateTwitterCard(title: string, description: string, image: string): TwitterCardData {
    return {
      card: 'summary_large_image',
      title,
      description,
      image,
      site: this.defaultConfig.twitterHandle,
      creator: this.defaultConfig.twitterHandle,
    };
  }

  /**
   * Generate structured data (JSON-LD)
   */
  private generateStructuredData(pageSEO: Partial<PageSEO> = {}): StructuredData {
    const baseStructuredData: StructuredData = {
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      name: this.defaultConfig.title,
      description: this.defaultConfig.description,
      url: this.defaultConfig.siteUrl,
      logo: this.defaultConfig.image,
      contactPoint: {
        '@type': 'ContactPoint',
        contactType: 'Customer Service',
        email: 'support@skira.com',
      },
      address: {
        '@type': 'PostalAddress',
        addressCountry: 'IN',
        addressRegion: 'Mumbai',
        addressLocality: 'Mumbai',
      },
      sameAs: [
        'https://twitter.com/SkiraEnterprise',
        'https://linkedin.com/company/skira-enterprise',
        'https://github.com/skira-enterprise',
      ],
      potentialAction: {
        '@type': 'SearchAction',
        target: `${this.defaultConfig.siteUrl}/search?q={search_term_string}`,
      },
    };

    // Customize based on page type
    if (pageSEO.type === 'article') {
      return {
        ...baseStructuredData,
        '@type': 'Article',
        headline: pageSEO.title,
        datePublished: pageSEO.publishedTime,
        dateModified: pageSEO.modifiedTime,
        author: {
          '@type': 'Person',
          name: pageSEO.author || this.defaultConfig.author,
        },
      };
    }

    return baseStructuredData;
  }

  /**
   * Generate breadcrumb structured data
   */
  generateBreadcrumbSchema(breadcrumbs: BreadcrumbItem[]): StructuredData {
    return {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: breadcrumbs.map((item, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: item.name,
        item: `${this.defaultConfig.siteUrl}${item.url}`,
      })),
    };
  }

  /**
   * Page-specific SEO configurations
   */
  getPageSEO(page: string): Partial<PageSEO> {
    const pageConfigs: Record<string, Partial<PageSEO>> = {
      '/': {
        title: 'Home',
        description:
          'Enterprise API management platform with real-time analytics and comprehensive security',
        keywords: ['API management', 'enterprise software', 'real-time analytics', 'dashboard'],
      },
      '/login': {
        title: 'Login',
        description: 'Secure login to your Skira Enterprise account',
        keywords: ['login', 'authentication', 'secure access'],
        noindex: true,
      },
      '/dashboard': {
        title: 'Dashboard',
        description: 'Enterprise API management dashboard with real-time analytics and monitoring',
        keywords: ['dashboard', 'analytics', 'API monitoring', 'enterprise'],
      },
      '/dashboard/api-keys': {
        title: 'API Key Management',
        description: 'Manage and monitor your API keys with advanced security features',
        keywords: ['API keys', 'security', 'access management', 'authentication'],
      },
      '/dashboard/analytics': {
        title: 'Analytics & Insights',
        description: 'Comprehensive analytics and insights for your API usage and performance',
        keywords: ['analytics', 'insights', 'API metrics', 'performance monitoring'],
      },
      '/dashboard/notifications': {
        title: 'Notification Management',
        description: 'Advanced notification system with SMS, email, and webhook delivery',
        keywords: ['notifications', 'SMS', 'email', 'webhooks', 'messaging'],
      },
      '/dashboard/webhooks': {
        title: 'Webhook Management',
        description: 'Configure and manage webhooks for real-time event notifications',
        keywords: ['webhooks', 'real-time', 'events', 'notifications', 'integration'],
      },
      '/dashboard/settings': {
        title: 'Settings',
        description: 'Manage your account settings, preferences, and security options',
        keywords: ['settings', 'account', 'preferences', 'security', 'configuration'],
        noindex: true,
      },
      '/pricing': {
        title: 'Pricing Plans',
        description: 'Flexible pricing plans for businesses of all sizes with transparent features',
        keywords: ['pricing', 'plans', 'business', 'enterprise', 'subscription'],
      },
      '/checkout': {
        title: 'Checkout',
        description: 'Secure checkout process for Skira Enterprise subscription',
        keywords: ['checkout', 'payment', 'subscription', 'billing'],
        noindex: true,
      },
    };

    return pageConfigs[page] || {};
  }

  /**
   * Generate sitemap data
   */
  generateSitemapData(): Array<{
    url: string;
    lastModified: string;
    changeFrequency: 'always' | 'hourly' | 'daily' | 'weekly' | 'monthly' | 'yearly' | 'never';
    priority: number;
  }> {
    const pages = [
      { path: '/', changeFrequency: 'daily' as const, priority: 1.0 },
      { path: '/login', changeFrequency: 'monthly' as const, priority: 0.3 },
      { path: '/dashboard', changeFrequency: 'daily' as const, priority: 0.9 },
      { path: '/dashboard/api-keys', changeFrequency: 'daily' as const, priority: 0.8 },
      { path: '/dashboard/analytics', changeFrequency: 'daily' as const, priority: 0.8 },
      { path: '/dashboard/notifications', changeFrequency: 'weekly' as const, priority: 0.7 },
      { path: '/dashboard/webhooks', changeFrequency: 'weekly' as const, priority: 0.7 },
      { path: '/pricing', changeFrequency: 'monthly' as const, priority: 0.8 },
    ];

    return pages.map(page => ({
      url: `${this.defaultConfig.siteUrl}${page.path}`,
      lastModified: new Date().toISOString(),
      changeFrequency: page.changeFrequency,
      priority: page.priority,
    }));
  }

  /**
   * Get robots.txt content
   */
  getRobotsTxt(): string {
    const isProduction = config.getTyped<string>('app.environment') === 'production';

    if (!isProduction) {
      return `User-agent: *
Disallow: /

# Development environment - not for indexing`;
    }

    return `User-agent: *
Allow: /
Disallow: /api/
Disallow: /admin/
Disallow: /dashboard/settings
Disallow: /checkout
Disallow: /login

Sitemap: ${this.defaultConfig.siteUrl}/sitemap.xml

# Enterprise API Management Platform
# Contact: support@skira.com`;
  }
}

export const seoService = new SEOService();
export default seoService;
