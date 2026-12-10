import {ArrowLeft, ArrowRight, Search, X} from 'lucide-react';
import {useEffect, useMemo, useRef, useState} from 'react';
import {Footer} from '../components/Footer.tsx';
import {AppLink} from '../components/NavigationContext.tsx';
import {ToolCard} from '../components/ToolCard.tsx';
import {TOOLS, ToolCategory} from '../data/tools.ts';
import {
  ARCHIVE_CATEGORIES,
  CATEGORY_DESCRIPTIONS,
  getCategoryPath,
} from '../lib/routes.ts';

const FOLIO_SIZE = 25;

interface CategoryArchivePageProps {
  category: ToolCategory;
}

function pad3(value: number): string {
  return String(value).padStart(3, '0');
}

export function CategoryArchivePage({category}: CategoryArchivePageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [currentFolio, setCurrentFolio] = useState(1);
  const gridTopRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setSearchQuery('');
    setCurrentFolio(1);
  }, [category]);

  const categoryTools = useMemo(
    () => TOOLS.filter((tool) => tool.category === category),
    [category],
  );

  const isSearching = searchQuery.trim().length > 0;

  const filteredTools = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();
    if (!normalizedQuery) {
      return categoryTools;
    }

    return categoryTools.filter(
      (tool) =>
        tool.name.toLowerCase().includes(normalizedQuery) ||
        tool.replaces.toLowerCase().includes(normalizedQuery) ||
        tool.note.toLowerCase().includes(normalizedQuery),
    );
  }, [categoryTools, searchQuery]);

  const totalFolios = Math.max(1, Math.ceil(filteredTools.length / FOLIO_SIZE));
  const safeFolio = Math.min(Math.max(1, currentFolio), totalFolios);

  const displayedTools = useMemo(() => {
    if (isSearching || totalFolios <= 1) {
      return filteredTools;
    }
    const startIdx = (safeFolio - 1) * FOLIO_SIZE;
    return filteredTools.slice(startIdx, startIdx + FOLIO_SIZE);
  }, [filteredTools, isSearching, safeFolio, totalFolios]);

  const handleFolioSelect = (folioNumber: number) => {
    const clamped = Math.min(Math.max(1, folioNumber), totalFolios);
    setCurrentFolio(clamped);
    gridTopRef.current?.scrollIntoView({behavior: 'smooth', block: 'start'});
  };

  const rangeStart = (safeFolio - 1) * FOLIO_SIZE + 1;
  const rangeEnd = Math.min(safeFolio * FOLIO_SIZE, filteredTools.length);

  return (
    <div className="min-h-screen flex flex-col bg-[#F4ECE1] text-[#261E18]">
      {/* Category Archival Masthead */}
      <header className="max-w-[1200px] w-full mx-auto px-5 sm:px-8 pt-10 pb-8 sm:pt-14 sm:pb-10">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
          <AppLink
            href="/"
            className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-[0.14em] text-[#635649] hover:text-[#A64B2A] transition-colors duration-150"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-[#A64B2A]" aria-hidden="true" />
            <span>Back to Full Archive</span>
          </AppLink>

          <div className="font-mono text-xs uppercase tracking-wider text-[#6B5B2A] bg-[#EAE0D0] border border-[#CDBFA9] px-3 py-1 rounded-sm tabular-nums">
            {categoryTools.length} TOOLS IN CATEGORY
          </div>
        </div>

        <h1 className="font-serif text-4xl sm:text-5xl lg:text-[52px] font-bold tracking-tight leading-[1.08] text-[#261E18] text-balance max-w-3xl mb-4">
          {category}
        </h1>

        <p className="font-sans text-base sm:text-[17px] leading-relaxed text-[#635649] max-w-[65ch]">
          {CATEGORY_DESCRIPTIONS[category]}
        </p>
      </header>

      {/* Sticky Search & Category Links Bar */}
      <div className="sticky top-0 z-20 bg-[#F4ECE1]/95 backdrop-blur-xs border-y border-[#CDBFA9]">
        <div className="max-w-[1200px] w-full mx-auto px-5 sm:px-8 py-3 sm:py-3.5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 lg:gap-6">
          <div className="relative flex-1 max-w-md">
            <Search
              className="w-4 h-4 text-[#635649] absolute left-0 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <label htmlFor="category-search" className="sr-only">
              Search within {category}
            </label>
            <input
              id="category-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={`Search within ${category}...`}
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

          <nav
            aria-label="Category archives"
            className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5 lg:pb-0"
          >
            <AppLink
              href="/"
              className="px-3 py-1.5 rounded-sm font-sans text-[13px] font-medium whitespace-nowrap shrink-0 border bg-[#EAE0D0] text-[#261E18] border-[#CDBFA9] hover:border-[#A64B2A] hover:text-[#A64B2A] transition-colors duration-150"
            >
              All
            </AppLink>
            {ARCHIVE_CATEGORIES.map((item) => {
              const isActive = item === category;
              return (
                <AppLink
                  key={item}
                  href={getCategoryPath(item)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`px-3 py-1.5 rounded-sm font-sans text-[13px] font-medium whitespace-nowrap shrink-0 border transition-colors duration-150 ${
                    isActive
                      ? 'bg-[#A64B2A] text-[#F4ECE1] border-[#A64B2A]'
                      : 'bg-[#EAE0D0] text-[#261E18] border-[#CDBFA9] hover:border-[#A64B2A] hover:text-[#A64B2A]'
                  }`}
                >
                  {item}
                </AppLink>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Category Tools Grid */}
      <main className="flex-1 max-w-[1200px] w-full mx-auto px-5 sm:px-8 py-8 sm:py-10">
        <div ref={gridTopRef} className="scroll-mt-28">
          {isSearching && (
            <div className="flex flex-wrap items-center justify-between gap-2 mb-6 pb-3 border-b border-[#CDBFA9]/60">
              <p className="font-mono text-xs uppercase tracking-wider text-[#635649] tabular-nums">
                Showing {filteredTools.length} matches in {category} ({TOOLS.length} total
                indexed)
              </p>
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="font-mono text-xs uppercase tracking-wider text-[#A64B2A] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A64B2A] rounded-xs cursor-pointer"
              >
                Clear search
              </button>
            </div>
          )}

          {displayedTools.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
              {displayedTools.map((tool) => (
                <ToolCard key={tool.id} tool={tool} />
              ))}
            </div>
          ) : (
            <div className="bg-[#EAE0D0] border border-[#CDBFA9] rounded-sm px-6 py-14 text-center max-w-lg mx-auto my-8">
              <p className="font-mono text-xs uppercase tracking-wider text-[#A64B2A] mb-2">
                NO MATCHING ENTRIES
              </p>
              <h2 className="font-serif text-2xl font-bold text-[#261E18] mb-2">
                No tools in {category} match that query
              </h2>
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="mt-4 px-4 py-2 bg-[#A64B2A] text-[#F4ECE1] font-sans text-sm font-medium rounded-sm hover:bg-[#8E3E22] transition-colors duration-150 cursor-pointer"
              >
                Show all {categoryTools.length} tools in {category}
              </button>
            </div>
          )}

          {!isSearching && totalFolios > 1 && (
            <nav
              aria-label="Category folio pagination"
              className="mt-10 pt-6 border-t border-[#CDBFA9] flex flex-col sm:flex-row items-center justify-between gap-4"
            >
              <button
                type="button"
                onClick={() => handleFolioSelect(safeFolio - 1)}
                disabled={safeFolio <= 1}
                className="inline-flex items-center gap-2 px-4 py-2 bg-[#EAE0D0] border border-[#CDBFA9] rounded-sm font-mono text-xs uppercase tracking-wider text-[#261E18] hover:border-[#A64B2A] hover:text-[#A64B2A] disabled:opacity-40 disabled:pointer-events-none transition-colors duration-150 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Previous Folio</span>
              </button>

              <p className="font-mono text-xs uppercase tracking-wider text-[#635649] tabular-nums text-center">
                Folio {safeFolio} of {totalFolios} · Showing #{pad3(rangeStart)}–
                {pad3(rangeEnd)} of {filteredTools.length}
              </p>

              <button
                type="button"
                onClick={() => handleFolioSelect(safeFolio + 1)}
                disabled={safeFolio >= totalFolios}
                className="inline-flex items-center gap-2 px-4 py-2 bg-[#EAE0D0] border border-[#CDBFA9] rounded-sm font-mono text-xs uppercase tracking-wider text-[#261E18] hover:border-[#A64B2A] hover:text-[#A64B2A] disabled:opacity-40 disabled:pointer-events-none transition-colors duration-150 cursor-pointer"
              >
                <span>Next Folio</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </nav>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
