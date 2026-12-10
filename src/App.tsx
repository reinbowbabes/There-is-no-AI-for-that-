import {ArrowLeft, ArrowRight, ArrowUp, Search, X} from 'lucide-react';
import {FormEvent, useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {Footer} from './components/Footer.tsx';
import {AppLink, NavigationProvider} from './components/NavigationContext.tsx';
import {ToolCard} from './components/ToolCard.tsx';
import {TOOL_CATEGORIES, TOOLS, ToolCategory} from './data/tools.ts';
import {normalizePathname, parseRoute} from './lib/routes.ts';
import {getPageSeo, resolveSiteUrl} from './lib/seo.ts';
import {CategoryArchivePage} from './pages/CategoryArchivePage.tsx';
import {ToolDetailPage} from './pages/ToolDetailPage.tsx';

const FOLIO_SIZE = 25;

interface AppProps {
  initialPath?: string;
}

function pad3(value: number): string {
  return String(value).padStart(3, '0');
}

function pad2(value: number): string {
  return String(value).padStart(2, '0');
}

function updateClientHead(pathname: string) {
  if (typeof document === 'undefined' || typeof window === 'undefined') {
    return;
  }

  const route = parseRoute(pathname);
  const seo = getPageSeo(route, resolveSiteUrl(window.location.origin));

  document.title = seo.title;

  const setMeta = (selector: string, attr: 'name' | 'property', key: string, content: string) => {
    let el = document.head.querySelector<HTMLMetaElement>(selector);
    if (!el) {
      el = document.createElement('meta');
      el.setAttribute(attr, key);
      document.head.appendChild(el);
    }
    el.setAttribute('content', content);
  };

  setMeta('meta[name="description"]', 'name', 'description', seo.description);
  setMeta('meta[property="og:title"]', 'property', 'og:title', seo.title);
  setMeta('meta[property="og:description"]', 'property', 'og:description', seo.description);
  setMeta('meta[property="og:url"]', 'property', 'og:url', seo.canonicalUrl);
  setMeta('meta[name="twitter:title"]', 'name', 'twitter:title', seo.title);
  setMeta('meta[name="twitter:description"]', 'name', 'twitter:description', seo.description);

  let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!canonical) {
    canonical = document.createElement('link');
    canonical.setAttribute('rel', 'canonical');
    document.head.appendChild(canonical);
  }
  canonical.setAttribute('href', seo.canonicalUrl);

  const existingJsonLd = document.head.querySelector('script[type="application/ld+json"]');
  if (seo.jsonLd) {
    const script = existingJsonLd ?? document.createElement('script');
    script.setAttribute('type', 'application/ld+json');
    script.textContent = JSON.stringify(seo.jsonLd);
    if (!existingJsonLd) {
      document.head.appendChild(script);
    }
  } else if (existingJsonLd) {
    existingJsonLd.remove();
  }
}

export default function App({initialPath}: AppProps) {
  const [currentPath, setCurrentPath] = useState<string>(() =>
    normalizePathname(
      initialPath ?? (typeof window !== 'undefined' ? window.location.pathname : '/'),
    ),
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'All' | ToolCategory>('All');
  const [currentFolio, setCurrentFolio] = useState(1);
  const [jumpInput, setJumpInput] = useState('');
  const [highlightedToolId, setHighlightedToolId] = useState<number | null>(null);
  const [pendingScrollToolId, setPendingScrollToolId] = useState<number | null>(null);
  const [showFloatingPill, setShowFloatingPill] = useState(false);

  const mastheadRef = useRef<HTMLElement | null>(null);
  const gridTopRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(normalizePathname(window.location.pathname));
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    updateClientHead(currentPath);
  }, [currentPath]);

  const navigate = useCallback((href: string) => {
    const targetPath = normalizePathname(href);
    if (typeof window !== 'undefined') {
      if (targetPath !== normalizePathname(window.location.pathname)) {
        window.history.pushState(null, '', targetPath);
      }
      window.scrollTo({top: 0, behavior: 'auto'});
    }
    setCurrentPath(targetPath);
  }, []);

  const route = useMemo(() => parseRoute(currentPath), [currentPath]);

  // Observe masthead visibility to toggle the floating "Index & Top" pill
  useEffect(() => {
    if (route.type !== 'home' || typeof window === 'undefined') {
      setShowFloatingPill(false);
      return;
    }

    const mastheadEl = mastheadRef.current;
    if (!mastheadEl || typeof IntersectionObserver === 'undefined') {
      const handleScroll = () => {
        setShowFloatingPill(window.scrollY > 280);
      };
      handleScroll();
      window.addEventListener('scroll', handleScroll, {passive: true});
      return () => window.removeEventListener('scroll', handleScroll);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          setShowFloatingPill(!entry.isIntersecting);
        }
      },
      {threshold: 0},
    );

    observer.observe(mastheadEl);
    return () => observer.disconnect();
  }, [route.type]);

  // Clear card highlight after 2 seconds
  useEffect(() => {
    if (highlightedToolId === null) {
      return;
    }

    const timer = window.setTimeout(() => {
      setHighlightedToolId(null);
    }, 2000);

    return () => window.clearTimeout(timer);
  }, [highlightedToolId]);

  const isSearching = searchQuery.trim().length > 0;

  // When searching, match across the entire TOOLS array (ignoring Folio & category limits)
  const filteredTools = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();

    if (normalizedQuery) {
      return TOOLS.filter(
        (tool) =>
          tool.name.toLowerCase().includes(normalizedQuery) ||
          tool.replaces.toLowerCase().includes(normalizedQuery) ||
          tool.category.toLowerCase().includes(normalizedQuery) ||
          tool.note.toLowerCase().includes(normalizedQuery),
      );
    }

    if (selectedCategory === 'All') {
      return TOOLS;
    }

    return TOOLS.filter((tool) => tool.category === selectedCategory);
  }, [searchQuery, selectedCategory]);

  const totalFolios = Math.max(1, Math.ceil(filteredTools.length / FOLIO_SIZE));
  const safeFolio = Math.min(Math.max(1, currentFolio), totalFolios);

  const folioDescriptors = useMemo(() => {
    return Array.from({length: totalFolios}, (_, index) => {
      const folioNumber = index + 1;
      const startIdx = index * FOLIO_SIZE;
      const endIdx = Math.min(startIdx + FOLIO_SIZE, filteredTools.length);
      const startNum =
        selectedCategory === 'All'
          ? (filteredTools[startIdx]?.id ?? startIdx + 1)
          : startIdx + 1;
      const endNum =
        selectedCategory === 'All'
          ? (filteredTools[endIdx - 1]?.id ?? endIdx)
          : endIdx;

      return {
        folioNumber,
        rangeLabel: `#${pad3(startNum)}–${pad3(endNum)}`,
        startNum,
        endNum,
      };
    });
  }, [filteredTools, selectedCategory, totalFolios]);

  const activeFolioMeta = folioDescriptors[safeFolio - 1] ?? {
    folioNumber: 1,
    rangeLabel: '#001–025',
    startNum: 1,
    endNum: Math.min(FOLIO_SIZE, filteredTools.length),
  };

  const displayedTools = useMemo(() => {
    if (isSearching) {
      return filteredTools;
    }
    const startIdx = (safeFolio - 1) * FOLIO_SIZE;
    return filteredTools.slice(startIdx, startIdx + FOLIO_SIZE);
  }, [filteredTools, isSearching, safeFolio]);

  // Smooth scroll to jumped card after Folio switch renders it
  useEffect(() => {
    if (pendingScrollToolId === null) {
      return;
    }

    const cardEl = document.getElementById(`tool-card-${pendingScrollToolId}`);
    if (cardEl) {
      cardEl.scrollIntoView({behavior: 'smooth', block: 'center'});
      setPendingScrollToolId(null);
    }
  }, [pendingScrollToolId, displayedTools]);

  const scrollToGridTop = useCallback(() => {
    if (typeof window === 'undefined') {
      return;
    }
    gridTopRef.current?.scrollIntoView({behavior: 'smooth', block: 'start'});
  }, []);

  const handleFolioSelect = useCallback(
    (folioNumber: number) => {
      const clamped = Math.min(Math.max(1, folioNumber), totalFolios);
      setCurrentFolio(clamped);
      scrollToGridTop();
    },
    [scrollToGridTop, totalFolios],
  );

  const handleCategorySelect = useCallback((category: 'All' | ToolCategory) => {
    setSelectedCategory(category);
    setCurrentFolio(1);
    setHighlightedToolId(null);
  }, []);

  const handleJumpSubmit = useCallback(
    (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      const parsed = Number.parseInt(jumpInput.trim(), 10);
      if (Number.isNaN(parsed) || parsed < 1) {
        return;
      }

      const clampedNumber = Math.min(parsed, TOOLS.length);
      const targetIndex = TOOLS.findIndex((tool) => tool.id === clampedNumber);
      const resolvedIndex = targetIndex >= 0 ? targetIndex : clampedNumber - 1;
      const targetTool = TOOLS[resolvedIndex];
      if (!targetTool) {
        return;
      }

      const targetFolio = Math.floor(resolvedIndex / FOLIO_SIZE) + 1;
      setSearchQuery('');
      setSelectedCategory('All');
      setCurrentFolio(targetFolio);
      setHighlightedToolId(targetTool.id);
      setPendingScrollToolId(targetTool.id);
      setJumpInput('');
    },
    [jumpInput],
  );

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All');
    setCurrentFolio(1);
    setHighlightedToolId(null);
  };

  if (route.type === 'tool' && route.tool) {
    return (
      <NavigationProvider value={navigate}>
        <ToolDetailPage tool={route.tool} />
      </NavigationProvider>
    );
  }

  if (route.type === 'category' && route.category) {
    return (
      <NavigationProvider value={navigate}>
        <CategoryArchivePage category={route.category} />
      </NavigationProvider>
    );
  }

  if (route.type !== 'home') {
    return (
      <NavigationProvider value={navigate}>
        <div className="min-h-screen flex flex-col bg-[#F4ECE1] text-[#261E18]">
          <main className="flex-1 max-w-[1200px] w-full mx-auto px-5 sm:px-8 py-20 flex items-center justify-center">
            <div className="bg-[#EAE0D0] border border-[#CDBFA9] rounded-sm px-8 py-12 text-center max-w-lg">
              <p className="font-mono text-xs uppercase tracking-wider text-[#A64B2A] mb-2">
                ENTRY NOT FOUND
              </p>
              <h1 className="font-serif text-3xl font-bold text-[#261E18] mb-3">
                That archive entry does not exist
              </h1>
              <p className="font-sans text-sm text-[#635649] mb-6 leading-relaxed">
                Return to the full curated archive to browse all {TOOLS.length} deterministic,
                zero-AI utilities.
              </p>
              <AppLink
                href="/"
                className="inline-block px-5 py-2.5 bg-[#A64B2A] text-[#F4ECE1] font-sans text-sm font-medium rounded-sm hover:bg-[#8E3E22] transition-colors duration-150"
              >
                Return to Full Archive
              </AppLink>
            </div>
          </main>
          <Footer />
        </div>
      </NavigationProvider>
    );
  }

  return (
    <NavigationProvider value={navigate}>
      <div className="min-h-screen flex flex-col bg-[#F4ECE1] text-[#261E18]">
        {/* Top Archival Masthead */}
        <header
          ref={mastheadRef}
          className="max-w-[1200px] w-full mx-auto px-5 sm:px-8 pt-12 pb-8 sm:pt-16 sm:pb-10"
        >
          <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#635649]">
              ARCHIVE VOL. 05 — ZERO GENERATIVE AI
            </p>
            <div className="font-mono text-xs uppercase tracking-wider text-[#6B5B2A] bg-[#EAE0D0] border border-[#CDBFA9] px-3 py-1 rounded-sm tabular-nums">
              {TOOLS.length} TOOLS INDEXED
            </div>
          </div>

          <h1 className="font-serif text-4xl sm:text-5xl lg:text-[56px] font-bold tracking-tight leading-[1.08] text-[#261E18] text-balance max-w-3xl mb-5">
            There Is No AI For That
          </h1>

          <p className="font-sans text-base sm:text-[17px] leading-relaxed text-[#635649] max-w-[65ch]">
            A curated index of fast, calm software built on deterministic logic, local
            processing, and deliberate human craft. Every utility archived here works
            reliably without chatbots, hallucinated guesses, or prompt harvesting.
          </p>
        </header>

        {/* Sticky Filter & Search Bar */}
        <div className="sticky top-0 z-20 bg-[#F4ECE1]/95 backdrop-blur-xs border-y border-[#CDBFA9]">
          <div className="max-w-[1200px] w-full mx-auto px-5 sm:px-8 py-3 sm:py-3.5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 lg:gap-6">
            {/* Search Input */}
            <div className="relative flex-1 max-w-md">
              <Search
                className="w-4 h-4 text-[#635649] absolute left-0 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <label htmlFor="archive-search" className="sr-only">
                Search by tool name, what it replaces, or category
              </label>
              <input
                id="archive-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by tool name, what it replaces, or category..."
                className="w-full bg-transparent border-b border-[#CDBFA9] focus:border-[#A64B2A] pl-6 pr-7 py-1.5 font-sans text-sm text-[#261E18] placeholder:text-[#635649]/80 focus:outline-none transition-colors duration-150"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-0 top-1/2 -translate-y-1/2 p-1 text-[#635649] hover:text-[#A64B2A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A64B2A] rounded-xs"
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              )}
            </div>

            {/* Horizontal Scrollable Category Filter Pills */}
            <nav
              aria-label="Filter tools by category"
              className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5 lg:pb-0"
            >
              {TOOL_CATEGORIES.map((category) => {
                const isActive = !isSearching && selectedCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => {
                      if (isSearching) {
                        setSearchQuery('');
                      }
                      handleCategorySelect(category);
                    }}
                    aria-pressed={isActive}
                    className={`px-3 py-1.5 rounded-sm font-sans text-[13px] font-medium whitespace-nowrap shrink-0 border transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A64B2A] focus-visible:ring-offset-1 focus-visible:ring-offset-[#F4ECE1] cursor-pointer ${
                      isActive
                        ? 'bg-[#A64B2A] text-[#F4ECE1] border-[#A64B2A]'
                        : 'bg-[#EAE0D0] text-[#261E18] border-[#CDBFA9] hover:border-[#A64B2A] hover:text-[#A64B2A]'
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </nav>
          </div>
        </div>

        {/* Archival Folio Index Strip (directly beneath category filter pills) */}
        <div className="bg-[#EAE0D0]/45 border-b border-[#CDBFA9]">
          <div className="max-w-[1200px] w-full mx-auto px-5 sm:px-8 py-3 flex flex-wrap items-center justify-between gap-3">
            {isSearching ? (
              <div className="flex flex-wrap items-center justify-between gap-3 w-full">
                <p className="font-mono text-xs uppercase tracking-wider text-[#635649] tabular-nums">
                  Showing {filteredTools.length} matches across {TOOLS.length} indexed tools
                </p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="font-mono text-xs uppercase tracking-wider text-[#A64B2A] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A64B2A] rounded-xs cursor-pointer"
                >
                  Clear search
                </button>
              </div>
            ) : (
              <>
                <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5">
                  <span className="font-mono text-[11px] uppercase tracking-wider text-[#635649] whitespace-nowrap shrink-0 mr-1">
                    {selectedCategory === 'All'
                      ? 'Archival Folios:'
                      : `${selectedCategory} Folios:`}
                  </span>

                  {folioDescriptors.map((folio) => {
                    const isActive = folio.folioNumber === safeFolio;
                    return (
                      <button
                        key={folio.folioNumber}
                        type="button"
                        onClick={() => handleFolioSelect(folio.folioNumber)}
                        aria-current={isActive ? 'page' : undefined}
                        className={`px-2.5 py-1 rounded-sm font-mono text-xs tabular-nums whitespace-nowrap shrink-0 border transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A64B2A] cursor-pointer ${
                          isActive
                            ? 'bg-[#A64B2A] text-[#F4ECE1] border-[#A64B2A]'
                            : 'bg-[#EAE0D0] text-[#261E18] border-[#CDBFA9] hover:border-[#A64B2A] hover:text-[#A64B2A]'
                        }`}
                      >
                        {folio.rangeLabel}
                      </button>
                    );
                  })}
                </div>

                {/* Compact "Jump to #" Numeric Input */}
                <form
                  onSubmit={handleJumpSubmit}
                  className="flex items-center gap-1.5 shrink-0"
                >
                  <label htmlFor="jump-to-index" className="sr-only">
                    Jump to tool index number
                  </label>
                  <input
                    id="jump-to-index"
                    type="number"
                    min={1}
                    max={TOOLS.length}
                    inputMode="numeric"
                    value={jumpInput}
                    onChange={(e) => setJumpInput(e.target.value)}
                    placeholder="Jump to #"
                    className="w-28 bg-[#F4ECE1] border border-[#CDBFA9] focus:border-[#A64B2A] rounded-sm px-2.5 py-1 font-mono text-xs text-[#261E18] placeholder:text-[#635649]/80 focus:outline-none tabular-nums transition-colors duration-150"
                  />
                  <button
                    type="submit"
                    className="px-2.5 py-1 bg-[#EAE0D0] border border-[#CDBFA9] hover:border-[#A64B2A] hover:text-[#A64B2A] rounded-sm font-mono text-xs uppercase tracking-wider text-[#261E18] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A64B2A] cursor-pointer"
                  >
                    Go
                  </button>
                </form>
              </>
            )}
          </div>
        </div>

        {/* Main Editorial Index Grid */}
        <main className="flex-1 max-w-[1200px] w-full mx-auto px-5 sm:px-8 py-8 sm:py-10">
          <div ref={gridTopRef} className="scroll-mt-28">
            {!isSearching && selectedCategory !== 'All' && (
              <div className="flex flex-wrap items-center justify-between gap-2 mb-6 pb-3 border-b border-[#CDBFA9]/60">
                <p className="font-mono text-xs uppercase tracking-wider text-[#635649] tabular-nums">
                  {selectedCategory} · {filteredTools.length} tools indexed
                </p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="font-mono text-xs uppercase tracking-wider text-[#A64B2A] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A64B2A] rounded-xs cursor-pointer"
                >
                  View all {TOOLS.length} tools
                </button>
              </div>
            )}

            {displayedTools.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
                {displayedTools.map((tool) => (
                  <ToolCard
                    key={tool.id}
                    tool={tool}
                    isHighlighted={highlightedToolId === tool.id}
                  />
                ))}
              </div>
            ) : (
              <div className="bg-[#EAE0D0] border border-[#CDBFA9] rounded-sm px-6 py-14 text-center max-w-lg mx-auto my-8">
                <p className="font-mono text-xs uppercase tracking-wider text-[#A64B2A] mb-2">
                  NO MATCHING ENTRIES
                </p>
                <h2 className="font-serif text-2xl font-bold text-[#261E18] mb-2">
                  Nothing in the index matches that query
                </h2>
                <p className="font-sans text-sm text-[#635649] mb-6 leading-relaxed">
                  Try searching a different tool name, AI feature it replaces, or return to the
                  full catalog.
                </p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="px-4 py-2 bg-[#A64B2A] text-[#F4ECE1] font-sans text-sm font-medium rounded-sm hover:bg-[#8E3E22] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A64B2A] focus-visible:ring-offset-2 focus-visible:ring-offset-[#EAE0D0] cursor-pointer"
                >
                  Show all {TOOLS.length} tools
                </button>
              </div>
            )}

            {/* Bottom Folio Footer Bar */}
            {!isSearching && totalFolios > 1 && (
              <nav
                aria-label="Folio pagination"
                className="mt-10 pt-6 border-t border-[#CDBFA9] flex flex-col sm:flex-row items-center justify-between gap-4"
              >
                <button
                  type="button"
                  onClick={() => handleFolioSelect(safeFolio - 1)}
                  disabled={safeFolio <= 1}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-[#EAE0D0] border border-[#CDBFA9] rounded-sm font-mono text-xs uppercase tracking-wider text-[#261E18] hover:border-[#A64B2A] hover:text-[#A64B2A] disabled:opacity-40 disabled:pointer-events-none transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A64B2A] cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Previous Folio</span>
                </button>

                <p className="font-mono text-xs uppercase tracking-wider text-[#635649] tabular-nums text-center">
                  Folio {safeFolio} of {totalFolios} · Showing {activeFolioMeta.rangeLabel} of{' '}
                  {filteredTools.length}
                </p>

                <button
                  type="button"
                  onClick={() => handleFolioSelect(safeFolio + 1)}
                  disabled={safeFolio >= totalFolios}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-[#EAE0D0] border border-[#CDBFA9] rounded-sm font-mono text-xs uppercase tracking-wider text-[#261E18] hover:border-[#A64B2A] hover:text-[#A64B2A] disabled:opacity-40 disabled:pointer-events-none transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A64B2A] cursor-pointer"
                >
                  <span>Next Folio</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </nav>
            )}
          </div>
        </main>

        <Footer />

        {/* Floating "Index & Top" Pill (appears once user scrolls past masthead) */}
        {showFloatingPill && (
          <aside
            aria-label="Quick folio and top navigation"
            className="fixed bottom-5 right-5 z-30 max-w-[calc(100vw-2.5rem)] bg-[#EAE0D0] border border-[#CDBFA9] rounded-sm shadow-sm px-2.5 py-1.5 flex items-center gap-2 font-mono text-xs text-[#261E18]"
          >
            {!isSearching && totalFolios > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => handleFolioSelect(safeFolio - 1)}
                  disabled={safeFolio <= 1}
                  aria-label="Previous Folio"
                  className="p-1 rounded-xs hover:text-[#A64B2A] disabled:opacity-35 disabled:pointer-events-none transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A64B2A] cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
                <span className="tabular-nums tracking-wider whitespace-nowrap">
                  FOLIO {pad2(safeFolio)} · {activeFolioMeta.rangeLabel}
                </span>
                <button
                  type="button"
                  onClick={() => handleFolioSelect(safeFolio + 1)}
                  disabled={safeFolio >= totalFolios}
                  aria-label="Next Folio"
                  className="p-1 rounded-xs hover:text-[#A64B2A] disabled:opacity-35 disabled:pointer-events-none transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A64B2A] cursor-pointer"
                >
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
                <span className="text-[#CDBFA9]" aria-hidden="true">
                  |
                </span>
              </>
            )}

            <button
              type="button"
              onClick={() => window.scrollTo({top: 0, behavior: 'smooth'})}
              aria-label="Scroll back to top"
              className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-xs hover:text-[#A64B2A] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A64B2A] whitespace-nowrap cursor-pointer"
            >
              <ArrowUp className="w-3.5 h-3.5 text-[#A64B2A]" aria-hidden="true" />
              <span>TOP</span>
            </button>
          </aside>
        )}
      </div>
    </NavigationProvider>
  );
}
