import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ShoppingBag,
  TrendingUp,
  PackageCheck,
  ChevronRight,
  ShieldCheck,
  Truck,
  RotateCcw,
  IndianRupee,
  Star,
  Check,
  SlidersHorizontal,
} from 'lucide-react';
import { Product, ProductCategory } from '../types';
import { getProducts, getCategories } from '../services/api';
import { ProductCard } from '../components/ProductCard';
import { HeroBannerSlider } from '../components/HeroBannerSlider';
import { HomeTopSpotlight } from '../components/HomeTopSpotlight';
import { TrustStrip } from '../components/TrustStrip';
import { SeoHelmet } from '../components/SeoHelmet';
import { decodeHtml, formatPrice, getDiscountPercentage, getProductUrl } from '../utils/formatters';
import { useCart } from '../context/CartContext';

const CATEGORY_META: Record<
  number,
  {
    badge?: string;
    subtitle: string;
    fallbackImage: string;
  }
> = {
  39: {
    badge: 'Bestseller',
    subtitle: 'Versatile storage for every room',
    fallbackImage: 'https://novaticfurniture.com/wp-content/uploads/2025/01/Multipurpose-Rack-1.jpg',
  },
  82: {
    badge: 'Kitchen Essential',
    subtitle: 'Spice racks, sink caddies & fruit trolleys',
    fallbackImage: 'https://novaticfurniture.com/wp-content/uploads/2026/09/Sink-Organiser-1.jpg',
  },
  84: {
    badge: 'Heavy Duty',
    subtitle: 'Multi-tier bookshelves & study trolleys',
    fallbackImage: 'https://novaticfurniture.com/wp-content/uploads/2025/01/PhotoRoom-20240112_194630.png',
  },
  81: {
    badge: 'Modular',
    subtitle: 'Foldable storage drawers & acrylic cabinets',
    fallbackImage:
      'https://novaticfurniture.com/wp-content/uploads/2024/12/37-pp-33-3-5-foldable-plastic-cabinet-for-storage-wardrobe-for-original-imah2p68hxqa9ez4-e1754297522542.webp',
  },
  93: {
    badge: 'Space Saver',
    subtitle: 'Dust-proof portable closets & wardrobes',
    fallbackImage: 'https://novaticfurniture.com/wp-content/uploads/2024/09/Wardrobe-1.jpg',
  },
  80: {
    badge: 'Apartment Fit',
    subtitle: 'Movable shoe racks & compact stands',
    fallbackImage: 'https://novaticfurniture.com/wp-content/uploads/2025/01/Copy-of-CP-with-Wheel-3-copy-e1754299041289.jpg',
  },
  83: {
    badge: 'Rust Proof',
    subtitle: 'Stainless steel foldable drying racks',
    fallbackImage: 'https://novaticfurniture.com/wp-content/uploads/2025/01/31abAT3R8gL-e1754297552937.jpg',
  },
  346: {
    badge: 'Trending Deal',
    subtitle: '360° lockable heavy gamla pot trolleys',
    fallbackImage: 'https://novaticfurniture.com/wp-content/uploads/2026/09/Plant-Stand-pack-4-1.jpg',
  },
};

interface HomePageProps {
  categories: ProductCategory[];
  onCategoriesLoaded?: (cats: ProductCategory[]) => void;
}

export const HomePage: React.FC<HomePageProps> = ({ categories, onCategoriesLoaded }) => {
  const { openQuickView } = useCart();

  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [bestsellers, setBestsellers] = useState<Product[]>([]);
  const [kitchenProducts, setKitchenProducts] = useState<Product[]>([]);
  const [activeTab, setActiveTab] = useState<'all' | 'under999' | 'kitchen' | 'heavy_duty'>('all');
  const [loading, setLoading] = useState(true);
  const [categoryImages, setCategoryImages] = useState<Record<number, string>>({});

  useEffect(() => {
    let isMounted = true;

    async function loadData() {
      try {
        setLoading(true);

        const [productsRes, catsRes] = await Promise.all([
          getProducts({ perPage: 24, orderby: 'date', order: 'desc' }),
          categories.length > 0 ? Promise.resolve(categories) : getCategories(),
        ]);

        if (isMounted) {
          if (categories.length === 0 && onCategoriesLoaded) {
            onCategoriesLoaded(catsRes);
          }

          const prods = productsRes.products;
          setAllProducts(prods);

          // Bestsellers sorted by highest savings
          const sortedByDiscount = [...prods].sort((a, b) => {
            const discA = Number(a.prices.regular_price) - Number(a.prices.price);
            const discB = Number(b.prices.regular_price) - Number(b.prices.price);
            return discB - discA;
          });
          setBestsellers(sortedByDiscount);

          // Kitchen utility products
          const kitchen = prods.filter((p) =>
            p.categories?.some((c) => c.slug.includes('kitchen') || c.id === 82)
          );
          setKitchenProducts(kitchen);

          // Populate missing category images
          const missingImageCats = catsRes.filter((c) => !c.image || !c.image.src);
          if (missingImageCats.length > 0) {
            const fallbackMap: Record<number, string> = {};
            for (const cat of missingImageCats) {
              const matched = prods.find((p) => p.categories?.some((c) => c.id === cat.id));
              if (matched && matched.images?.[0]?.src) {
                fallbackMap[cat.id] = matched.images[0].src;
              } else {
                try {
                  const singleCatRes = await getProducts({ category: cat.id, perPage: 1 });
                  if (singleCatRes.products[0]?.images?.[0]?.src) {
                    fallbackMap[cat.id] = singleCatRes.products[0].images[0].src;
                  }
                } catch {
                  // Fallback safely
                }
              }
            }
            setCategoryImages(fallbackMap);
          }
        }
      } catch (err) {
        console.error('Failed to load homepage data', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    loadData();

    return () => {
      isMounted = false;
    };
  }, []);

  // Filtered shelf products
  const filteredShelfProducts = React.useMemo(() => {
    if (activeTab === 'under999') {
      return allProducts.filter((p) => Number(p.prices.price) <= 99900).slice(0, 8);
    }
    if (activeTab === 'kitchen') {
      return kitchenProducts.slice(0, 8);
    }
    if (activeTab === 'heavy_duty') {
      return allProducts
        .filter((p) => p.name.toLowerCase().includes('metal') || p.name.toLowerCase().includes('rack'))
        .slice(0, 8);
    }
    return bestsellers.slice(0, 8);
  }, [activeTab, allProducts, bestsellers, kitchenProducts]);

  return (
    <div className="space-y-12 sm:space-y-16 pb-16">
      <SeoHelmet
        title="Novatic Furniture – Buy Heavy-Duty Multipurpose Racks, Kitchen Organizers & Plant Stands Online India"
        description="Shop heavy-duty multipurpose racks, kitchen organizers, collapsible wardrobes, bookshelves, and shoe racks. High-utility storage with free pan-India delivery."
        canonicalPath="/"
        breadcrumbs={[
          { name: 'Home', url: '/' },
        ]}
      />

      {/* 1. TOP SPOTLIGHT & SHOPPABLE STORIES BAR: Flash deals slider + urgency countdown + story pods */}
      <HomeTopSpotlight products={allProducts} onQuickView={openQuickView} />

      {/* 2. SHOPPING-FIRST PRODUCT SHELF: Featured Organizers & Deals right below Quick Room Organizers */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[#E7E2D8] mb-6 gap-4">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#C85A17] uppercase tracking-widest mb-1">
              <TrendingUp className="w-3.5 h-3.5" />
              <span>Direct Shopping Shelf</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#22201D] font-serif tracking-tight">
              Featured Organizers &amp; Deals
            </h2>
          </div>

          {/* Interactive Filter Tabs */}
          <div className="flex items-center bg-[#EFECE6] p-1 rounded-2xl overflow-x-auto scrollbar-none">
            <button
              type="button"
              onClick={() => setActiveTab('all')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                activeTab === 'all'
                  ? 'bg-white text-[#2D2A26] shadow-sm'
                  : 'text-[#78716C] hover:text-[#2D2A26]'
              }`}
            >
              All Bestsellers
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('under999')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                activeTab === 'under999'
                  ? 'bg-white text-[#2D2A26] shadow-sm'
                  : 'text-[#78716C] hover:text-[#2D2A26]'
              }`}
            >
              Under ₹999 Deals
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('kitchen')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                activeTab === 'kitchen'
                  ? 'bg-white text-[#2D2A26] shadow-sm'
                  : 'text-[#78716C] hover:text-[#2D2A26]'
              }`}
            >
              Kitchen Storage
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('heavy_duty')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                activeTab === 'heavy_duty'
                  ? 'bg-white text-[#2D2A26] shadow-sm'
                  : 'text-[#78716C] hover:text-[#2D2A26]'
              }`}
            >
              Heavy Duty Metal Racks
            </button>
          </div>
        </div>

        {/* Product Grid: 2 cols on mobile, 4 on desktop */}
        {loading ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {Array.from({ length: 8 }).map((_, i) => (
              <div
                key={i}
                className="bg-white rounded-2xl border border-[#ECE7DE] p-4 h-80 animate-pulse space-y-3"
              >
                <div className="w-full aspect-square bg-[#F0EDE6] rounded-xl" />
                <div className="h-4 bg-[#F0EDE6] rounded w-3/4" />
                <div className="h-4 bg-[#F0EDE6] rounded w-1/2" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {filteredShelfProducts.map((p, pIdx) => (
              <ProductCard key={`${p.id}-${pIdx}`} product={p} />
            ))}
          </div>
        )}

        <div className="mt-8 text-center">
          <Link
            to="/shop"
            className="inline-flex items-center gap-2 px-8 py-3.5 rounded-2xl bg-[#2D2A26] hover:bg-[#C85A17] active:scale-95 text-white font-bold text-sm shadow-md transition-all"
          >
            <span>Explore All {allProducts.length} Products in Catalog</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* 3. INTERACTIVE HERO PRODUCTS SLIDER: Dynamic dotted carousel banner */}
      <HeroBannerSlider products={allProducts} onQuickView={openQuickView} />

      {/* Trust & Guarantee Strip */}
      <TrustStrip />

      {/* 4. SHOP BY CATEGORY: High-impact cards with large photography */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4 pb-4 border-b border-[#E7E2D8]">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#C85A17] uppercase tracking-widest mb-1.5">
              <span>Smart Furniture Collections</span>
            </div>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#22201D] font-serif tracking-tight">
              Shop by Category
            </h2>
            <p className="text-xs sm:text-sm text-[#78716C] mt-1 max-w-xl">
              Heavy-duty organization solutions engineered for compact Indian apartments and busy homes
            </p>
          </div>

          <Link
            to="/shop"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white border border-[#E7E2D8] hover:border-[#C85A17] text-xs font-bold text-[#2D2A26] hover:text-[#C85A17] transition-all shadow-xs self-start sm:self-auto"
          >
            <span>Browse Full Catalog</span>
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        {/* 4-column (desktop) / 3-column (tablet) / 2-column (mobile) rich category showcase */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
          {categories.map((cat) => {
            const meta = CATEGORY_META[cat.id] || {
              subtitle: 'Storage & home organization',
              fallbackImage: 'https://novaticfurniture.com/wp-content/uploads/2025/01/Multipurpose-Rack-1.jpg',
            };
            const rawImg = cat.image?.src || categoryImages[cat.id];
            const imgSrc = rawImg || meta.fallbackImage;
            const title = decodeHtml(cat.name);

            return (
              <Link
                key={cat.id}
                to={`/category/${cat.slug}`}
                className="group bg-white rounded-3xl border border-[#E7E2D8] hover:border-[#C85A17] hover:shadow-xl transition-all duration-300 flex flex-col overflow-hidden"
              >
                {/* Large Product Visual Area with ample height and subtle zoom */}
                <div className="relative aspect-[4/3] sm:h-52 bg-gradient-to-b from-[#FAF9F6] to-[#F5F2EB] p-4 sm:p-5 flex items-center justify-center overflow-hidden">
                  {meta.badge && (
                    <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-[10px] sm:text-xs font-bold uppercase tracking-wider bg-white/90 text-[#C85A17] shadow-xs border border-[#E7E2D8]/80 z-10 backdrop-blur-xs">
                      {meta.badge}
                    </span>
                  )}
                  <img
                    src={imgSrc}
                    alt={title}
                    loading="lazy"
                    className="w-full h-full object-contain mix-blend-multiply group-hover:scale-108 transition-transform duration-500 ease-out"
                  />
                </div>

                {/* Card Body */}
                <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="text-sm sm:text-base font-bold text-[#22201D] group-hover:text-[#C85A17] transition-colors line-clamp-1">
                      {title}
                    </h3>
                    <p className="text-xs text-[#78716C] line-clamp-1 mt-1">
                      {meta.subtitle}
                    </p>
                  </div>

                  <div className="pt-3 mt-3 border-t border-[#F5F2EB] flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#8C827A]">
                      {cat.count !== undefined ? `${cat.count} Items` : 'Explore'}
                    </span>
                    <span className="inline-flex items-center gap-1 font-bold text-[#C85A17] group-hover:translate-x-1 transition-transform">
                      <span>Explore</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 4. CURATED ROOM SHOWCASE (Branding + Real Products) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-br from-[#FAF0E6] via-[#FAF9F6] to-[#F5ECE0] rounded-3xl p-6 sm:p-10 border border-[#E7E2D8]">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            
            <div className="lg:col-span-5 space-y-4">
              <span className="text-xs font-extrabold uppercase tracking-widest text-[#C85A17]">
                Room-by-Room Organization
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#22201D] font-serif leading-tight">
                Designed for Compact Kitchens &amp; Balconies
              </h2>
              <p className="text-sm text-[#615B53] leading-relaxed">
                Indian kitchens and balconies face unique challenges: moisture, heavy vessels, and tight counter spaces. Our multipurpose racks are crafted from rust-resistant powder-coated iron with weight ratings up to 50kg.
              </p>

              <div className="space-y-2 pt-2 text-xs text-[#57534E]">
                <div className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-[#16A34A]" />
                  <span>Heavy-gauge square steel tubes prevent wobbling</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-[#16A34A]" />
                  <span>Lockable casters allow effortless cleaning underneath</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-[#16A34A]" />
                  <span>Slotted ventilation shelves keep spices &amp; produce fresh</span>
                </div>
              </div>

              <div className="pt-2">
                <Link
                  to="/category/kitchen_utility"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-[#C85A17] hover:bg-[#B34B0F] text-white text-xs sm:text-sm font-bold shadow-md transition-all"
                >
                  <span>Shop Kitchen Utility Range</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            {/* 2 Featured Kitchen/Balcony Mini Cards */}
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {kitchenProducts.slice(0, 2).map((item, idx) => (
                <div
                  key={`${item.id}-${idx}`}
                  className="bg-white rounded-2xl p-4 border border-[#ECE7DE] shadow-sm flex flex-col justify-between"
                >
                  <div className="aspect-square bg-[#FAF9F6] rounded-xl p-3 mb-3 overflow-hidden flex items-center justify-center">
                    <img
                      src={item.images?.[0]?.src}
                      alt={decodeHtml(item.name)}
                      className="max-h-full max-w-full object-contain mix-blend-multiply"
                    />
                  </div>
                  <div className="space-y-1">
                    <h4 className="text-xs font-bold text-[#2D2A26] line-clamp-2">
                      {decodeHtml(item.name)}
                    </h4>
                    <div className="flex items-baseline gap-2 pt-1">
                      <span className="text-base font-black text-[#242424] tabular-nums">
                        {formatPrice(item.prices.price, item.prices.currency_minor_unit, item.prices.currency_symbol)}
                      </span>
                      {item.prices.regular_price && (
                        <span className="text-xs text-[#9E978E] line-through tabular-nums">
                          {formatPrice(item.prices.regular_price, item.prices.currency_minor_unit, item.prices.currency_symbol)}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="pt-3 mt-2 border-t border-[#F5F2EB] flex gap-2">
                    <button
                      type="button"
                      onClick={() => openQuickView(item)}
                      className="flex-1 py-2 rounded-xl bg-[#2D2A26] hover:bg-[#C85A17] text-white text-xs font-bold transition-colors"
                    >
                      Quick View
                    </button>
                    <Link
                      to={getProductUrl(item)}
                      className="p-2 rounded-xl bg-[#FAF9F6] hover:bg-[#EFECE6] text-[#2D2A26] text-xs font-bold flex items-center justify-center border border-[#ECE7DE]"
                      aria-label="View details"
                    >
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>

          </div>
        </div>
      </section>

      {/* 5. BRANDING & QUALITY GUARANTEE (Accessible & Concrete) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10 space-y-2">
          <span className="text-xs font-extrabold uppercase tracking-widest text-[#C85A17]">
            Crafted for Daily Use
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#22201D] font-serif">
            Built for Heavy Loads &amp; Indian Climates
          </h2>
          <p className="text-sm text-[#78716C]">
            Unlike lightweight plastic organizers that bend, Novatic designs products with industrial steel tubing and scratch-proof finishes.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-white rounded-2xl p-6 border border-[#ECE7DE] space-y-3 shadow-xs">
            <div className="w-10 h-10 rounded-xl bg-[#FAF0E6] text-[#C85A17] flex items-center justify-center font-bold">
              50kg
            </div>
            <h4 className="text-sm font-bold text-[#2D2A26]">High Weight Capacity</h4>
            <p className="text-xs text-[#78716C] leading-relaxed">
              Reinforced welding easily supports heavy kitchen jars, microwave ovens, planters, and stackable storage boxes.
            </p>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-[#ECE7DE] space-y-3 shadow-xs">
            <div className="w-10 h-10 rounded-xl bg-[#F0FDF4] text-[#16A34A] flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h4 className="text-sm font-bold text-[#2D2A26]">Anti-Rust Coating</h4>
            <p className="text-xs text-[#78716C] leading-relaxed">
              Treated with dual-stage electro-powder coating to withstand bathroom steam, monsoon rain, and balcony humidity.
            </p>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-[#ECE7DE] space-y-3 shadow-xs">
            <div className="w-10 h-10 rounded-xl bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center">
              <PackageCheck className="w-5 h-5" />
            </div>
            <h4 className="text-sm font-bold text-[#2D2A26]">Tool-Free DIY Assembly</h4>
            <p className="text-xs text-[#78716C] leading-relaxed">
              Engineered with simple snap-fit joints and numbered parts. Assembles in under 10 minutes without power tools.
            </p>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-[#ECE7DE] space-y-3 shadow-xs">
            <div className="w-10 h-10 rounded-xl bg-[#FEF9C3] text-[#CA8A04] flex items-center justify-center">
              <Truck className="w-5 h-5" />
            </div>
            <h4 className="text-sm font-bold text-[#2D2A26]">Free All-India Shipping</h4>
            <p className="text-xs text-[#78716C] leading-relaxed">
              Direct dispatch from central warehouses to pin codes across all Indian states with safe protective packaging.
            </p>
          </div>
        </div>
      </section>

      {/* 6. VERIFIED BUYER PROOF (Adjacency to claims) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="border-t border-[#E7E2D8] pt-12">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
            <div>
              <span className="text-xs font-extrabold uppercase tracking-widest text-[#C85A17]">
                Customer Testimonials
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#22201D] font-serif">
                Loved by 10,000+ Indian Families
              </h2>
            </div>
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#16A34A] bg-[#DCFCE7] px-3 py-1 rounded-full w-fit">
              <Check className="w-3.5 h-3.5" />
              <span>Verified Homeowner Purchases</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white rounded-2xl p-6 border border-[#ECE7DE] space-y-3 shadow-xs">
              <div className="flex items-center gap-1 text-[#F59E0B]">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-current" />
                ))}
              </div>
              <p className="text-xs sm:text-sm text-[#57534E] leading-relaxed italic">
                &ldquo;The plant stand with wheels is fantastic! Glides smoothly on balcony tiles and holds my 40kg earthen pots without shaking. Rust-proof coating is real.&rdquo;
              </p>
              <div className="pt-2 border-t border-[#F5F2EB] text-xs">
                <p className="font-bold text-[#2D2A26]">Rajesh S.</p>
                <p className="text-[#8C827A]">Bengaluru &bull; Plant Stand Pack of 2</p>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-6 border border-[#ECE7DE] space-y-3 shadow-xs">
              <div className="flex items-center gap-1 text-[#F59E0B]">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-current" />
                ))}
              </div>
              <p className="text-xs sm:text-sm text-[#57534E] leading-relaxed italic">
                &ldquo;Transformed our tiny apartment kitchen. The 3-tier rack fits beside the fridge perfectly and holds our microwave and spice boxes effortlessly.&rdquo;
              </p>
              <div className="pt-2 border-t border-[#F5F2EB] text-xs">
                <p className="font-bold text-[#2D2A26]">Priya V.</p>
                <p className="text-[#8C827A]">Mumbai &bull; Multipurpose Kitchen Rack</p>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-6 border border-[#ECE7DE] space-y-3 shadow-xs">
              <div className="flex items-center gap-1 text-[#F59E0B]">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-current" />
                ))}
              </div>
              <p className="text-xs sm:text-sm text-[#57534E] leading-relaxed italic">
                &ldquo;Super easy to put together—no carpenter needed. Very sturdy shoe rack and collapsible wardrobe. Delivered within 4 days to Delhi.&rdquo;
              </p>
              <div className="pt-2 border-t border-[#F5F2EB] text-xs">
                <p className="font-bold text-[#2D2A26]">Ankit M.</p>
                <p className="text-[#8C827A]">New Delhi &bull; Collapsible Wardrobe</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Trust Strip */}
      <TrustStrip />

    </div>
  );
};
