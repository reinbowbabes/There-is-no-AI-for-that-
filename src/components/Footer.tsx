import {TOOLS} from '../data/tools.ts';
import {ARCHIVE_CATEGORIES, getCategoryPath} from '../lib/routes.ts';
import {AppLink} from './NavigationContext.tsx';

export function Footer() {
  return (
    <footer className="max-w-[1200px] w-full mx-auto px-5 sm:px-8 py-8 border-t border-[#CDBFA9] mt-8">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-6 border-b border-[#CDBFA9]/60">
        <nav
          aria-label="Archive categories"
          className="flex flex-wrap items-center gap-x-5 gap-y-2"
        >
          <AppLink
            href="/"
            className="font-sans text-xs sm:text-[13px] font-medium text-[#261E18] hover:text-[#A64B2A] transition-colors duration-150 whitespace-nowrap"
          >
            Full Archive
          </AppLink>
          {ARCHIVE_CATEGORIES.map((category) => (
            <AppLink
              key={category}
              href={getCategoryPath(category)}
              className="font-sans text-xs sm:text-[13px] text-[#635649] hover:text-[#A64B2A] transition-colors duration-150 whitespace-nowrap"
            >
              {category}
            </AppLink>
          ))}
        </nav>

        <p className="font-mono text-xs uppercase tracking-wider text-[#6B5B2A] tabular-nums whitespace-nowrap shrink-0">
          {TOOLS.length} Zero-AI Tools Indexed
        </p>
      </div>

      <p className="font-sans text-xs sm:text-[13px] text-[#635649] text-center tracking-wide pt-6">
        Curated by Reinbow Studios · No algorithms, no tracking, no AI bloat.
      </p>
    </footer>
  );
}
