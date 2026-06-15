/**
 * SEO Assets Generator
 * Generates robots.txt and sitemap.xml during build process
 */

import { writeFileSync, mkdirSync } from 'fs';
import { join } from 'path';

const distDir = join(process.cwd(), 'dist');

// Ensure dist directory exists
try {
  mkdirSync(distDir, { recursive: true });
} catch (error) {
  // Directory already exists
}

// Since we can't import TypeScript modules directly, we'll recreate the essential functionality
const generateRobots = () => {
  const isProduction = process.env.NODE_ENV === 'production';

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

Sitemap: https://app.skira.com/sitemap.xml

# Enterprise API Management Platform
# Contact: support@skira.com`;
};

const generateSitemap = () => {
  const pages = [
    { path: '/', changeFrequency: 'daily', priority: 1.0 },
    { path: '/dashboard', changeFrequency: 'daily', priority: 0.9 },
    { path: '/dashboard/api-keys', changeFrequency: 'daily', priority: 0.8 },
    { path: '/dashboard/analytics', changeFrequency: 'daily', priority: 0.8 },
    { path: '/dashboard/notifications', changeFrequency: 'weekly', priority: 0.7 },
    { path: '/dashboard/webhooks', changeFrequency: 'weekly', priority: 0.7 },
    { path: '/pricing', changeFrequency: 'monthly', priority: 0.8 },
  ];

  const siteUrl = process.env.VITE_SEO_SITE_URL || 'https://app.skira.com';
  const lastModified = new Date().toISOString();

  const urlEntries = pages
    .map(
      page => `  <url>
    <loc>${siteUrl}${page.path}</loc>
    <lastmod>${lastModified}</lastmod>
    <changefreq>${page.changeFrequency}</changefreq>
    <priority>${page.priority}</priority>
  </url>`
    )
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urlEntries}
</urlset>`;
};

try {
  // Generate and write robots.txt
  const robotsContent = generateRobots();
  writeFileSync(join(distDir, 'robots.txt'), robotsContent);
  console.log('✅ Generated robots.txt');

  // Generate and write sitemap.xml
  const sitemapContent = generateSitemap();
  writeFileSync(join(distDir, 'sitemap.xml'), sitemapContent);
  console.log('✅ Generated sitemap.xml');

  console.log('🎉 SEO assets generation completed successfully!');
} catch (error) {
  console.error('❌ Error generating SEO assets:', error);
  process.exit(1);
}
