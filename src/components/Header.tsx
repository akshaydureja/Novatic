import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ShoppingBag,
  Search,
  Menu,
  X,
  Truck,
  ShieldCheck,
  RotateCcw,
  ChevronDown,
  Layers,
  ArrowRight,
  ExternalLink,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { ProductCategory, Product } from '../types';
import { getProducts } from '../services/api';
import { decodeHtml, formatPrice, getProductUrl } from '../utils/formatters';

interface HeaderProps {
  categories?: ProductCategory[];
}

export const Header: React.FC<HeaderProps> = ({ categories = [] }) => {
  const { totalItemsCount, openCart } = useCart();
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState<Product[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showLiveSearch, setShowLiveSearch] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [categoryDropdownOpen, setCategoryDropdownOpen] = useState(false);
  const searchContainerRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  // Live search debounce
  useEffect(() => {
    if (!searchTerm.trim() || searchTerm.trim().length < 2) {
      setSearchResults([]);
      setShowLiveSearch(false);
      return;
    }

    const timer = setTimeout(async () => {
      try {
        setIsSearching(true);
        const res = await getProducts({ search: searchTerm.trim(), perPage: 4 });
        setSearchResults(res.products);
        setShowLiveSearch(true);
      } catch (err) {
        console.warn('Live search error', err);
      } finally {
        setIsSearching(false);
      }
    }, 280);

    return () => clearTimeout(timer);
  }, [searchTerm]);

  // Click outside listener for search suggestions
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(e.target as Node)
      ) {
        setShowLiveSearch(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      setShowLiveSearch(false);
      navigate(`/shop?search=${encodeURIComponent(searchTerm.trim())}`);
      setMobileMenuOpen(false);
    }
  };

  const handleSelectProduct = (product: Product) => {
    setShowLiveSearch(false);
    setSearchTerm('');
    navigate(getProductUrl(product));
  };

  return (
    <>
      {/* Accessibility Skip Link */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:px-4 focus:py-2 focus:bg-[#C85A17] focus:text-white focus:rounded-lg focus:shadow-lg focus:outline-none"
      >
        Skip to main content
      </a>

      {/* Top Reassurance Announcement Bar */}
      <div className="bg-[#2D2A26] text-[#F3EFE6] text-xs py-1.5 px-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="hidden sm:flex items-center space-x-6 text-[11px] font-medium tracking-wide">
            <span className="flex items-center gap-1.5">
              <Truck className="w-3.5 h-3.5 text-[#E68A5C]" />
              Free All-India Doorstep Delivery
            </span>
            <span className="flex items-center gap-1.5">
              <RotateCcw className="w-3.5 h-3.5 text-[#E68A5C]" />
              7-Day Easy Returns
            </span>
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-[#E68A5C]" />
              Rust-Proof Heavy Duty Quality
            </span>
          </div>
          <div className="flex items-center gap-2.5 text-center sm:text-right w-full sm:w-auto font-medium text-[11px] text-[#E5DFD3] justify-center sm:justify-end">
            <span>Affordable Storage Furniture &amp; Organization Solutions</span>
            <span className="hidden sm:inline text-[#78716C]">&bull;</span>
            <a
              href="https://novaticfurniture.com/blog/"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline text-[#D6D0C7] hover:text-[#E68A5C] transition-colors"
              title="Novatic Storage Blog"
            >
              Storage Blog
            </a>
          </div>
        </div>
      </div>

      {/* Sticky Main Header */}
      <header className="sticky top-0 z-40 bg-[#FAF9F6]/95 backdrop-blur-md border-b border-[#E7E2D8] transition-shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 md:h-20 gap-4">
            
            {/* Zone 1: Mobile Menu Button & Brand Wordmark */}
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-2 -ml-2 rounded-xl text-[#2D2A26] hover:bg-[#EFECE6] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C85A17] lg:hidden min-h-[44px] min-w-[44px] flex items-center justify-center"
                aria-label="Toggle navigation menu"
                aria-expanded={mobileMenuOpen}
              >
                {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>

              <Link
                to="/"
                className="group flex items-center whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C85A17] rounded-xl py-1 px-1.5"
                aria-label="Novatic Furniture - Organised Home is Sweet Home"
              >
                <img
                  src="/assets/aistudio/novatic-brand-logo.png"
                  alt="Novatic Furniture - Organised Home is Sweet Home"
                  className="h-10 sm:h-12 w-auto object-contain transition-transform group-hover:scale-102"
                />
              </Link>
            </div>

            {/* Zone 2: Navigation Links (Desktop) */}
            <nav className="hidden lg:flex items-center space-x-1" aria-label="Main navigation">
              <Link
                to="/"
                className="px-3.5 py-2 text-sm font-semibold text-[#2D2A26] hover:text-[#C85A17] transition-colors rounded-xl hover:bg-[#F3EFE6] whitespace-nowrap shrink-0"
              >
                Home
              </Link>
              <Link
                to="/shop"
                className="px-3.5 py-2 text-sm font-semibold text-[#2D2A26] hover:text-[#C85A17] transition-colors rounded-xl hover:bg-[#F3EFE6] whitespace-nowrap shrink-0"
              >
                Shop All
              </Link>

              {/* Categories Dropdown */}
              <div
                className="relative"
                onMouseEnter={() => setCategoryDropdownOpen(true)}
                onMouseLeave={() => setCategoryDropdownOpen(false)}
              >
                <button
                  type="button"
                  onClick={() => setCategoryDropdownOpen(!categoryDropdownOpen)}
                  className="px-3.5 py-2 text-sm font-semibold text-[#2D2A26] hover:text-[#C85A17] transition-colors rounded-xl hover:bg-[#F3EFE6] inline-flex items-center gap-1 whitespace-nowrap shrink-0"
                  aria-expanded={categoryDropdownOpen}
                >
                  <span>Categories</span>
                  <ChevronDown className="w-4 h-4 text-[#78716C]" />
                </button>

                {categoryDropdownOpen && (
                  <div className="absolute top-full left-0 w-64 pt-2 z-50">
                    <div className="bg-white rounded-2xl shadow-xl border border-[#E7E2D8] py-2 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-150">
                      <div className="px-4 py-2 border-b border-[#F0ECE1] bg-[#FAF9F6]">
                        <p className="text-xs font-bold text-[#78716C] uppercase tracking-wider">
                          Shop by Category
                        </p>
                      </div>
                      <div className="py-1 max-h-80 overflow-y-auto">
                        <Link
                          to="/shop"
                          onClick={() => setCategoryDropdownOpen(false)}
                          className="flex items-center justify-between px-4 py-2 text-sm text-[#2D2A26] hover:bg-[#FAF9F6] hover:text-[#C85A17] font-semibold"
                        >
                          <span>All Categories</span>
                          <span className="text-xs text-[#A8A29E]">Browse</span>
                        </Link>
                        {categories.map((cat) => (
                          <Link
                            key={cat.id}
                            to={`/category/${cat.slug}`}
                            onClick={() => setCategoryDropdownOpen(false)}
                            className="flex items-center justify-between px-4 py-2 text-sm text-[#44403C] hover:bg-[#FAF9F6] hover:text-[#C85A17]"
                          >
                            <span>{decodeHtml(cat.name)}</span>
                            {cat.count !== undefined && (
                              <span className="text-xs px-2 py-0.5 rounded-full bg-[#F3EFE6] text-[#78716C]">
                                {cat.count}
                              </span>
                            )}
                          </Link>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <Link
                to="/shop?orderby=price&order=asc"
                className="px-3.5 py-2 text-sm font-semibold text-[#C85A17] hover:text-[#A3430A] transition-colors rounded-xl hover:bg-[#FAF0E6] whitespace-nowrap shrink-0"
              >
                Under ₹999
              </Link>
            </nav>

            {/* Live Search Input (Desktop & Tablet) */}
            <div
              ref={searchContainerRef}
              className="flex-1 max-w-sm hidden md:block relative"
            >
              <form onSubmit={handleSearchSubmit} className="relative">
                <input
                  type="text"
                  placeholder="Search racks, shelves, wardrobes..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  onFocus={() => {
                    if (searchResults.length > 0) setShowLiveSearch(true);
                  }}
                  className="w-full bg-[#F2EFE9] border border-transparent focus:border-[#C85A17] focus:bg-white text-sm text-[#2D2A26] placeholder-[#8C827A] rounded-xl pl-9 pr-8 py-2.5 transition-all focus:outline-none focus:ring-2 focus:ring-[#C85A17]/20"
                  aria-label="Search furniture catalog"
                />
                <Search className="w-4 h-4 text-[#8C827A] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                {searchTerm && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchTerm('');
                      setShowLiveSearch(false);
                    }}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#8C827A] hover:text-[#2D2A26]"
                    aria-label="Clear search"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </form>

              {/* Live Search Dropdown Suggestions */}
              {showLiveSearch && (
                <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl shadow-2xl border border-[#E7E2D8] overflow-hidden z-50">
                  <div className="p-3 bg-[#FAF9F6] border-b border-[#F0ECE1] flex justify-between items-center text-xs text-[#78716C]">
                    <span className="font-bold uppercase tracking-wider">
                      {isSearching ? 'Searching...' : `Suggestions for "${searchTerm}"`}
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowLiveSearch(false)}
                      className="text-xs hover:text-[#2D2A26]"
                    >
                      Close
                    </button>
                  </div>

                  {searchResults.length === 0 ? (
                    <div className="p-5 text-center text-xs text-[#78716C]">
                      No exact matches found. Press enter to search catalog.
                    </div>
                  ) : (
                    <div className="divide-y divide-[#F5F2EB]">
                      {searchResults.map((prod) => (
                        <div
                          key={prod.id}
                          onClick={() => handleSelectProduct(prod)}
                          className="p-3 flex items-center gap-3 hover:bg-[#FAF9F6] cursor-pointer transition-colors"
                        >
                          <img
                            src={prod.images?.[0]?.src || '/assets/aistudio/novatic-emblem.png'}
                            alt=""
                            className="w-10 h-10 object-contain rounded-lg bg-white border border-[#ECE7DE] p-1 flex-shrink-0"
                          />
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-bold text-[#2D2A26] truncate">
                              {decodeHtml(prod.name)}
                            </p>
                            <p className="text-[11px] text-[#C85A17] font-extrabold tabular-nums">
                              {formatPrice(
                                prod.prices.price,
                                prod.prices.currency_minor_unit,
                                prod.prices.currency_symbol
                              )}
                            </p>
                          </div>
                          <ArrowRight className="w-3.5 h-3.5 text-[#A8A29E] flex-shrink-0" />
                        </div>
                      ))}

                      <div className="p-2.5 bg-[#FAF9F6] text-center">
                        <button
                          type="button"
                          onClick={handleSearchSubmit}
                          className="text-xs font-bold text-[#C85A17] hover:underline"
                        >
                          View all results for &quot;{searchTerm}&quot; &rarr;
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Zone 3: Primary Action (Cart Drawer Trigger) */}
            <div className="flex items-center gap-2">
              <Link
                to="/shop"
                className="p-2 text-[#2D2A26] hover:text-[#C85A17] md:hidden rounded-xl hover:bg-[#EFECE6] min-h-[44px] min-w-[44px] flex items-center justify-center"
                aria-label="Search store products"
              >
                <Search className="w-5 h-5" />
              </Link>

              <button
                type="button"
                onClick={openCart}
                className="relative flex items-center gap-2 px-3 py-2 sm:px-4 sm:py-2.5 rounded-xl bg-[#2D2A26] text-white hover:bg-[#433E39] active:scale-95 transition-all shadow-sm min-h-[44px] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C85A17]"
                aria-label={`Shopping cart with ${totalItemsCount} items`}
              >
                <ShoppingBag className="w-4 h-4 text-[#E68A5C]" />
                <span className="hidden sm:inline-block text-xs font-bold uppercase tracking-wider">
                  Cart
                </span>
                {totalItemsCount > 0 && (
                  <span className="flex items-center justify-center min-w-5 h-5 px-1.5 text-xs font-bold text-[#2D2A26] bg-[#E68A5C] rounded-full tabular-nums">
                    {totalItemsCount}
                  </span>
                )}
              </button>
            </div>

          </div>
        </div>

        {/* Mobile Search Bar below header */}
        <div className="md:hidden px-4 pb-3 pt-1 border-t border-[#EFECE6]/60">
          <form onSubmit={handleSearchSubmit} className="relative">
            <input
              type="text"
              placeholder="Search storage, racks, stands..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-[#F2EFE9] border border-transparent focus:border-[#C85A17] focus:bg-white text-sm text-[#2D2A26] placeholder-[#8C827A] rounded-xl pl-9 pr-4 py-2.5 transition-all focus:outline-none"
              aria-label="Mobile search"
            />
            <Search className="w-4 h-4 text-[#8C827A] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          </form>
        </div>
      </header>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-sm transition-opacity"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />

          <div className="fixed inset-y-0 left-0 w-4/5 max-w-sm bg-[#FAF9F6] shadow-2xl p-6 flex flex-col justify-between overflow-y-auto animate-in slide-in-from-left duration-200">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-[#E7E2D8]">
                <Link
                  to="/"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center"
                >
                  <img
                    src="/assets/aistudio/novatic-brand-logo.png"
                    alt="Novatic Furniture - Organised Home is Sweet Home"
                    className="h-9 sm:h-10 w-auto object-contain"
                  />
                </Link>
                <button
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-2 text-[#78716C] hover:text-[#2D2A26] min-h-[44px] min-w-[44px] flex items-center justify-center"
                  aria-label="Close navigation menu"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="mt-6 space-y-1">
                <Link
                  to="/"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block px-3 py-2.5 rounded-xl text-base font-semibold text-[#2D2A26] hover:bg-[#EFECE6]"
                >
                  Home
                </Link>
                <Link
                  to="/shop"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block px-3 py-2.5 rounded-xl text-base font-semibold text-[#2D2A26] hover:bg-[#EFECE6]"
                >
                  Shop All Products
                </Link>
                <Link
                  to="/cart"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-between px-3 py-2.5 rounded-xl text-base font-semibold text-[#2D2A26] hover:bg-[#EFECE6]"
                >
                  <span>My Cart</span>
                  {totalItemsCount > 0 && (
                    <span className="px-2 py-0.5 text-xs font-bold bg-[#C85A17] text-white rounded-full">
                      {totalItemsCount}
                    </span>
                  )}
                </Link>
              </div>

              {/* Categories list in mobile menu */}
              <div className="mt-6 pt-4 border-t border-[#E7E2D8]">
                <p className="px-3 text-xs font-bold text-[#78716C] uppercase tracking-wider mb-2">
                  Shop by Room &amp; Need
                </p>
                <div className="space-y-1">
                  {categories.map((cat) => (
                    <Link
                      key={cat.id}
                      to={`/category/${cat.slug}`}
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium text-[#44403C] hover:bg-[#EFECE6]"
                    >
                      <span>{decodeHtml(cat.name)}</span>
                      {cat.count !== undefined && (
                        <span className="text-xs text-[#78716C]">{cat.count} items</span>
                      )}
                    </Link>
                  ))}
                </div>
              </div>

              {/* Customer Policies & Help in Mobile Drawer */}
              <div className="mt-6 pt-4 border-t border-[#E7E2D8] space-y-1">
                <p className="px-3 text-xs font-bold text-[#78716C] uppercase tracking-wider mb-2">
                  Customer Policies &amp; Help
                </p>
                <Link
                  to="/terms-and-conditions"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block px-3 py-2 rounded-xl text-xs font-medium text-[#44403C] hover:bg-[#EFECE6]"
                >
                  Terms &amp; Conditions
                </Link>
                <Link
                  to="/shipping-policy"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block px-3 py-2 rounded-xl text-xs font-medium text-[#44403C] hover:bg-[#EFECE6]"
                >
                  Shipping Policy
                </Link>
                <Link
                  to="/refund-return-policy"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block px-3 py-2 rounded-xl text-xs font-medium text-[#44403C] hover:bg-[#EFECE6]"
                >
                  Refund &amp; Return Policy
                </Link>
                <Link
                  to="/privacy-policy"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block px-3 py-2 rounded-xl text-xs font-medium text-[#44403C] hover:bg-[#EFECE6]"
                >
                  Privacy Policy
                </Link>
                <Link
                  to="/contact"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block px-3 py-2 rounded-xl text-xs font-medium text-[#44403C] hover:bg-[#EFECE6]"
                >
                  Contact Us
                </Link>
                <a
                  href="https://novaticfurniture.com/blog/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium text-[#57534E] hover:bg-[#EFECE6]"
                >
                  <span>Storage Blog &amp; Guides</span>
                  <ExternalLink className="w-3.5 h-3.5 text-[#8C827A]" />
                </a>
              </div>
            </div>

            {/* Mobile Footer Reassurance */}
            <div className="pt-6 border-t border-[#E7E2D8] text-xs text-[#78716C] space-y-2">
              <div className="flex items-center gap-2">
                <Truck className="w-4 h-4 text-[#C85A17]" />
                <span>Pan-India Safe Delivery</span>
              </div>
              <div className="flex items-center gap-2">
                <RotateCcw className="w-4 h-4 text-[#C85A17]" />
                <span>7 Days Return Guarantee</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
