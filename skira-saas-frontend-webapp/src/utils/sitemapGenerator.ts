/**
 * Sitemap Generator
 * Generates XML sitemap for search engines
 */

import seoService from '@/services/seoService';

export class SitemapGenerator {
  static generateXML(): string {
    const sitemapData = seoService.generateSitemapData();

    const urlEntries = sitemapData
      .map(
        entry => `  <url>
    <loc>${entry.url}</loc>
    <lastmod>${entry.lastModified}</lastmod>
    <changefreq>${entry.changeFrequency}</changefreq>
    <priority>${entry.priority}</priority>
  </url>`
      )
      .join('\n');

    return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urlEntries}
</urlset>`;
  }

  static generateRobotsTxt(): string {
    return seoService.getRobotsTxt();
  }
}

// Export utility functions for use in build process
export const generateSitemap = (): string => SitemapGenerator.generateXML();
export const generateRobots = (): string => SitemapGenerator.generateRobotsTxt();

export default SitemapGenerator;
