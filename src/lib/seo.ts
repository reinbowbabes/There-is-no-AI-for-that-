import {ToolCategory} from '../data/tools.ts';
import {ParsedRoute, getCategoryPath, getToolPath} from './routes.ts';

export const DEFAULT_SITE_URL = 'https://thereisnoaiforthat.com';

export interface PageSeo {
  title: string;
  description: string;
  canonicalPath: string;
  canonicalUrl: string;
  ogType: 'website' | 'article';
  jsonLd?: Record<string, unknown>;
}

const SCHEMA_CATEGORY_MAP: Record<ToolCategory, string> = {
  'Design & Craft': 'DesignApplication',
  'Writing & Notes': 'ProductivityApplication',
  'Privacy & Web': 'SecurityApplication',
  'Browser Utilities': 'UtilitiesApplication',
  'Audio & Music': 'MultimediaApplication',
  'Math & Science': 'EducationalApplication',
  'Maps & Field': 'UtilitiesApplication',
  'Indie Web & Files': 'UtilitiesApplication',
  'Studio Originals': 'UtilitiesApplication',
};

export function resolveSiteUrl(rawUrl?: string): string {
  if (!rawUrl || rawUrl === 'MY_APP_URL') {
    return DEFAULT_SITE_URL;
  }
  return rawUrl.replace(/\/+$/, '');
}

export function getPageSeo(route: ParsedRoute, siteUrl: string): PageSeo {
  const baseUrl = resolveSiteUrl(siteUrl);

  if (route.type === 'tool' && route.tool) {
    const tool = route.tool;
    const canonicalPath = getToolPath(tool);
    const canonicalUrl = `${baseUrl}${canonicalPath}`;
    const hasExternalUrl = Boolean(tool.url && tool.url !== '#coming-soon');

    return {
      title: `${tool.name}: Zero-AI Alternative to ${tool.replaces} | There Is No AI For That`,
      description: tool.note,
      canonicalPath,
      canonicalUrl,
      ogType: 'website',
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'SoftwareApplication',
        name: tool.name,
        applicationCategory: SCHEMA_CATEGORY_MAP[tool.category],
        url: hasExternalUrl ? tool.url : canonicalUrl,
        description: tool.note,
      },
    };
  }

  if (route.type === 'category' && route.category) {
    const category = route.category;
    const canonicalPath = getCategoryPath(category);
    const canonicalUrl = `${baseUrl}${canonicalPath}`;

    return {
      title: `Best Zero-AI ${category} Tools | There Is No AI For That`,
      description: `Browse curated, deterministic ${category} tools with zero generative AI bloat.`,
      canonicalPath,
      canonicalUrl,
      ogType: 'website',
    };
  }

  return {
    title: 'There Is No AI For That — Curated Archive of Zero-AI Tools',
    description:
      'A curated directory of fast, deterministic software built on human craft—without chatbots, hallucinated guesses, or prompt harvesting.',
    canonicalPath: '/',
    canonicalUrl: `${baseUrl}/`,
    ogType: 'website',
  };
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function renderHeadSeoHtml(seo: PageSeo): string {
  const title = escapeHtml(seo.title);
  const description = escapeHtml(seo.description);
  const canonicalUrl = escapeHtml(seo.canonicalUrl);

  const lines = [
    `<title>${title}</title>`,
    `<meta name="description" content="${description}" />`,
    `<link rel="canonical" href="${canonicalUrl}" />`,
    `<meta property="og:title" content="${title}" />`,
    `<meta property="og:description" content="${description}" />`,
    `<meta property="og:type" content="${seo.ogType}" />`,
    `<meta property="og:url" content="${canonicalUrl}" />`,
    `<meta property="og:site_name" content="There Is No AI For That" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${title}" />`,
    `<meta name="twitter:description" content="${description}" />`,
  ];

  if (seo.jsonLd) {
    const safeJson = JSON.stringify(seo.jsonLd).replace(/</g, '\\u003c');
    lines.push(`<script type="application/ld+json">${safeJson}</script>`);
  }

  return lines.join('\n    ');
}
