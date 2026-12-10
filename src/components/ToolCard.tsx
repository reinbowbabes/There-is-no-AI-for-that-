import {ArrowUpRight} from 'lucide-react';
import {ToolEntry} from '../data/tools.ts';
import {getCategoryPath, getToolPath} from '../lib/routes.ts';
import {AppLink} from './NavigationContext.tsx';

interface ToolCardProps {
  tool: ToolEntry;
  isHighlighted?: boolean;
}

export function ToolCard({tool, isHighlighted = false}: ToolCardProps) {
  const formattedIndex = `#${String(tool.id).padStart(2, '0')}`;
  const isPendingUrl = !tool.url || tool.url === '#coming-soon';
  const toolPath = getToolPath(tool);
  const categoryPath = getCategoryPath(tool.category);

  return (
    <article
      id={`tool-card-${tool.id}`}
      className={`group flex flex-col justify-between bg-[#EAE0D0] border rounded-sm p-6 scroll-mt-32 transition-[border-color,box-shadow] duration-200 ${
        isHighlighted
          ? 'border-[#A64B2A] ring-2 ring-[#A64B2A]/35'
          : 'border-[#CDBFA9] hover:border-[#A64B2A]'
      }`}
    >
      <div>
        {/* Top Row: Monospace Index Number + Category Stamp */}
        <div className="flex items-center justify-between gap-3 mb-4">
          <span className="font-mono text-xs font-medium tracking-wider uppercase text-[#A64B2A] tabular-nums">
            {formattedIndex}
          </span>
          <AppLink
            href={categoryPath}
            className="font-mono text-[11px] uppercase tracking-wider text-[#6B5B2A] bg-[#F4ECE1]/70 border border-[#CDBFA9] hover:border-[#A64B2A] hover:text-[#A64B2A] px-2.5 py-0.5 rounded-sm whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A64B2A]"
          >
            {tool.category}
          </AppLink>
        </div>

        {/* Tool Name (Links to static /tool/[slug] page) */}
        <h2 className="font-serif text-[24px] font-bold leading-snug text-[#261E18] mb-3">
          <AppLink
            href={toolPath}
            className="hover:text-[#A64B2A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A64B2A] rounded-xs transition-colors duration-150"
          >
            {tool.name}
          </AppLink>
        </h2>

        {/* Highlighted Contrast Bar */}
        <div className="bg-[#F4ECE1]/65 border border-[#CDBFA9] rounded-sm px-3 py-2.5 mb-4">
          <p className="font-sans text-[13px] leading-relaxed text-[#635649]">
            <span className="font-mono text-[11px] font-medium uppercase tracking-wider text-[#A64B2A] mr-1.5">
              REPLACES:
            </span>
            {tool.replaces}
          </p>
        </div>

        {/* Editorial Note */}
        <p className="font-sans text-[15px] leading-relaxed text-[#261E18]">
          {tool.note}
        </p>
      </div>

      {/* Bottom Footer Row */}
      <div className="mt-6 pt-4 border-t border-[#CDBFA9] flex items-center justify-between gap-3">
        {isPendingUrl ? (
          <span className="font-mono text-xs uppercase tracking-wider text-[#6B5B2A] bg-[#F4ECE1]/60 border border-[#CDBFA9] px-2.5 py-1 rounded-sm">
            Studio Slot — URL Pending
          </span>
        ) : (
          <a
            href={tool.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 font-sans text-sm font-medium text-[#261E18] hover:text-[#A64B2A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A64B2A] focus-visible:ring-offset-2 focus-visible:ring-offset-[#EAE0D0] rounded-xs transition-colors duration-150"
          >
            <span className="relative after:content-[''] after:absolute after:left-0 after:bottom-0 after:w-full after:h-[1px] after:bg-[#A64B2A] after:origin-left after:scale-x-0 group-hover:after:scale-x-100 hover:after:scale-x-100 after:transition-transform after:duration-200">
              Visit Tool
            </span>
            <ArrowUpRight
              className="w-4 h-4 text-[#A64B2A] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              aria-hidden="true"
            />
          </a>
        )}

        <AppLink
          href={toolPath}
          className="font-mono text-[11px] uppercase tracking-wider text-[#635649] hover:text-[#A64B2A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A64B2A] rounded-xs transition-colors duration-150 whitespace-nowrap"
        >
          Entry Details
        </AppLink>
      </div>
    </article>
  );
}
