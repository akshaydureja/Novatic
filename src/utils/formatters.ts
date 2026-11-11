/**
 * Decodes HTML entities commonly returned by WooCommerce (e.g. &amp;, &#8211;, &#038;, &quot;)
 */
export function decodeHtml(htmlString?: string): string {
  if (!htmlString) return '';
  
  // Use a textarea / DOM parser in browser if available
  if (typeof document !== 'undefined') {
    const txt = document.createElement('textarea');
    txt.innerHTML = htmlString;
    return txt.value;
  }
  
  // Fallback regex replacement
  return htmlString
    .replace(/&amp;/g, '&')
    .replace(/&#038;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .replace(/&#8211;/g, '–')
    .replace(/&#8212;/g, '—')
    .replace(/&#8216;/g, '‘')
    .replace(/&#8217;/g, '’')
    .replace(/&#8220;/g, '“')
    .replace(/&#8221;/g, '”')
    .replace(/&nbsp;/g, ' ');
}

/**
 * Strips HTML tags safely to return readable plain text
 */
export function stripHtml(htmlString?: string): string {
  if (!htmlString) return '';
  const decoded = decodeHtml(htmlString);
  return decoded
    .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
    .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Formats WooCommerce minor price units into Indian Rupee format (e.g. 99900 -> ₹999)
 */
export function formatPrice(
  minorUnits: string | number | undefined | null,
  minorUnitDecimals = 2,
  symbol = '₹'
): string {
  if (minorUnits === undefined || minorUnits === null || minorUnits === '') {
    return `${symbol}0`;
  }
  const numericVal = typeof minorUnits === 'number' ? minorUnits : parseFloat(minorUnits);
  if (isNaN(numericVal)) return `${symbol}0`;

  const realAmount = numericVal / Math.pow(10, minorUnitDecimals);

  const formatted = realAmount.toLocaleString('en-IN', {
    maximumFractionDigits: realAmount % 1 !== 0 ? minorUnitDecimals : 0,
    minimumFractionDigits: 0,
  });

  return `${symbol}${formatted}`;
}

/**
 * Calculates discount percentage between regular price and sale price
 */
export function getDiscountPercentage(
  regularMinor?: string | number,
  saleMinor?: string | number
): number {
  if (!regularMinor || !saleMinor) return 0;
  const reg = Number(regularMinor);
  const sale = Number(saleMinor);
  if (isNaN(reg) || isNaN(sale) || reg <= 0 || sale >= reg) return 0;
  return Math.round(((reg - sale) / reg) * 100);
}

/**
 * Standard color mapping for color swatch display
 */
export function getColorSwatch(colorNameOrSlug?: string): { hex: string; border: boolean } {
  if (!colorNameOrSlug) return { hex: '#cccccc', border: false };
  const lower = colorNameOrSlug.toLowerCase().trim();

  switch (lower) {
    case 'black':
      return { hex: '#1C1917', border: false };
    case 'white':
      return { hex: '#FFFFFF', border: true };
    case 'gray':
    case 'grey':
      return { hex: '#78716C', border: false };
    case 'green':
      return { hex: '#2E7D32', border: false };
    case 'blue':
      return { hex: '#1E40AF', border: false };
    case 'pink':
      return { hex: '#EC4899', border: false };
    case 'brown':
      return { hex: '#78350F', border: false };
    case 'gold':
    case 'yellow':
      return { hex: '#EAB308', border: false };
    default:
      return { hex: '#9CA3AF', border: false };
  }
}

/**
 * Generates an SEO-friendly canonical URL path for a product
 */
export function getProductUrl(product: { id: number | string; slug?: string }): string {
  if (product.slug && typeof product.slug === 'string' && product.slug.trim()) {
    return `/product/${product.slug.trim()}`;
  }
  return `/product/${product.id}`;
}
