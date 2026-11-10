import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Search,
  SlidersHorizontal,
  X,
  ChevronDown,
  RotateCcw,
  Check,
  AlertCircle,
  PackageOpen,
} from 'lucide-react';
import { Product, ProductCategory } from '../types';
import { getProducts } from '../services/api';
import { ProductCard } from '../components/ProductCard';
import { SeoHelmet } from '../components/SeoHelmet';
import { decodeHtml, getColorSwatch } from '../utils/formatters';

interface ShopPageProps {
  categories: ProductCategory[];
}

const AVAILABLE_COLORS = [
  { name: 'Black', slug: 'black' },
  { name: 'White', slug: 'white' },
  { name: 'Gray', slug: 'gray' },
  { name: 'Green', slug: 'green' },
  { name: 'Blue', slug: 'blue' },
  { name: 'Pink', slug: 'pink' },
];

export const ShopPage: React.FC<ShopPageProps> = ({ categories }) => {
  const [searchParams, setSearchParams] = useSearchParams();

  // URL query params
  const currentCategory = searchParams.get('category') || '';
  const currentSearch = searchParams.get('search') || '';
  const currentOrderBy = searchParams.get('orderby') || 'date';
  const currentOrder = searchParams.get('order') || 'desc';
  const currentColor = searchParams.get('color') || '';

  // Local state
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalProducts, setTotalProducts] = useState(0);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [searchInput, setSearchInput] = useState(currentSearch);

  // Sync search input if URL changes
  useEffect(() => {
    setSearchInput(currentSearch);
  }, [currentSearch]);

  // Fetch products when filters change (page 1)
  const fetchProductsList = useCallback(
    async (pageToFetch = 1, append = false) => {
      try {
        if (append) {
          setLoadingMore(true);
        } else {
          setLoading(true);
          setError(null);
        }

        const res = await getProducts({
          page: pageToFetch,
          perPage: 24,
          category: currentCategory ? Number(currentCategory) : undefined,
          search: currentSearch || undefined,
          orderby: (currentOrderBy as 'date' | 'price') || 'date',
          order: (currentOrder as 'asc' | 'desc') || 'desc',
          color: currentColor || undefined,
        });

        if (append) {
          setProducts((prev) => [...prev, ...res.products]);
        } else {
          setProducts(res.products);
        }

        setCurrentPage(pageToFetch);
        setTotalPages(res.totalPages);
        setTotalProducts(res.totalProducts);
      } catch (err) {
        console.error('Failed to fetch products', err);
        setError(
          err instanceof Error
            ? err.message
            : 'Could not connect to store catalog. Please check your connection and retry.'
        );
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [currentCategory, currentSearch, currentOrderBy, currentOrder, currentColor]
  );

  useEffect(() => {
    fetchProductsList(1, false);
  }, [fetchProductsList]);

  // Filter setters
  const updateQuery = (newParams: Record<string, string | null>) => {
    const updated = new URLSearchParams(searchParams);
    for (const [key, val] of Object.entries(newParams)) {
      if (val === null || val === '') {
        updated.delete(key);
      } else {
        updated.set(key, val);
      }
    }
    setSearchParams(updated, { replace: true });
  };

  const handleCategorySelect = (catId: number | null) => {
    updateQuery({
      category: catId !== null ? String(catId) : null,
    });
  };

  const handleColorToggle = (colorSlug: string) => {
    if (currentColor === colorSlug) {
      updateQuery({ color: null });
    } else {
      updateQuery({ color: colorSlug });
    }
  };

  const handleSortChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    if (val === 'price_asc') {
      updateQuery({ orderby: 'price', order: 'asc' });
    } else if (val === 'price_desc') {
      updateQuery({ orderby: 'price', order: 'desc' });
    } else {
      // Newest
      updateQuery({ orderby: 'date', order: 'desc' });
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateQuery({ search: searchInput.trim() || null });
  };

  const handleClearFilters = () => {
    setSearchInput('');
    setSearchParams(new URLSearchParams(), { replace: true });
  };

  const handleLoadMore = () => {
    if (currentPage < totalPages && !loadingMore) {
      fetchProductsList(currentPage + 1, true);
    }
  };

  const activeCategoryObj = categories.find((c) => String(c.id) === currentCategory);
  const activeSortVal =
    currentOrderBy === 'price' && currentOrder === 'asc'
      ? 'price_asc'
      : currentOrderBy === 'price' && currentOrder === 'desc'
      ? 'price_desc'
      : 'date_desc';

  const hasActiveFilters =
    Boolean(currentCategory) || Boolean(currentSearch) || Boolean(currentColor);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      <SeoHelmet
        title={
          activeCategoryObj
            ? `${decodeHtml(activeCategoryObj.name)} Storage Solutions`
            : currentSearch
            ? `Search: "${currentSearch}"`
            : 'Shop Affordable Storage & Organization Furniture'
        }
        description="Browse heavy duty storage racks, kitchen shelves, collapsible wardrobes, plant stands, and shoe racks with free delivery across India."
      />

      {/* Page Heading & Search */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-[#E7E2D8]">
        <div>
          <h1 className="text-2xl sm:text-4xl font-extrabold text-[#22201D] font-serif">
            {activeCategoryObj
              ? decodeHtml(activeCategoryObj.name)
              : currentSearch
              ? `Search results for "${currentSearch}"`
              : 'All Storage & Organization'}
          </h1>
          <p className="text-sm text-[#78716C] mt-1.5">
            Showing {products.length} of {totalProducts} items &bull; Free Pan-India Delivery
          </p>
        </div>

        {/* Search & Sort Row */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          {/* Search box */}
          <form onSubmit={handleSearchSubmit} className="relative min-w-[240px]">
            <input
              type="text"
              placeholder="Filter products..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              className="w-full bg-white border border-[#E7E2D8] focus:border-[#C85A17] text-sm text-[#2D2A26] placeholder-[#8C827A] rounded-xl pl-9 pr-8 py-2.5 transition-all focus:outline-none focus:ring-2 focus:ring-[#C85A17]/20"
            />
            <Search className="w-4 h-4 text-[#8C827A] absolute left-3 top-1/2 -translate-y-1/2" />
            {searchInput && (
              <button
                type="button"
                onClick={() => {
                  setSearchInput('');
                  updateQuery({ search: null });
                }}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#A8A29E] hover:text-[#2D2A26]"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </form>

          {/* Sort Dropdown */}
          <div className="relative">
            <select
              value={activeSortVal}
              onChange={handleSortChange}
              className="w-full appearance-none bg-white border border-[#E7E2D8] hover:border-[#DACFC0] text-xs sm:text-sm font-semibold text-[#2D2A26] rounded-xl pl-3.5 pr-8 py-2.5 focus:outline-none focus:ring-2 focus:ring-[#C85A17]/20 cursor-pointer"
            >
              <option value="date_desc">Newest Arrivals</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>
            <ChevronDown className="w-4 h-4 text-[#78716C] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>

          {/* Mobile Filter Trigger Button */}
          <button
            type="button"
            onClick={() => setMobileFilterOpen(true)}
            className="md:hidden flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-[#E7E2D8] text-xs font-bold text-[#2D2A26]"
          >
            <SlidersHorizontal className="w-4 h-4 text-[#C85A17]" />
            <span>Filters {hasActiveFilters && '(Active)'}</span>
          </button>
        </div>
      </div>

      {/* Category Chips Bar (Horizontal Scrollable) */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        <button
          type="button"
          onClick={() => handleCategorySelect(null)}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all ${
            !currentCategory
              ? 'bg-[#2D2A26] text-white shadow-sm'
              : 'bg-white border border-[#E7E2D8] text-[#57534E] hover:bg-[#F3EFE6]'
          }`}
        >
          All Items
        </button>

        {categories.map((cat) => {
          const isSelected = currentCategory === String(cat.id);
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => handleCategorySelect(cat.id)}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all flex items-center gap-1.5 ${
                isSelected
                  ? 'bg-[#C85A17] text-white shadow-sm'
                  : 'bg-white border border-[#E7E2D8] text-[#57534E] hover:bg-[#F3EFE6]'
              }`}
            >
              <span>{decodeHtml(cat.name)}</span>
              {cat.count !== undefined && (
                <span
                  className={`text-[11px] px-1.5 py-0.2 rounded-full ${
                    isSelected ? 'bg-white/20 text-white' : 'bg-[#F2EFE9] text-[#78716C]'
                  }`}
                >
                  {cat.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Color Swatch Filter Bar */}
      <div className="bg-white rounded-2xl p-4 border border-[#ECE7DE] shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center flex-wrap gap-2 sm:gap-3">
          <span className="text-xs font-bold uppercase tracking-wider text-[#78716C] mr-1">
            Color:
          </span>

          {AVAILABLE_COLORS.map((col) => {
            const isSelected = currentColor.toLowerCase() === col.slug;
            const swatch = getColorSwatch(col.slug);

            return (
              <button
                key={col.slug}
                type="button"
                onClick={() => handleColorToggle(col.slug)}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                  isSelected
                    ? 'border-[#C85A17] bg-[#FAF0E6] text-[#A3430A] ring-2 ring-[#C85A17]/20 font-bold'
                    : 'border-[#E7E2D8] bg-[#FAF9F6] text-[#44403C] hover:bg-white'
                }`}
                title={`Filter by ${col.name}`}
              >
                <span
                  className={`w-3.5 h-3.5 rounded-full inline-block flex-shrink-0 ${
                    swatch.border ? 'border border-[#CBD5E1]' : ''
                  }`}
                  style={{ backgroundColor: swatch.hex }}
                />
                <span>{col.name}</span>
                {isSelected && <Check className="w-3.5 h-3.5 text-[#C85A17]" />}
              </button>
            );
          })}
        </div>

        {/* Clear Filters Button */}
        {hasActiveFilters && (
          <button
            type="button"
            onClick={handleClearFilters}
            className="flex items-center gap-1.5 text-xs font-bold text-[#C85A17] hover:text-[#A3430A] transition-colors py-1 px-2.5 rounded-lg hover:bg-[#FAF0E6]"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Filters</span>
          </button>
        )}
      </div>

      {/* Error State */}
      {error && (
        <div className="bg-[#FEF2F2] border border-[#FECACA] rounded-2xl p-6 text-center space-y-3">
          <AlertCircle className="w-8 h-8 text-[#DC2626] mx-auto" />
          <h3 className="text-base font-bold text-[#991B1B]">Unable to load catalog</h3>
          <p className="text-xs sm:text-sm text-[#B91C1C] max-w-md mx-auto">{error}</p>
          <button
            onClick={() => fetchProductsList(1, false)}
            className="px-5 py-2 rounded-xl bg-[#DC2626] text-white text-xs font-bold hover:bg-[#B91C1C] transition-colors"
          >
            Try Again
          </button>
        </div>
      )}

      {/* Products Grid: 2 columns on mobile, 4 on desktop */}
      {loading && !loadingMore ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              className="bg-white rounded-2xl border border-[#ECE7DE] p-4 h-84 animate-pulse space-y-3"
            >
              <div className="w-full aspect-square bg-[#F0EDE6] rounded-xl" />
              <div className="h-3.5 bg-[#F0EDE6] rounded w-1/3" />
              <div className="h-4 bg-[#F0EDE6] rounded w-5/6" />
              <div className="h-4 bg-[#F0EDE6] rounded w-1/2" />
            </div>
          ))}
        </div>
      ) : products.length === 0 && !error ? (
        /* Empty State */
        <div className="py-20 bg-white rounded-3xl border border-[#ECE7DE] text-center space-y-4 p-6">
          <div className="w-16 h-16 mx-auto rounded-3xl bg-[#FAF0E6] flex items-center justify-center text-[#C85A17]">
            <PackageOpen className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold text-[#2D2A26]">No products found</h3>
          <p className="text-xs sm:text-sm text-[#78716C] max-w-md mx-auto">
            We couldn&apos;t find any items matching your current filters. Try selecting a different category or clearing search terms.
          </p>
          <button
            type="button"
            onClick={handleClearFilters}
            className="px-6 py-2.5 rounded-xl bg-[#2D2A26] hover:bg-[#C85A17] text-white text-xs font-bold transition-all shadow-sm"
          >
            View All Products
          </button>
        </div>
      ) : (
        <div className="space-y-10">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {products.map((product, pIdx) => (
              <ProductCard key={`${product.id}-${pIdx}`} product={product} />
            ))}
          </div>

          {/* Load More Button */}
          {currentPage < totalPages && (
            <div className="text-center pt-4">
              <button
                type="button"
                onClick={handleLoadMore}
                disabled={loadingMore}
                className="px-8 py-3.5 rounded-2xl bg-white border border-[#E7E2D8] hover:border-[#DACFC0] hover:bg-[#FAF9F6] text-[#2D2A26] font-bold text-sm shadow-sm transition-all active:scale-95 disabled:opacity-50"
              >
                {loadingMore ? 'Loading next products...' : `Load More Products (${products.length} of ${totalProducts})`}
              </button>
            </div>
          )}
        </div>
      )}

      {/* Mobile Filters Modal */}
      {mobileFilterOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-sm"
            onClick={() => setMobileFilterOpen(false)}
          />
          <div className="fixed inset-y-0 right-0 w-4/5 max-w-sm bg-white p-6 shadow-2xl flex flex-col justify-between overflow-y-auto animate-in slide-in-from-right duration-200">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-[#E7E2D8]">
                <h3 className="font-bold text-lg text-[#2D2A26]">Catalog Filters</h3>
                <button
                  onClick={() => setMobileFilterOpen(false)}
                  className="p-1.5 text-[#78716C]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Mobile Categories list */}
              <div className="mt-6">
                <p className="text-xs font-bold uppercase tracking-wider text-[#78716C] mb-3">
                  Categories
                </p>
                <div className="space-y-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      handleCategorySelect(null);
                      setMobileFilterOpen(false);
                    }}
                    className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold ${
                      !currentCategory ? 'bg-[#FAF0E6] text-[#C85A17]' : 'hover:bg-[#FAF9F6]'
                    }`}
                  >
                    All Categories
                  </button>
                  {categories.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => {
                        handleCategorySelect(c.id);
                        setMobileFilterOpen(false);
                      }}
                      className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold flex justify-between items-center ${
                        currentCategory === String(c.id)
                          ? 'bg-[#FAF0E6] text-[#C85A17]'
                          : 'hover:bg-[#FAF9F6]'
                      }`}
                    >
                      <span>{decodeHtml(c.name)}</span>
                      {c.count !== undefined && (
                        <span className="text-[10px] text-[#A8A29E]">{c.count}</span>
                      )}
                    </button>
                  ))}
                </div>
              </div>

              {/* Mobile Color list */}
              <div className="mt-6 pt-4 border-t border-[#E7E2D8]">
                <p className="text-xs font-bold uppercase tracking-wider text-[#78716C] mb-3">
                  Color
                </p>
                <div className="flex flex-wrap gap-2">
                  {AVAILABLE_COLORS.map((col) => (
                    <button
                      key={col.slug}
                      type="button"
                      onClick={() => {
                        handleColorToggle(col.slug);
                        setMobileFilterOpen(false);
                      }}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold border flex items-center gap-2 ${
                        currentColor.toLowerCase() === col.slug
                          ? 'border-[#C85A17] bg-[#FAF0E6] text-[#C85A17]'
                          : 'border-[#E7E2D8]'
                      }`}
                    >
                      <span
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: getColorSwatch(col.slug).hex }}
                      />
                      <span>{col.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="pt-6 border-t border-[#E7E2D8]">
              <button
                type="button"
                onClick={() => {
                  handleClearFilters();
                  setMobileFilterOpen(false);
                }}
                className="w-full py-2.5 rounded-xl border border-[#E7E2D8] text-xs font-bold text-[#78716C] hover:bg-[#FAF9F6]"
              >
                Clear All Filters
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
