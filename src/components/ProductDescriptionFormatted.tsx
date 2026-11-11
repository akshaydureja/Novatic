import React, { useState, useMemo } from 'react';
import { Check, ChevronDown, ChevronUp, Sparkles, Layers } from 'lucide-react';
import { decodeHtml } from '../utils/formatters';

export interface FormattedPointer {
  title: string;
  description: string;
  isDetailed: boolean;
}

interface ProductDescriptionFormattedProps {
  htmlDescription?: string;
  shortDescription?: string;
  initialLimit?: number;
  className?: string;
  titleBadge?: string;
}

export const ProductDescriptionFormatted: React.FC<ProductDescriptionFormattedProps> = ({
  htmlDescription = '',
  shortDescription = '',
  initialLimit = 7,
  className = '',
  titleBadge = 'Key Highlights & Specifications',
}) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const { pointers, overviewParagraphs } = useMemo(() => {
    const raw = htmlDescription || shortDescription || '';
    if (!raw.trim()) {
      return { pointers: [], overviewParagraphs: [] };
    }

    // 1. Remove scripts, styles, and embedded images from WP
    let clean = raw
      .replace(/<script[^>]*>.*?<\/script>/gis, '')
      .replace(/<style[^>]*>.*?<\/style>/gis, '')
      .replace(/<img[^>]*>/gis, '');

    // Strip internal SEO sections if present
    clean = clean.split(/Suggested Target Keywords/i)[0];

    const rawCandidates: string[] = [];

    // Extract from <li> tags
    const liRegex = /<li[^>]*>(.*?)<\/li>/gis;
    let match: RegExpExecArray | null;
    while ((match = liRegex.exec(clean)) !== null) {
      rawCandidates.push(match[1]);
    }

    // Extract from <h6> or <h5> tags
    const hRegex = /<h[56][^>]*>(.*?)<\/h[56]>/gis;
    while ((match = hRegex.exec(clean)) !== null) {
      rawCandidates.push(match[1]);
    }

    // Extract from <p> tags split by <br> or newlines
    const pRegex = /<p[^>]*>(.*?)<\/p>/gis;
    const rawParagraphs: string[] = [];
    while ((match = pRegex.exec(clean)) !== null) {
      const pText = match[1];
      const chunks = pText.split(/<br\s*\/?>|\n/i);
      for (const ch of chunks) {
        rawCandidates.push(ch);
      }
    }

    const seen = new Set<string>();
    const extractedPointers: FormattedPointer[] = [];
    const paragraphs: string[] = [];

    for (const item of rawCandidates) {
      let text = item
        .replace(/<[^>]+>/g, ' ')
        .replace(/&nbsp;/g, ' ')
        .replace(/&#8211;/g, '–')
        .replace(/&#038;/g, '&')
        .replace(/&amp;/g, '&')
        .replace(/&quot;/g, '"')
        .replace(/&#8217;/g, "'")
        .replace(/\s+/g, ' ')
        .trim();

      if (!text || text.length < 5) continue;

      // Filter out redundant headers and metadata
      if (
        /^Product Title/i.test(text) ||
        /^Product Description\s*:?$/i.test(text) ||
        /^Key Features\s*:?$/i.test(text) ||
        /^Product Features\s*:?$/i.test(text) ||
        /^Suggested/i.test(text) ||
        /^Target Applications/i.test(text) ||
        /^Features\s*:?$/i.test(text) ||
        seen.has(text.toLowerCase())
      ) {
        continue;
      }

      seen.add(text.toLowerCase());

      // If it is a long narrative paragraph without delimiters (> 160 chars), treat as narrative overview
      const colonIdx = text.indexOf(':');
      const dashIdx = text.search(/\s[–-]\s/);

      if (colonIdx === -1 && dashIdx === -1 && text.length > 150) {
        paragraphs.push(decodeHtml(text));
        continue;
      }

      let pTitle = '';
      let pDesc = '';

      if (colonIdx > 2 && colonIdx < 50) {
        pTitle = text.slice(0, colonIdx).trim();
        pDesc = text.slice(colonIdx + 1).trim();
      } else if (dashIdx > 2 && dashIdx < 50) {
        pTitle = text.slice(0, dashIdx).trim();
        pDesc = text.slice(dashIdx + 3).trim();
      } else {
        pTitle = text;
        pDesc = '';
      }

      extractedPointers.push({
        title: decodeHtml(pTitle),
        description: decodeHtml(pDesc),
        isDetailed: Boolean(pDesc),
      });
    }

    return {
      pointers: extractedPointers,
      overviewParagraphs: paragraphs,
    };
  }, [htmlDescription, shortDescription]);

  // If no pointers found (very rare), fallback to plain text paragraphs
  if (pointers.length === 0 && overviewParagraphs.length === 0) {
    const fallbackText = (htmlDescription || shortDescription || '')
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

    if (!fallbackText) return null;

    return (
      <div className={`text-xs sm:text-sm text-[#57534E] leading-relaxed ${className}`}>
        <p>{decodeHtml(fallbackText)}</p>
      </div>
    );
  }

  const visiblePointers = isExpanded ? pointers : pointers.slice(0, initialLimit);
  const remainingCount = pointers.length - initialLimit;
  const hasMore = remainingCount > 0 || (!isExpanded && overviewParagraphs.length > 0);

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Section Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="p-1.5 rounded-lg bg-[#FAF0E6] text-[#C85A17]">
            <Sparkles className="w-3.5 h-3.5" />
          </span>
          <h3 className="text-xs sm:text-sm font-bold text-[#22201D] uppercase tracking-wider">
            {titleBadge}
          </h3>
        </div>
      </div>

      {/* Elegant Pointers List */}
      <div className="relative">
        <div className="space-y-2.5">
          {visiblePointers.map((pointer, idx) => (
            <div
              key={`${pointer.title.slice(0, 20)}-${idx}`}
              className="flex items-start gap-2.5 sm:gap-3 p-2.5 sm:p-3 rounded-xl bg-[#FAF9F6] border border-[#ECE7DE]/80 hover:border-[#DACFC0] transition-colors"
            >
              {/* Checkmark Badge */}
              <div className="w-5 h-5 rounded-full bg-[#FAF0E6] text-[#C85A17] flex items-center justify-center shrink-0 mt-0.5">
                <Check className="w-3 h-3 stroke-[2.5]" />
              </div>

              {/* Content */}
              <div className="min-w-0 text-xs sm:text-sm leading-relaxed">
                {pointer.description ? (
                  <>
                    <strong className="font-bold text-[#22201D] text-xs sm:text-sm inline">
                      {pointer.title}
                    </strong>
                    <span className="text-[#8C827A] mx-1 font-medium">:</span>
                    <span className="text-[#57534E] text-xs sm:text-sm font-normal">
                      {pointer.description}
                    </span>
                  </>
                ) : (
                  <span className="font-medium text-[#22201D] text-xs sm:text-sm">
                    {pointer.title}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Narrative / Overview Paragraphs when expanded */}
        {isExpanded && overviewParagraphs.length > 0 && (
          <div className="mt-4 pt-4 border-t border-[#ECE7DE] space-y-3 text-xs sm:text-sm text-[#57534E] leading-relaxed">
            <h4 className="font-bold text-[#22201D] text-xs uppercase tracking-wider flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-[#C85A17]" />
              <span>Product Overview &amp; Usage</span>
            </h4>
            {overviewParagraphs.map((para, pIdx) => (
              <p key={pIdx} className="bg-white p-3 rounded-xl border border-[#ECE7DE]/60">
                {para}
              </p>
            ))}
          </div>
        )}

        {/* Gradient fade when collapsed with more items */}
        {!isExpanded && hasMore && (
          <div className="absolute -bottom-1 left-0 right-0 h-10 bg-gradient-to-t from-white via-white/80 to-transparent pointer-events-none" />
        )}
      </div>

      {/* Read More / Show Less Button */}
      {hasMore && (
        <div className="pt-1">
          <button
            type="button"
            onClick={() => setIsExpanded((prev) => !prev)}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-white border border-[#DACFC0] hover:bg-[#FAF9F6] hover:border-[#C85A17] text-[#2D2A26] hover:text-[#C85A17] text-xs font-bold transition-all shadow-xs group"
          >
            <span>{isExpanded ? 'Show Less' : 'Read More'}</span>
            {isExpanded ? (
              <ChevronUp className="w-3.5 h-3.5 text-[#C85A17] transition-transform group-hover:-translate-y-0.5" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5 text-[#C85A17] transition-transform group-hover:translate-y-0.5" />
            )}
          </button>
        </div>
      )}
    </div>
  );
};
