export type ToolCategory =
  | 'Design & Craft'
  | 'Writing & Notes'
  | 'Privacy & Web'
  | 'Browser Utilities'
  | 'Studio Originals';

export const TOOL_CATEGORIES: readonly ('All' | ToolCategory)[] = [
  'All',
  'Design & Craft',
  'Writing & Notes',
  'Privacy & Web',
  'Browser Utilities',
  'Studio Originals',
] as const;

export interface ToolEntry {
  /** Sequential catalog number (e.g., 1, 2, 3...) */
  id: number;
  /** Official name of the software or utility */
  name: string;
  /** Direct external URL, or "#coming-soon" / "" when pending */
  url: string;
  /** Primary editorial archive section */
  category: ToolCategory;
  /** Concise description of the AI bloat or bloated suite it replaces */
  replaces: string;
  /** Calm editorial note explaining why this deterministic tool belongs here */
  note: string;
}

/**
 * HOW TO ADD NEW TOOLS TO THE ARCHIVE:
 * 1. Copy one of the commented-out template objects at the bottom of the `TOOLS` array.
 * 2. Increment `id` sequentially (e.g., 26, 27...).
 * 3. Fill in `name`, `url` (use "#coming-soon" if not yet published), `category`, `replaces`, and `note`.
 * 4. Save this file—the counter badge, search index, and category filters update automatically.
 */
export const TOOLS: ToolEntry[] = [
  {
    id: 1,
    name: 'Procreate',
    url: 'https://procreate.com',
    category: 'Design & Craft',
    replaces: 'AI image generators & bloated subscription illustration suites',
    note: 'Famous for its explicit anti-AI pledge—built purely for human hands, tactile brushes, and a single one-time purchase.',
  },
  {
    id: 2,
    name: 'Cara',
    url: 'https://cara.app',
    category: 'Design & Craft',
    replaces: 'AI-scraped art portfolios & algorithmic social feeds',
    note: 'An artist-run portfolio and social platform with built-in anti-AI scraping protection and zero generative sludge.',
  },
  {
    id: 3,
    name: 'Excalidraw',
    url: 'https://excalidraw.com',
    category: 'Design & Craft',
    replaces: 'Over-engineered AI diagramming assistants',
    note: 'Opens straight into a fast, hand-drawn virtual whiteboard in your browser with zero sign-up required.',
  },
  {
    id: 4,
    name: 'Photopea',
    url: 'https://www.photopea.com',
    category: 'Design & Craft',
    replaces: 'Heavy cloud subscriptions & sluggish AI photo editors',
    note: 'A full layer-based PSD and image editor running 100% client-side in your browser tab without uploading your files.',
  },
  {
    id: 5,
    name: 'Squoosh',
    url: 'https://squoosh.app',
    category: 'Design & Craft',
    replaces: 'Server-side image compressors with usage paywalls',
    note: "Google's open-source, offline-capable image optimizer that shrinks photos locally using deterministic codecs.",
  },
  {
    id: 6,
    name: 'iA Writer',
    url: 'https://ia.net/writer',
    category: 'Writing & Notes',
    replaces: 'AI-autocompleting word processors that rewrite your voice',
    note: 'Stripped-down Markdown writing space designed to keep you focused on your own sentences instead of robot suggestions.',
  },
  {
    id: 7,
    name: 'Obsidian',
    url: 'https://obsidian.md',
    category: 'Writing & Notes',
    replaces: 'Cloud-locked AI knowledge bases',
    note: 'Stores your notes as plain local Markdown files on your device—fast, private, and readable forever without proprietary servers.',
  },
  {
    id: 8,
    name: 'Joplin',
    url: 'https://joplinapp.org',
    category: 'Writing & Notes',
    replaces: 'Subscription note apps bloated with AI summaries',
    note: 'Open-source, end-to-end encrypted notebook that keeps your thoughts yours without upselling assistant add-ons.',
  },
  {
    id: 9,
    name: 'Standard Notes',
    url: 'https://standardnotes.com',
    category: 'Writing & Notes',
    replaces: 'Data-mining cloud note platforms',
    note: 'Audited, encrypted note-taking built for 100-year longevity and zero algorithmic interference.',
  },
  {
    id: 10,
    name: 'Hemingway Editor',
    url: 'https://hemingwayapp.com',
    category: 'Writing & Notes',
    replaces: 'Generative AI rewriters that flatten your personality',
    note: 'Uses deterministic grammar rules to highlight passive voice and tangled sentences so you sharpen your own writing.',
  },
  {
    id: 11,
    name: 'Vivaldi',
    url: 'https://vivaldi.com',
    category: 'Privacy & Web',
    replaces: 'Browsers cramming AI sidebars and chatbots into every tab',
    note: 'Publicly rejected generative AI integration to focus purely on human-controlled tabs, notes, and customization.',
  },
  {
    id: 12,
    name: 'LibreWolf',
    url: 'https://librewolf.net',
    category: 'Privacy & Web',
    replaces: 'Telemetry-heavy mainstream browsers',
    note: 'A hardened, open-source Firefox fork stripped of telemetry, pocket clutter, and unwanted AI experiments.',
  },
  {
    id: 13,
    name: 'Kagi Search',
    url: 'https://kagi.com',
    category: 'Privacy & Web',
    replaces: 'Ad-stuffed search engines buried under hallucinated AI overviews',
    note: 'Paid, ad-free search where AI features stay strictly opt-in and real human web pages actually rank first.',
  },
  {
    id: 14,
    name: 'Tuta Mail',
    url: 'https://tuta.com',
    category: 'Privacy & Web',
    replaces: 'Email inboxes scanning your messages to train AI models',
    note: 'Quantum-resistant, end-to-end encrypted email and calendar built in Germany with zero ad tracking or inbox scanning.',
  },
  {
    id: 15,
    name: 'Plausible Analytics',
    url: 'https://plausible.io',
    category: 'Privacy & Web',
    replaces: 'Bloated tracking scripts & opaque predictive dashboards',
    note: 'A lightweight (< 1 KB), cookie-free website analytics dashboard that fits on one calm, readable page.',
  },
  {
    id: 16,
    name: 'Stirling-PDF',
    url: 'https://www.stirlingpdf.com',
    category: 'Browser Utilities',
    replaces: 'Sketchy PDF websites charging $20/mo just to merge two files',
    note: 'Locally hosted, deterministic PDF Swiss-army knife for merging, splitting, and compressing documents cleanly.',
  },
  {
    id: 17,
    name: 'CyberChef',
    url: 'https://gchq.github.io/CyberChef',
    category: 'Browser Utilities',
    replaces: 'Dozens of ad-riddled encoding, formatting, and conversion sites',
    note: 'Runs 100% in your browser to decode, format, hash, and transform text or files without sending a single byte to a server.',
  },
  {
    id: 18,
    name: 'Regex101',
    url: 'https://regex101.com',
    category: 'Browser Utilities',
    replaces: 'Guessing regular expressions through slow chatbot prompts',
    note: 'Instant, deterministic pattern-matching debugger with real-time rule breakdowns and zero latency.',
  },
  {
    id: 19,
    name: 'Carrd',
    url: 'https://carrd.co',
    category: 'Browser Utilities',
    replaces: 'Complex AI website builders that generate generic templates',
    note: 'Pure, single-page site builder crafted by one indie maker—clean blocks, fast publishing, and zero bloat.',
  },
  {
    id: 20,
    name: 'LocalSend',
    url: 'https://localsend.org',
    category: 'Browser Utilities',
    replaces: 'Cloud file-transfer links & messaging apps that compress your media',
    note: 'Open-source AirDrop alternative that beams full-resolution files directly across devices over local Wi-Fi.',
  },
  {
    id: 21,
    name: 'Coolors',
    url: 'https://coolors.co',
    category: 'Studio Originals',
    replaces: 'Overcomplicated color-theory generators',
    note: 'Tap the spacebar to lock and refine harmonious color palettes in seconds with direct hex-code control.',
  },
  {
    id: 22,
    name: 'Penpot',
    url: 'https://penpot.app',
    category: 'Studio Originals',
    replaces: 'Closed, AI-upselling UI design suites',
    note: 'Open-source, web-based design and prototyping studio built on open web standards for designers and developers.',
  },
  {
    id: 23,
    name: 'Simple Analytics',
    url: 'https://www.simpleanalytics.com',
    category: 'Studio Originals',
    replaces: 'Invasive behavioral tracking suites',
    note: 'Clean, privacy-first traffic metrics that respect visitors and give builders clear numbers without dark patterns.',
  },
  {
    id: 24,
    name: 'StatusHD',
    url: '#coming-soon',
    category: 'Studio Originals',
    replaces: 'Blurry social uploads & server-side media compressors',
    note: '100% client-side photo sharpener and video optimizer that keeps WhatsApp Status uploads crisp without leaving your phone.',
  },
  {
    id: 25,
    name: 'Reinbow Carousels',
    url: '#coming-soon',
    category: 'Studio Originals',
    replaces: 'Generic AI carousel generators with robotic copy',
    note: 'Zero-server 1080×1920 editorial canvas built for makers who care about typography, warm palettes, and human taste.',
  },

  // --- TEMPLATE ENTRIES FOR FUTURE EXPANSION (UNCOMMENT TO USE) ---
  // {
  //   id: 26,
  //   name: 'Example Deterministic Tool',
  //   url: 'https://example.com',
  //   category: 'Browser Utilities', // Choose: 'Design & Craft' | 'Writing & Notes' | 'Privacy & Web' | 'Browser Utilities' | 'Studio Originals'
  //   replaces: 'Bloated cloud tool with mandatory AI prompts',
  //   note: 'Short, calm editorial note describing how this tool respects user craft and runs locally.',
  // },
  // {
  //   id: 27,
  //   name: 'Upcoming Studio Utility',
  //   url: '#coming-soon', // Displays "Studio Slot — URL Pending" badge automatically
  //   category: 'Studio Originals',
  //   replaces: 'Subscription wrappers around simple browser APIs',
  //   note: 'Crafted to solve one specific problem cleanly without servers, accounts, or generative sludge.',
  // },
];
