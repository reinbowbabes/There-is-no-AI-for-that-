import {Search, X} from 'lucide-react';
import {useMemo, useState} from 'react';
import {ToolCard} from './components/ToolCard';
import {TOOL_CATEGORIES, TOOLS, ToolCategory} from './data/tools';

export default function App() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'All' | ToolCategory>('All');

  const filteredTools = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();

    return TOOLS.filter((tool) => {
      const matchesCategory =
        selectedCategory === 'All' || tool.category === selectedCategory;

      if (!matchesCategory) {
        return false;
      }

      if (!normalizedQuery) {
        return true;
      }

      return (
        tool.name.toLowerCase().includes(normalizedQuery) ||
        tool.replaces.toLowerCase().includes(normalizedQuery) ||
        tool.category.toLowerCase().includes(normalizedQuery) ||
        tool.note.toLowerCase().includes(normalizedQuery)
      );
    });
  }, [searchQuery, selectedCategory]);

  const hasActiveFilter = selectedCategory !== 'All' || searchQuery.trim().length > 0;

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F4ECE1] text-[#261E18]">
      {/* Top Archival Masthead */}
      <header className="max-w-[1200px] w-full mx-auto px-5 sm:px-8 pt-12 pb-8 sm:pt-16 sm:pb-10">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#635649]">
            ARCHIVE VOL. 01 — ZERO GENERATIVE AI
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
              const isActive = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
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

      {/* Main Editorial Index Grid */}
      <main className="flex-1 max-w-[1200px] w-full mx-auto px-5 sm:px-8 py-8 sm:py-10">
        {hasActiveFilter && (
          <div className="flex flex-wrap items-center justify-between gap-2 mb-6 pb-3 border-b border-[#CDBFA9]/60">
            <p className="font-mono text-xs uppercase tracking-wider text-[#635649] tabular-nums">
              Showing {filteredTools.length} of {TOOLS.length} archived tools
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="font-mono text-xs uppercase tracking-wider text-[#A64B2A] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A64B2A] rounded-xs cursor-pointer"
            >
              Reset filters
            </button>
          </div>
        )}

        {filteredTools.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
            {filteredTools.map((tool) => (
              <ToolCard key={tool.id} tool={tool} />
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
      </main>

      {/* Minimal Archival Colophon Footer */}
      <footer className="max-w-[1200px] w-full mx-auto px-5 sm:px-8 py-8 border-t border-[#CDBFA9] mt-8">
        <p className="font-sans text-xs sm:text-[13px] text-[#635649] text-center tracking-wide">
          Curated by Reinbow Studios · No algorithms, no tracking, no AI bloat.
        </p>
      </footer>
    </div>
  );
}
