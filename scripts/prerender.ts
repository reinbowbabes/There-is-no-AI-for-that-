/// <reference types="node" />
import fs from 'node:fs';
import path from 'node:path';
import {TOOLS} from '../src/data/tools.ts';
import {renderRoute} from '../src/entry-server.tsx';
import {
  ARCHIVE_CATEGORIES,
  getCategoryPath,
  getToolPath,
  parseRoute,
} from '../src/lib/routes.ts';
import {getPageSeo, renderHeadSeoHtml, resolveSiteUrl} from '../src/lib/seo.ts';

const ROOT_DIR = path.resolve(import.meta.dirname, '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const PUBLIC_DIR = path.join(ROOT_DIR, 'public');

function ensureDir(dirPath: string) {
  fs.mkdirSync(dirPath, {recursive: true});
}

function writeRouteHtml(templateHtml: string, routePath: string, siteUrl: string) {
  const parsedRoute = parseRoute(routePath);
  const seo = getPageSeo(parsedRoute, siteUrl);
  const headSeoHtml = renderHeadSeoHtml(seo);
  const appHtml = renderRoute(routePath);

  let html = templateHtml.replace(
    /<!--seo:start-->[\s\S]*?<!--seo:end-->/,
    `<!--seo:start-->\n    ${headSeoHtml}\n    <!--seo:end-->`,
  );

  html = html.replace('<div id="root"></div>', `<div id="root">${appHtml}</div>`);

  const targetFile =
    routePath === '/'
      ? path.join(DIST_DIR, 'index.html')
      : path.join(DIST_DIR, routePath.replace(/^\/+/, ''), 'index.html');

  ensureDir(path.dirname(targetFile));
  fs.writeFileSync(targetFile, html, 'utf-8');
}

function buildSitemapXml(routes: string[], siteUrl: string): string {
  const today = new Date().toISOString().split('T')[0];
  const entries = routes.map((routePath) => {
    const loc = routePath === '/' ? `${siteUrl}/` : `${siteUrl}${routePath}`;
    const priority = routePath === '/' ? '1.0' : routePath.startsWith('/category/') ? '0.8' : '0.7';
    return [
      '  <url>',
      `    <loc>${loc}</loc>`,
      `    <lastmod>${today}</lastmod>`,
      `    <changefreq>weekly</changefreq>`,
      `    <priority>${priority}</priority>`,
      '  </url>',
    ].join('\n');
  });

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...entries,
    '</urlset>',
    '',
  ].join('\n');
}

function buildRobotsTxt(siteUrl: string): string {
  return [
    'User-agent: *',
    'Allow: /',
    '',
    `Sitemap: ${siteUrl}/sitemap.xml`,
    '',
  ].join('\n');
}

function prerender() {
  const templatePath = path.join(DIST_DIR, 'index.html');
  if (!fs.existsSync(templatePath)) {
    throw new Error('dist/index.html not found. Run `vite build` before prerendering.');
  }

  const templateHtml = fs.readFileSync(templatePath, 'utf-8');
  const siteUrl = resolveSiteUrl(process.env.SITE_URL || process.env.APP_URL);

  const categoryRoutes = ARCHIVE_CATEGORIES.map((category) => getCategoryPath(category));
  const toolRoutes = TOOLS.map((tool) => getToolPath(tool));
  const allRoutes = ['/', ...categoryRoutes, ...toolRoutes];

  for (const routePath of allRoutes) {
    writeRouteHtml(templateHtml, routePath, siteUrl);
  }

  const sitemapXml = buildSitemapXml(allRoutes, siteUrl);
  const robotsTxt = buildRobotsTxt(siteUrl);

  ensureDir(PUBLIC_DIR);
  fs.writeFileSync(path.join(PUBLIC_DIR, 'sitemap.xml'), sitemapXml, 'utf-8');
  fs.writeFileSync(path.join(PUBLIC_DIR, 'robots.txt'), robotsTxt, 'utf-8');

  fs.writeFileSync(path.join(DIST_DIR, 'sitemap.xml'), sitemapXml, 'utf-8');
  fs.writeFileSync(path.join(DIST_DIR, 'robots.txt'), robotsTxt, 'utf-8');

  console.log(
    `Prerendered ${allRoutes.length} static routes (1 home, ${categoryRoutes.length} categories, ${toolRoutes.length} tools) and generated sitemap.xml & robots.txt.`,
  );
}

prerender();
