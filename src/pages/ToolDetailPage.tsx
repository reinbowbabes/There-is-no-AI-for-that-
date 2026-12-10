import {ArrowLeft, ArrowUpRight} from 'lucide-react';
import {Footer} from '../components/Footer.tsx';
import {AppLink} from '../components/NavigationContext.tsx';
import {ToolCard} from '../components/ToolCard.tsx';
import {ToolEntry} from '../data/tools.ts';
import {getCategoryPath, getRelatedTools} from '../lib/routes.ts';

interface ToolDetailPageProps {
  tool: ToolEntry;
}

export function ToolDetailPage({tool}: ToolDetailPageProps) {
  const formattedIndex = `#${String(tool.id).padStart(2, '0')}`;
  const isPendingUrl = !tool.url || tool.url === '#coming-soon';
  const categoryPath = getCategoryPath(tool.category);
  const relatedTools = getRelatedTools(tool, 3);

  return (
    <div className="min-h-screen flex flex-col bg-[#F4ECE1] text-[#261E18]">
      {/* Archival Masthead Strip */}
      <header className="max-w-[1200px] w-full mx-auto px-5 sm:px-8 pt-10 pb-6 border-b border-[#CDBFA9]">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <AppLink
            href="/"
            className="font-mono text-xs uppercase tracking-[0.14em] text-[#635649] hover:text-[#A64B2A] transition-colors duration-150"
          >
            THERE IS NO AI FOR THAT — ARCHIVE VOL. 05
          </AppLink>
          <span className="font-mono text-xs uppercase tracking-wider text-[#6B5B2A] bg-[#EAE0D0] border border-[#CDBFA9] px-3 py-1 rounded-sm tabular-nums">
            ENTRY {formattedIndex}
          </span>
        </div>

        {/* Breadcrumb Navigation */}
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-sm">
          <AppLink
            href="/"
            className="inline-flex items-center gap-1.5 font-sans text-sm font-medium text-[#261E18] hover:text-[#A64B2A] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A64B2A] rounded-xs"
          >
            <ArrowLeft className="w-4 h-4 text-[#A64B2A]" aria-hidden="true" />
            <span>Back to Full Archive</span>
          </AppLink>
          <span className="text-[#635649]" aria-hidden="true">
            /
          </span>
          <AppLink
            href={categoryPath}
            className="font-sans text-sm text-[#635649] hover:text-[#A64B2A] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A64B2A] rounded-xs"
          >
            {tool.category}
          </AppLink>
          <span className="text-[#635649]" aria-hidden="true">
            /
          </span>
          <span className="font-sans text-sm text-[#261E18] font-medium">{tool.name}</span>
        </nav>
      </header>

      <main className="flex-1 max-w-[1200px] w-full mx-auto px-5 sm:px-8 py-10 sm:py-12">
        {/* Full Editorial Card Layout */}
        <article className="bg-[#EAE0D0] border border-[#CDBFA9] rounded-sm p-6 sm:p-10 max-w-3xl">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <span className="font-mono text-xs font-medium tracking-wider uppercase text-[#A64B2A] tabular-nums">
              {formattedIndex}
            </span>
            <AppLink
              href={categoryPath}
              className="font-mono text-[11px] uppercase tracking-wider text-[#6B5B2A] bg-[#F4ECE1]/70 border border-[#CDBFA9] hover:border-[#A64B2A] hover:text-[#A64B2A] px-2.5 py-0.5 rounded-sm whitespace-nowrap shrink-0 transition-colors duration-150"
            >
              {tool.category}
            </AppLink>
          </div>

          <h1 className="font-serif text-4xl sm:text-5xl font-bold leading-[1.1] text-[#261E18] text-balance mb-6">
            {tool.name}
          </h1>

          {/* REPLACES Contrast Box */}
          <div className="bg-[#F4ECE1]/65 border border-[#CDBFA9] rounded-sm px-4 py-3.5 mb-6">
            <p className="font-sans text-sm sm:text-[15px] leading-relaxed text-[#635649]">
              <span className="font-mono text-xs font-medium uppercase tracking-wider text-[#A64B2A] mr-2">
                REPLACES:
              </span>
              {tool.replaces}
            </p>
          </div>

          {/* Human-Written Archival Note */}
          <p className="font-sans text-base sm:text-[17px] leading-relaxed text-[#261E18] max-w-[65ch] mb-8">
            {tool.note}
          </p>

          {/* Direct External Link or Pending Studio Slot */}
          <div className="pt-6 border-t border-[#CDBFA9] flex flex-wrap items-center justify-between gap-4">
            {isPendingUrl ? (
              <span className="font-mono text-xs uppercase tracking-wider text-[#6B5B2A] bg-[#F4ECE1]/60 border border-[#CDBFA9] px-3 py-1.5 rounded-sm">
                Studio Slot — URL Pending
              </span>
            ) : (
              <a
                href={tool.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#A64B2A] text-[#F4ECE1] hover:bg-[#8E3E22] font-sans text-sm font-medium rounded-sm transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A64B2A] focus-visible:ring-offset-2 focus-visible:ring-offset-[#EAE0D0]"
              >
                <span>Visit Tool</span>
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </a>
            )}

            <AppLink
              href={categoryPath}
              className="font-mono text-xs uppercase tracking-wider text-[#635649] hover:text-[#A64B2A] transition-colors duration-150"
            >
              View all in {tool.category}
            </AppLink>
          </div>
        </article>

        {/* Related Tools Section */}
        {relatedTools.length > 0 && (
          <section className="mt-14 pt-10 border-t border-[#CDBFA9]">
            <div className="flex flex-wrap items-baseline justify-between gap-4 mb-6">
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#261E18]">
                More Zero-AI Tools in {tool.category}
              </h2>
              <AppLink
                href={categoryPath}
                className="font-mono text-xs uppercase tracking-wider text-[#A64B2A] hover:underline"
              >
                Browse {tool.category}
              </AppLink>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
              {relatedTools.map((related) => (
                <ToolCard key={related.id} tool={related} />
              ))}
            </div>
          </section>
        )}
      </main>

      <Footer />
    </div>
  );
}
