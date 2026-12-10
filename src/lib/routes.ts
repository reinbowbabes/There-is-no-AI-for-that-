import {TOOLS, ToolCategory, ToolEntry} from '../data/tools.ts';

export const ARCHIVE_CATEGORIES: readonly ToolCategory[] = [
  'Design & Craft',
  'Writing & Notes',
  'Privacy & Web',
  'Browser Utilities',
  'Audio & Music',
  'Math & Science',
  'Maps & Field',
  'Indie Web & Files',
  'Studio Originals',
] as const;

export const CATEGORY_DESCRIPTIONS: Record<ToolCategory, string> = {
  'Design & Craft':
    'Tactile illustration, vector, photo, and typography tools built for human hands and deliberate visual craft—never prompt sliders.',
  'Writing & Notes':
    'Local-first Markdown editors, plain-text notebooks, and rule-based prose utilities that respect your voice and keep your words yours.',
  'Privacy & Web':
    'Hardened browsers, encrypted messaging, clean search engines, and cookie-free analytics with zero inbox scanning or tracking.',
  'Browser Utilities':
    'Fast, deterministic utilities for PDFs, media transcoding, file transfers, encoding, and diagrams without paywalls or cloud bloat.',
  'Audio & Music':
    'Open-source DAWs, modular synthesizers, drum machines, score engravers, and crisp waveform editors built for human musicianship.',
  'Math & Science':
    'Deterministic computer algebra systems, graphing engines, electronics CAD, planetariums, and research libraries with zero hallucination.',
  'Maps & Field':
    'Offline OpenStreetMap navigators, GIS suites, GPX track editors, and marine chartplotters built for real-world exploration.',
  'Indie Web & Files':
    'Featherweight file searchers, local encryption vaults, sync tools, static site builders, and distraction-free readers you own outright.',
  'Studio Originals':
    'Focused, zero-server creative tools built in-house by Reinbow Studios for makers who value typography, speed, and human taste.',
};

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function normalizePathname(pathname: string): string {
  const clean = pathname.split('?')[0].split('#')[0];
  if (!clean || clean === '/') {
    return '/';
  }
  return clean.replace(/\/+$/, '') || '/';
}

export function getToolSlug(tool: ToolEntry): string {
  return slugify(tool.name);
}

export function getToolPath(tool: ToolEntry): string {
  return `/tool/${getToolSlug(tool)}`;
}

export function getCategorySlug(category: ToolCategory): string {
  return slugify(category);
}

export function getCategoryPath(category: ToolCategory): string {
  return `/category/${getCategorySlug(category)}`;
}

export function getToolBySlug(slug: string): ToolEntry | undefined {
  return TOOLS.find((tool) => getToolSlug(tool) === slug);
}

export function getCategoryBySlug(slug: string): ToolCategory | undefined {
  return ARCHIVE_CATEGORIES.find((category) => getCategorySlug(category) === slug);
}

export function getRelatedTools(tool: ToolEntry, limit = 3): ToolEntry[] {
  return TOOLS.filter(
    (candidate) => candidate.category === tool.category && candidate.id !== tool.id,
  ).slice(0, limit);
}

export type ParsedRoute =
  | {type: 'home'}
  | {type: 'tool'; slug: string; tool?: ToolEntry}
  | {type: 'category'; slug: string; category?: ToolCategory}
  | {type: 'not-found'};

export function parseRoute(pathname: string): ParsedRoute {
  const normalized = normalizePathname(pathname);

  if (normalized === '/') {
    return {type: 'home'};
  }

  const toolMatch = /^\/tool\/([^/]+)$/.exec(normalized);
  if (toolMatch) {
    const slug = decodeURIComponent(toolMatch[1]);
    return {
      type: 'tool',
      slug,
      tool: getToolBySlug(slug),
    };
  }

  const categoryMatch = /^\/category\/([^/]+)$/.exec(normalized);
  if (categoryMatch) {
    const slug = decodeURIComponent(categoryMatch[1]);
    return {
      type: 'category',
      slug,
      category: getCategoryBySlug(slug),
    };
  }

  return {type: 'not-found'};
}
