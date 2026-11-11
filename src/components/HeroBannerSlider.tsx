import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  ShoppingBag,
  Eye,
  Star,
  Check,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import { Product } from '../types';
import { decodeHtml, formatPrice, getDiscountPercentage } from '../utils/formatters';

export interface HeroSlideData {
  id: string;
  productId?: number;
  badge: string;
  tagline: string;
  title: string;
  description: string;
  features: string[];
  priceMinor: string;
  regularPriceMinor?: string;
  imageSrc: string;
  linkUrl: string;
  categorySlug?: string;
  accentColor?: string;
}

interface HeroBannerSliderProps {
  products: Product[];
  onQuickView: (product: Product) => void;
}

export const HeroBannerSlider: React.FC<HeroBannerSliderProps> = ({
  products,
  onQuickView,
}) => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const touchEndX = useRef<number | null>(null);

  // Curated hero slides matched with real store catalog
  const slides: HeroSlideData[] = [
    {
      id: 'slide-plant-stand',
      productId: 8146,
      badge: 'FLAGSHIP DEAL • TOP RATED',
      tagline: 'Direct Factory Offer',
      title: 'Heavy Duty Metal Plant Stand with 360° Wheels',
      description:
        'Crafted from reinforced square iron pipes with dual-stage rust-proofing. Move up to 50kg planters effortlessly on indoor floors & balconies.',
      features: ['360° Lockable Castors', 'Holds Up to 50kg', 'Rust-Proof Finish'],
      priceMinor: '99900',
      regularPriceMinor: '179900',
      imageSrc:
        'https://novaticfurniture.com/wp-content/uploads/2026/09/Plant-Stand-pack-of-2-5.jpg',
      linkUrl:
        '/product/novatic-heavy-duty-metal-plant-stand-with-wheels-rust-proof-square-flower-pot-trolley-with-360-lockable-castors-for-indoor-outdoor-garden-balcony-gamla-stand-black-pack',
      categorySlug: 'plant-stand',
    },
    {
      id: 'slide-kitchen-trolley',
      productId: 8093,
      badge: 'BESTSELLER • KITCHEN UTILITY',
      tagline: 'Multi-Tier Rolling Cart',
      title: 'Movable Storage Organizer Rack with Wheels',
      description:
        'Keep vegetables, spices, bottles, and utensils organized. Smooth glide wheels allow instant mobility between kitchen and dining area.',
      features: ['Tiered Deep Baskets', 'Tool-Free Assembly', 'Compact Apartment Fit'],
      priceMinor: '104800',
      regularPriceMinor: '189900',
      imageSrc:
        'https://novaticfurniture.com/wp-content/uploads/2026/09/Storage-Rack-4-tier-8th.jpg',
      linkUrl:
        '/product/novatic-multipurpose-storage-rack-with-wheels-34-tier-rolling-cart-organizer',
      categorySlug: 'kitchen_utility',
    },
    {
      id: 'slide-household-ladder',
      productId: 8123,
      badge: 'SAFETY ESSENTIAL • HEAVY DUTY',
      tagline: 'Wide Anti-Slip Steps',
      title: 'Premium Folding Kitchen & Household Step Ladder',
      description:
        'Reach top lofts, kitchen cupboards, and ceiling fans safely. Features ultra-wide ribbed rubber steps and sturdy white carbon-steel tubing.',
      features: ['Anti-Slip Rubber Footing', 'Compact Flat-Fold', 'Tested for 150kg'],
      priceMinor: '169900',
      regularPriceMinor: '269900',
      imageSrc:
        'https://novaticfurniture.com/wp-content/uploads/2026/09/Ladder-2-Step-1.jpg',
      linkUrl:
        '/product/novatic-ladder-for-home-use-wide-anti-slip-step-stool-lightweight-folding-kitchen-ladder-sturdy-household-foot-stool-easy-reach-ladder-white',
      categorySlug: 'racks',
    },
    {
      id: 'slide-under-sink',
      productId: 8084,
      badge: 'SMART SPACE SAVER',
      tagline: 'Sliding Tray Design',
      title: '2-Tier Under Sink Organizer & Countertop Rack',
      description:
        'Double your under-sink storage space. Pull-out sliding drawers keep cleaning supplies, detergents, and toiletries neatly accessible.',
      features: ['Sliding Drawer Mechanism', 'Water-Resistant Frame', 'Zero Drilling'],
      priceMinor: '83800',
      regularPriceMinor: '149900',
      imageSrc:
        'https://novaticfurniture.com/wp-content/uploads/2026/09/Sink-Organiser-1.jpg',
      linkUrl:
        '/product/novatic-under-sink-storage-organizer-2-tier-with-sliding-drawer-pull-out-cabinet-organizer',
      categorySlug: 'kitchen_utility',
    },
  ];

  const totalSlides = slides.length;

  const nextSlide = useCallback(() => {
    setCurrentSlide((prev) => (prev + 1) % totalSlides);
  }, [totalSlides]);

  const prevSlide = useCallback(() => {
    setCurrentSlide((prev) => (prev - 1 + totalSlides) % totalSlides);
  }, [totalSlides]);

  const goToSlide = (idx: number) => {
    setCurrentSlide(idx);
  };

  // Autoplay timer
  useEffect(() => {
    if (isPaused) return;
    const interval = setInterval(() => {
      nextSlide();
    }, 5500);
    return () => clearInterval(interval);
  }, [isPaused, nextSlide]);

  // Touch swipe handling for mobile
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    touchEndX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = () => {
    if (touchStartX.current !== null && touchEndX.current !== null) {
      const diff = touchStartX.current - touchEndX.current;
      if (diff > 50) {
        nextSlide();
      } else if (diff < -50) {
        prevSlide();
      }
    }
    touchStartX.current = null;
    touchEndX.current = null;
  };

  const currentItem = slides[currentSlide];
  const matchedProduct = products.find((p) => p.id === currentItem.productId);

  const discountPercent = getDiscountPercentage(
    currentItem.regularPriceMinor,
    currentItem.priceMinor
  );

  return (
    <div
      className="relative overflow-hidden bg-gradient-to-br from-[#F5F2EB] via-[#FAF9F6] to-[#EFECE6] border-b border-[#E7E2D8]"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      aria-roledescription="carousel"
      aria-label="Featured Products Carousel"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 lg:py-16">
        <div className="relative min-h-[460px] sm:min-h-[420px] lg:min-h-[440px] flex items-center">
          
          {/* Slide Content Grid */}
          <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            
            {/* Left: Product Info, Pricing & Action Buttons */}
            <div className="lg:col-span-7 space-y-5 text-center lg:text-left z-10 order-2 lg:order-1">
              
              {/* Badge & Rating Strip */}
              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2.5">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-white border border-[#E7E2D8] text-[#2D2A26] shadow-2xs">
                  <img src="/assets/aistudio/novatic-emblem.png" alt="Novatic" className="w-3.5 h-3.5 object-contain" />
                  <span>Novatic Original</span>
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-wider bg-[#C85A17] text-white shadow-xs">
                  <Sparkles className="w-3 h-3 text-[#FDE047]" />
                  <span>{currentItem.badge}</span>
                </span>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-white border border-[#E7E2D8] text-[#16A34A]">
                  <Star className="w-3.5 h-3.5 fill-[#16A34A]" />
                  <span>4.9 / 5.0 Rating</span>
                </span>
              </div>

              {/* Title & Tagline */}
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-[#78716C] mb-1.5">
                  {currentItem.tagline}
                </p>
                <h1 className="text-2xl sm:text-4xl lg:text-5xl font-extrabold text-[#22201D] font-serif leading-[1.15] tracking-tight">
                  {currentItem.title}
                </h1>
              </div>

              {/* Description */}
              <p className="text-sm sm:text-base text-[#57534E] leading-relaxed max-w-xl mx-auto lg:mx-0">
                {currentItem.description}
              </p>

              {/* Bullet Features */}
              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 sm:gap-4 text-xs font-semibold text-[#44403C]">
                {currentItem.features.map((feat, idx) => (
                  <span key={idx} className="inline-flex items-center gap-1.5 bg-white/80 px-2.5 py-1 rounded-lg border border-[#E7E2D8]">
                    <Check className="w-3.5 h-3.5 text-[#16A34A]" />
                    <span>{feat}</span>
                  </span>
                ))}
              </div>

              {/* Pricing Callout & Action Buttons */}
              <div className="pt-2 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
                
                {/* Price Display */}
                <div className="flex items-baseline gap-2.5">
                  <span className="text-2xl sm:text-3xl font-black text-[#242424] tabular-nums">
                    {formatPrice(currentItem.priceMinor)}
                  </span>
                  {currentItem.regularPriceMinor && (
                    <span className="text-sm sm:text-base text-[#9E978E] line-through font-medium tabular-nums">
                      {formatPrice(currentItem.regularPriceMinor)}
                    </span>
                  )}
                  {discountPercent > 0 && (
                    <span className="px-2 py-0.5 rounded-md text-xs font-extrabold bg-[#FAF0E6] text-[#C85A17]">
                      Save {discountPercent}%
                    </span>
                  )}
                </div>

                {/* CTAs */}
                <div className="flex items-center gap-2.5 w-full sm:w-auto">
                  <Link
                    to={currentItem.linkUrl}
                    className="flex-1 sm:flex-none px-6 sm:px-8 py-3.5 rounded-2xl bg-[#C85A17] hover:bg-[#B34B0F] active:scale-95 text-white font-bold text-sm sm:text-base flex items-center justify-center gap-2 shadow-lg shadow-[#C85A17]/25 transition-all"
                  >
                    <ShoppingBag className="w-4 h-4 text-white" />
                    <span>Shop Now</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>

                  {matchedProduct && (
                    <button
                      type="button"
                      onClick={() => onQuickView(matchedProduct)}
                      className="px-4 py-3.5 rounded-2xl bg-white hover:bg-[#F5F2EB] border border-[#DDD6C8] text-[#2D2A26] font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-colors shadow-xs"
                      title="Quick preview without leaving page"
                    >
                      <Eye className="w-4 h-4 text-[#78716C]" />
                      <span className="hidden sm:inline">Quick Preview</span>
                    </button>
                  )}
                </div>

              </div>

              {/* Delivery & Reassurance Pill */}
              <div className="pt-1 flex items-center justify-center lg:justify-start gap-4 text-[11px] font-medium text-[#78716C]">
                <span className="inline-flex items-center gap-1">
                  <Truck className="w-3.5 h-3.5 text-[#C85A17]" />
                  Free Delivery Across India
                </span>
                <span aria-hidden="true">&bull;</span>
                <span className="inline-flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#16A34A]" />
                  Cash on Delivery Available
                </span>
              </div>

            </div>

            {/* Right: Large Hero Product Visual */}
            <div className="lg:col-span-5 order-1 lg:order-2 flex justify-center">
              <div className="relative w-full max-w-sm sm:max-w-md lg:max-w-lg aspect-square sm:aspect-[4/3] lg:aspect-square bg-white rounded-3xl p-6 sm:p-8 border border-[#E7E2D8] shadow-xl flex items-center justify-center group overflow-hidden">
                
                {/* Background radial glow */}
                <div className="absolute inset-0 bg-radial from-[#FAF0E6]/60 to-transparent pointer-events-none" />

                {/* Main Product Image with zoom transition */}
                <Link
                  to={currentItem.linkUrl}
                  className="w-full h-full flex items-center justify-center focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C85A17] rounded-2xl"
                  aria-label={`View ${currentItem.title}`}
                >
                  <img
                    key={currentItem.id}
                    src={currentItem.imageSrc}
                    alt={currentItem.title}
                    className="max-h-full max-w-full object-contain mix-blend-multiply group-hover:scale-105 transition-transform duration-500 ease-out animate-in fade-in duration-300"
                  />
                </Link>

                {/* Floating Discount Tag */}
                {discountPercent > 0 && (
                  <div className="absolute top-4 left-4 px-3 py-1.5 rounded-xl bg-[#DE6B35] text-white text-xs font-black shadow-md uppercase tracking-wider">
                    {discountPercent}% OFF
                  </div>
                )}

                {/* Quick View Button on Image */}
                {matchedProduct && (
                  <button
                    type="button"
                    onClick={() => onQuickView(matchedProduct)}
                    className="absolute bottom-4 right-4 p-3 rounded-2xl bg-white/95 text-[#2D2A26] hover:bg-white hover:text-[#C85A17] shadow-lg border border-[#E7E2D8] transition-all opacity-90 hover:opacity-100 flex items-center gap-1.5 text-xs font-bold"
                    aria-label={`Quick view ${currentItem.title}`}
                  >
                    <Eye className="w-4 h-4 text-[#C85A17]" />
                    <span className="hidden sm:inline">Quick View</span>
                  </button>
                )}

              </div>
            </div>

          </div>

          {/* Left Arrow Button */}
          <button
            type="button"
            onClick={prevSlide}
            className="absolute left-0 sm:-left-3 lg:-left-5 top-1/2 -translate-y-1/2 p-2 sm:p-2.5 rounded-full bg-white/90 hover:bg-white text-[#2D2A26] hover:text-[#C85A17] border border-[#DDD6C8] shadow-md transition-all active:scale-90 z-20"
            aria-label="Previous slide"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          {/* Right Arrow Button */}
          <button
            type="button"
            onClick={nextSlide}
            className="absolute right-0 sm:-right-3 lg:-right-5 top-1/2 -translate-y-1/2 p-2 sm:p-2.5 rounded-full bg-white/90 hover:bg-white text-[#2D2A26] hover:text-[#C85A17] border border-[#DDD6C8] shadow-md transition-all active:scale-90 z-20"
            aria-label="Next slide"
          >
            <ChevronRight className="w-5 h-5" />
          </button>

        </div>

        {/* Bottom Dotted Slider Pagination Bar */}
        <div className="mt-6 sm:mt-8 flex items-center justify-between border-t border-[#E7E2D8]/80 pt-4">
          
          {/* Slide Indicator Text */}
          <div className="text-xs font-bold text-[#78716C] tracking-wider uppercase">
            <span>Featured {String(currentSlide + 1).padStart(2, '0')}</span>
            <span className="mx-1 text-[#A8A29E]">/</span>
            <span>{String(totalSlides).padStart(2, '0')}</span>
          </div>

          {/* Interactive Dotted Pagination Indicators */}
          <div
            className="flex items-center gap-2"
            role="tablist"
            aria-label="Hero slider pagination"
          >
            {slides.map((slide, idx) => {
              const isActive = idx === currentSlide;
              return (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => goToSlide(idx)}
                  className={`transition-all duration-300 rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C85A17] ${
                    isActive
                      ? 'w-8 h-2.5 bg-[#C85A17] shadow-sm'
                      : 'w-2.5 h-2.5 bg-[#D6D0C5] hover:bg-[#A8A29E]'
                  }`}
                  aria-label={`Go to slide ${idx + 1}: ${slide.title}`}
                  aria-selected={isActive}
                  role="tab"
                />
              );
            })}
          </div>

          {/* Quick Category Jump Link */}
          <Link
            to="/shop"
            className="text-xs font-bold text-[#C85A17] hover:underline hidden sm:inline-flex items-center gap-1"
          >
            <span>View All Deals</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>

        </div>

      </div>
    </div>
  );
};
