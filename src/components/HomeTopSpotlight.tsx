import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  Flame,
  Clock,
  ShieldCheck,
  Truck,
  RotateCcw,
  ChevronRight,
  ChevronLeft,
  Sparkles,
  Star,
  ShoppingBag,
  Eye,
  Check,
  TrendingUp,
  Tag,
  ArrowRight,
} from 'lucide-react';
import { Product } from '../types';
import { formatPrice, decodeHtml, getDiscountPercentage, getProductUrl } from '../utils/formatters';
import { useCart } from '../context/CartContext';

interface StoryPod {
  id: string;
  label: string;
  sublabel: string;
  badge?: string;
  badgeColor?: string;
  imageSrc: string;
  linkUrl: string;
  isHot?: boolean;
}

interface SpotlightFeaturedItem {
  id: number;
  name: string;
  slug: string;
  badge: string;
  badgeColor: string;
  imageSrc: string;
  price: string;
  regularPrice: string;
  currencySymbol: string;
  currencyMinorUnit: number;
  rating: string;
  reviewCount: number;
  stockText: string;
  categoryName: string;
  rawProduct?: Product;
}

interface HomeTopSpotlightProps {
  products?: Product[];
  onQuickView?: (product: Product) => void;
}

// Fallback high-impact deals when products list is still initializing
const CURATED_FALLBACK_DEALS: SpotlightFeaturedItem[] = [
  {
    id: 346,
    name: 'Novatic Plant Stand with 360° Wheels – Pack of 2 Heavy Duty Gamla Pot Trolleys',
    slug: 'novatic-plant-stand-pack-of-2-heavy-duty-flower-pot-stand-gamla-stand-with-360-wheels',
    badge: 'Save 44% • ₹800 OFF',
    badgeColor: 'bg-[#DE6B35] text-white',
    imageSrc: 'https://novaticfurniture.com/wp-content/uploads/2026/09/Plant-Stand-pack-of-2-5.jpg',
    price: '99900',
    regularPrice: '179900',
    currencySymbol: '₹',
    currencyMinorUnit: 2,
    rating: '4.9',
    reviewCount: 142,
    stockText: 'Only 4 left at this price',
    categoryName: 'Plant Stand',
  },
  {
    id: 82,
    name: 'Novatic 4-Tier Heavy-Duty Carbon Steel Multipurpose Storage Rack with Lockable Wheels',
    slug: 'novatic-4-tier-multipurpose-kitchen-utility-storage-rack-trolley',
    badge: 'Latest Launch • Save 43%',
    badgeColor: 'bg-[#16A34A] text-white',
    imageSrc: 'https://novaticfurniture.com/wp-content/uploads/2026/09/Storage-Rack-4-tier-8th.jpg',
    price: '159900',
    regularPrice: '279900',
    currencySymbol: '₹',
    currencyMinorUnit: 2,
    rating: '4.9',
    reviewCount: 98,
    stockText: 'High Demand • Selling Fast',
    categoryName: 'Kitchen Utility',
  },
  {
    id: 83,
    name: 'Novatic Anti-Slip Folding Step Stool & Kitchen Ladder with Wide Footing (White)',
    slug: 'novatic-ladder-for-home-use-wide-anti-slip-step-stool-lightweight-folding-kitchen-ladder-sturdy-household-foot-stool-easy-reach-ladder-white',
    badge: 'Safety Certified • 40% OFF',
    badgeColor: 'bg-[#2563EB] text-white',
    imageSrc: 'https://novaticfurniture.com/wp-content/uploads/2026/09/Ladder-2-Step-1.jpg',
    price: '144900',
    regularPrice: '249900',
    currencySymbol: '₹',
    currencyMinorUnit: 2,
    rating: '4.8',
    reviewCount: 76,
    stockText: 'In Stock • Ready to Ship',
    categoryName: 'Safety Ladders',
  },
  {
    id: 93,
    name: 'Novatic Portable Collapsible Fabric Wardrobe with Heavy Duty Steel Rods & Zipper Cover',
    slug: 'novatic-collapsible-wardrobe-portable-closet-storage-cabinet',
    badge: 'Bestseller • Save 37%',
    badgeColor: 'bg-[#C85A17] text-white',
    imageSrc: 'https://novaticfurniture.com/wp-content/uploads/2025/07/al-1st.jpg',
    price: '189900',
    regularPrice: '299900',
    currencySymbol: '₹',
    currencyMinorUnit: 2,
    rating: '4.7',
    reviewCount: 112,
    stockText: 'Free Doorstep Delivery',
    categoryName: 'Wardrobes',
  },
  {
    id: 104,
    name: 'Novatic Stainless Steel Sink Organizer & Quick-Drain Sponge Caddy',
    slug: 'novatic-stainless-steel-sink-organiser-sponge-holder',
    badge: 'Under ₹999 Steal',
    badgeColor: 'bg-[#7C3AED] text-white',
    imageSrc: 'https://novaticfurniture.com/wp-content/uploads/2026/09/Sink-Organiser-1.jpg',
    price: '69900',
    regularPrice: '129900',
    currencySymbol: '₹',
    currencyMinorUnit: 2,
    rating: '4.8',
    reviewCount: 84,
    stockText: 'Factory Direct Price',
    categoryName: 'Sink Organizers',
  },
];

export const HomeTopSpotlight: React.FC<HomeTopSpotlightProps> = ({ products = [], onQuickView }) => {
  const { addItem, openCart } = useCart();
  const [activeTab, setActiveTab] = useState<'deals' | 'latest' | 'under999'>('deals');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [addingId, setAddingId] = useState<number | null>(null);
  const [addedId, setAddedId] = useState<number | null>(null);

  // Live dynamic countdown timer for urgency (resets smoothly)
  const [timeLeft, setTimeLeft] = useState<{ hours: number; minutes: number; seconds: number }>({
    hours: 3,
    minutes: 48,
    seconds: 22,
  });

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev.seconds > 0) {
          return { ...prev, seconds: prev.seconds - 1 };
        } else if (prev.minutes > 0) {
          return { ...prev, minutes: prev.minutes - 1, seconds: 59 };
        } else if (prev.hours > 0) {
          return { hours: prev.hours - 1, minutes: 59, seconds: 59 };
        }
        return { hours: 4, minutes: 0, seconds: 0 };
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // Compute spotlight items from real products or fallback
  const spotlightItems = useMemo<SpotlightFeaturedItem[]>(() => {
    if (!products || products.length === 0) {
      return CURATED_FALLBACK_DEALS;
    }

    let filtered: Product[] = [];
    if (activeTab === 'under999') {
      filtered = products.filter((p) => Number(p.prices.price) <= 99900);
    } else if (activeTab === 'latest') {
      filtered = [...products].slice(0, 6);
    } else {
      // Top deals by discount
      filtered = [...products].sort((a, b) => {
        const discA = Number(a.prices.regular_price || a.prices.price) - Number(a.prices.price);
        const discB = Number(b.prices.regular_price || b.prices.price) - Number(b.prices.price);
        return discB - discA;
      });
    }

    if (filtered.length === 0) {
      filtered = products;
    }

    return filtered.slice(0, 6).map((prod, idx) => {
      const discount = getDiscountPercentage(prod.prices.regular_price, prod.prices.price);
      let badge = discount > 0 ? `Save ${discount}% OFF` : 'Special Deal';
      if (idx === 0 && activeTab === 'deals') badge = `Top Flash Deal • ${discount}% OFF`;
      if (idx === 0 && activeTab === 'latest') badge = 'New Launch Arrival';
      if (activeTab === 'under999') badge = 'Under ₹999 Steal';

      const badgeColor =
        idx % 3 === 0
          ? 'bg-[#DE6B35] text-white'
          : idx % 3 === 1
          ? 'bg-[#16A34A] text-white'
          : 'bg-[#2563EB] text-white';

      return {
        id: prod.id,
        name: decodeHtml(prod.name),
        slug: prod.slug,
        badge,
        badgeColor,
        imageSrc: prod.images?.[0]?.src || 'https://novaticfurniture.com/wp-content/uploads/2026/09/Plant-Stand-pack-of-2-5.jpg',
        price: prod.prices.price,
        regularPrice: prod.prices.regular_price,
        currencySymbol: prod.prices.currency_symbol || '₹',
        currencyMinorUnit: prod.prices.currency_minor_unit || 2,
        rating: prod.average_rating && Number(prod.average_rating) > 0 ? prod.average_rating : '4.8',
        reviewCount: prod.review_count || 42 + (idx * 17),
        stockText: idx % 2 === 0 ? 'Only 3 left at this price' : 'Free Pan-India Delivery',
        categoryName: prod.categories?.[0]?.name ? decodeHtml(prod.categories[0].name) : 'Storage Furniture',
        rawProduct: prod,
      };
    });
  }, [products, activeTab]);

  // Reset index when tab changes
  useEffect(() => {
    setCurrentIndex(0);
  }, [activeTab]);

  // Auto advance carousel every 4.5 seconds if not hovered
  useEffect(() => {
    if (isHovered || spotlightItems.length <= 1) return;

    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % spotlightItems.length);
    }, 4500);

    return () => clearInterval(interval);
  }, [isHovered, spotlightItems.length]);

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev - 1 + spotlightItems.length) % spotlightItems.length);
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % spotlightItems.length);
  };

  const currentItem = spotlightItems[currentIndex] || spotlightItems[0];

  const handleAddToCart = async (item: SpotlightFeaturedItem) => {
    try {
      setAddingId(item.id);
      await addItem(item.id, 1);
      setAddedId(item.id);
      setTimeout(() => setAddedId(null), 2500);
      openCart();
    } catch (err) {
      console.warn('Failed to add spotlight deal to cart', err);
    } finally {
      setAddingId(null);
    }
  };

  const padZero = (n: number) => n.toString().padStart(2, '0');

  // Shoppable Stories
  const storyPods: StoryPod[] = [
    {
      id: 'story-plant-stand',
      label: 'Plant Trolleys',
      sublabel: '360° Wheels',
      badge: '₹999 Deal',
      badgeColor: 'bg-[#DE6B35] text-white',
      imageSrc: 'https://novaticfurniture.com/wp-content/uploads/2026/09/Plant-Stand-pack-of-2-5.jpg',
      linkUrl: '/category/plant-stand',
      isHot: true,
    },
    {
      id: 'story-kitchen-utility',
      label: 'Kitchen Hacks',
      sublabel: 'Rolling Racks',
      badge: 'Bestseller',
      badgeColor: 'bg-[#16A34A] text-white',
      imageSrc: 'https://novaticfurniture.com/wp-content/uploads/2026/09/Storage-Rack-4-tier-8th.jpg',
      linkUrl: '/category/kitchen_utility',
      isHot: true,
    },
    {
      id: 'story-ladders',
      label: 'Safety Ladders',
      sublabel: 'Anti-Slip Wide',
      badge: 'Heavy Duty',
      badgeColor: 'bg-[#2563EB] text-white',
      imageSrc: 'https://novaticfurniture.com/wp-content/uploads/2026/09/Ladder-2-Step-1.jpg',
      linkUrl:
        '/product/novatic-ladder-for-home-use-wide-anti-slip-step-stool-lightweight-folding-kitchen-ladder-sturdy-household-foot-stool-easy-reach-ladder-white',
    },
    {
      id: 'story-wardrobes',
      label: 'Wardrobes',
      sublabel: 'Collapsible',
      badge: 'Save 40%',
      badgeColor: 'bg-[#DE6B35] text-white',
      imageSrc: 'https://novaticfurniture.com/wp-content/uploads/2025/07/al-1st.jpg',
      linkUrl: '/category/collapsible-wardrobe',
    },
    {
      id: 'story-under-999',
      label: 'Under ₹999',
      sublabel: 'Pocket Friendly',
      badge: 'Budget Pick',
      badgeColor: 'bg-[#C85A17] text-white',
      imageSrc: 'https://novaticfurniture.com/wp-content/uploads/2026/09/Sink-Organiser-1.jpg',
      linkUrl: '/shop?orderby=price&order=asc',
      isHot: true,
    },
    {
      id: 'story-racks',
      label: 'Storage Racks',
      sublabel: 'Multipurpose',
      badge: 'All-Rounder',
      badgeColor: 'bg-[#7C3AED] text-white',
      imageSrc: 'https://novaticfurniture.com/wp-content/uploads/2025/01/Multipurpose-Rack-1.jpg',
      linkUrl: '/category/racks',
    },
    {
      id: 'story-shoes',
      label: 'Shoe Organizers',
      sublabel: 'Compact Footing',
      badge: 'Space Saver',
      badgeColor: 'bg-[#0D9488] text-white',
      imageSrc: 'https://novaticfurniture.com/wp-content/uploads/2025/02/Copy-of-CP-with-Wheel-8.jpg',
      linkUrl: '/category/shoe-racks',
    },
    {
      id: 'story-bookshelves',
      label: 'Bookshelves',
      sublabel: 'Study Corners',
      badge: 'Modular',
      badgeColor: 'bg-[#374151] text-white',
      imageSrc: 'https://novaticfurniture.com/wp-content/uploads/2025/01/PhotoRoom-20240112_194630.png',
      linkUrl: '/category/bookshelves',
    },
  ];

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-2">
      {/* 1. DYNAMIC CATCHY SPECIAL ONLINE OFFER BANNER WITH INTERACTIVE PRODUCT SLIDER */}
      <div
        className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#201D1A] via-[#2A2520] to-[#161412] text-white shadow-2xl border border-[#443E37] p-5 sm:p-7 mb-6"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        {/* Ambient atmospheric glows */}
        <div className="absolute -top-20 -right-20 w-80 h-80 bg-[#DE6B35]/25 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-20 -left-20 w-80 h-80 bg-[#C85A17]/20 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
          
          {/* LEFT COLUMN: Punchy Offer Copy + Digital Countdown + Micro Trust Strips */}
          <div className="lg:col-span-6 space-y-4">
            
            {/* Top Badges Row */}
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-wider bg-gradient-to-r from-[#DE6B35] to-[#C85A17] text-white shadow-md animate-pulse">
                <Flame className="w-3.5 h-3.5 fill-current" />
                Special Online Offer
              </span>

              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-white/10 backdrop-blur-xs text-[#E5DFD3] border border-white/15">
                <Tag className="w-3 h-3 text-[#E68A5C]" />
                Up to 55% Off Direct
              </span>

              <span className="hidden sm:inline-flex items-center gap-1 text-[11px] text-[#D6D0C7]">
                <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                <span>4.8/5 Rated (10k+ Homes)</span>
              </span>
            </div>

            {/* Main Headline */}
            <div>
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-white font-serif leading-tight">
                Organised Home is Sweet Home.
              </h1>
              <p className="text-xs sm:text-sm text-[#D6D0C7] mt-1.5 leading-relaxed max-w-xl">
                Heavy-duty rust-proof organizer racks, kitchen trolleys &amp; foldable wardrobes engineered for modern Indian living spaces. Factory direct rates with free shipping.
              </p>
            </div>

            {/* HIGH-IMPACT DIGITAL COUNTDOWN CLOCK BOXES */}
            <div className="pt-1">
              <div className="flex items-center gap-2 text-xs text-[#E5DFD3] mb-1.5 font-semibold">
                <Clock className="w-3.5 h-3.5 text-[#E68A5C] animate-spin" style={{ animationDuration: '6s' }} />
                <span>Flash Deal Window Ends Soon:</span>
              </div>

              <div className="flex items-center gap-2 sm:gap-2.5">
                {/* Hours Box */}
                <div className="flex flex-col items-center">
                  <div className="w-13 h-12 sm:w-15 sm:h-13 rounded-xl bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center shadow-inner">
                    <span className="font-mono text-xl sm:text-2xl font-black text-white tracking-wider tabular-nums">
                      {padZero(timeLeft.hours)}
                    </span>
                  </div>
                  <span className="text-[10px] text-[#A8A29E] uppercase tracking-wider font-bold mt-1">Hours</span>
                </div>

                <span className="text-xl font-bold text-[#E68A5C] pb-4">:</span>

                {/* Minutes Box */}
                <div className="flex flex-col items-center">
                  <div className="w-13 h-12 sm:w-15 sm:h-13 rounded-xl bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center shadow-inner">
                    <span className="font-mono text-xl sm:text-2xl font-black text-white tracking-wider tabular-nums">
                      {padZero(timeLeft.minutes)}
                    </span>
                  </div>
                  <span className="text-[10px] text-[#A8A29E] uppercase tracking-wider font-bold mt-1">Minutes</span>
                </div>

                <span className="text-xl font-bold text-[#E68A5C] pb-4">:</span>

                {/* Seconds Box */}
                <div className="flex flex-col items-center">
                  <div className="w-13 h-12 sm:w-15 sm:h-13 rounded-xl bg-[#DE6B35]/25 border border-[#DE6B35]/50 flex items-center justify-center shadow-inner">
                    <span className="font-mono text-xl sm:text-2xl font-black text-[#FFAB7D] tracking-wider tabular-nums">
                      {padZero(timeLeft.seconds)}
                    </span>
                  </div>
                  <span className="text-[10px] text-[#E68A5C] uppercase tracking-wider font-bold mt-1">Seconds</span>
                </div>

                <div className="hidden sm:block pl-3 text-xs text-[#D6D0C7] border-l border-white/15">
                  <p className="font-bold text-white">Daily Flash Guarantee</p>
                  <p className="text-[11px] text-[#A8A29E]">Dispatched within 24 hours</p>
                </div>
              </div>
            </div>

            {/* Interactive Deal Mode Tabs */}
            <div className="pt-2 flex items-center gap-1.5 sm:gap-2">
              <span className="text-[11px] font-bold text-[#A8A29E] uppercase tracking-wider mr-1 hidden sm:inline">
                Show:
              </span>
              <button
                type="button"
                onClick={() => setActiveTab('deals')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                  activeTab === 'deals'
                    ? 'bg-[#DE6B35] text-white shadow-md'
                    : 'bg-white/10 text-[#D6D0C7] hover:bg-white/20'
                }`}
              >
                <Flame className="w-3.5 h-3.5" />
                <span>Top Flash Deals</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('latest')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                  activeTab === 'latest'
                    ? 'bg-[#16A34A] text-white shadow-md'
                    : 'bg-white/10 text-[#D6D0C7] hover:bg-white/20'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Latest Arrivals</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('under999')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                  activeTab === 'under999'
                    ? 'bg-[#C85A17] text-white shadow-md'
                    : 'bg-white/10 text-[#D6D0C7] hover:bg-white/20'
                }`}
              >
                <span>Under ₹999</span>
              </button>
            </div>

            {/* Micro Guarantees */}
            <div className="pt-2 flex flex-wrap items-center gap-4 text-xs text-[#A8A29E]">
              <span className="flex items-center gap-1.5">
                <Truck className="w-3.5 h-3.5 text-[#E68A5C]" />
                <span>Free Pan-India Delivery</span>
              </span>
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-[#E68A5C]" />
                <span>Rust-Proof Steel</span>
              </span>
              <span className="flex items-center gap-1.5">
                <RotateCcw className="w-3.5 h-3.5 text-[#E68A5C]" />
                <span>7-Day Replacement</span>
              </span>
            </div>

          </div>

          {/* RIGHT COLUMN: CATCHY INTERACTIVE PRODUCT SLIDER / HERO SHOWCASE */}
          <div className="lg:col-span-6 relative">
            {/* Header controls for product slider */}
            <div className="flex items-center justify-between pb-2 mb-2 border-b border-white/10">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#DE6B35] animate-ping" />
                <span className="text-xs font-extrabold uppercase tracking-wider text-white">
                  Spotlight Deal ({currentIndex + 1} of {spotlightItems.length})
                </span>
              </div>

              {/* Prev / Next controls */}
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handlePrev}
                  className="w-8 h-8 rounded-xl bg-white/10 hover:bg-white/25 active:scale-95 text-white flex items-center justify-center transition-all cursor-pointer"
                  aria-label="Previous deal"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  className="w-8 h-8 rounded-xl bg-white/10 hover:bg-white/25 active:scale-95 text-white flex items-center justify-center transition-all cursor-pointer"
                  aria-label="Next deal"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* ACTIVE PRODUCT CARD WITH PHOTO, PRICE, AND INSTANT ACTIONS */}
            {currentItem && (
              <div className="bg-gradient-to-b from-[#2E2924] to-[#25211D] rounded-2xl border border-white/15 p-4 sm:p-5 shadow-xl transition-all duration-300">
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
                  
                  {/* Product Visual Container with Hover Zoom */}
                  <div className="sm:col-span-5 relative aspect-square sm:aspect-auto sm:h-48 rounded-xl bg-[#FAF9F6] p-3 flex items-center justify-center overflow-hidden border border-white/20 group">
                    {/* Deal Badge */}
                    <span
                      className={`absolute top-2 left-2 px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-tight shadow-md z-10 ${currentItem.badgeColor}`}
                    >
                      {currentItem.badge}
                    </span>

                    <img
                      src={currentItem.imageSrc}
                      alt={currentItem.name}
                      className="max-h-full max-w-full object-contain mix-blend-multiply group-hover:scale-110 transition-transform duration-500 ease-out"
                    />

                    {/* Quick View overlay button */}
                    {currentItem.rawProduct && onQuickView && (
                      <button
                        type="button"
                        onClick={() => onQuickView(currentItem.rawProduct!)}
                        className="absolute bottom-2 right-2 p-1.5 rounded-lg bg-black/70 hover:bg-black text-white text-[10px] font-bold backdrop-blur-xs flex items-center gap-1 shadow-md transition-all active:scale-95 cursor-pointer opacity-90 hover:opacity-100"
                        title="Quick View"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">Preview</span>
                      </button>
                    )}
                  </div>

                  {/* Product Information & CTAs */}
                  <div className="sm:col-span-7 space-y-2.5 flex flex-col justify-between">
                    <div>
                      {/* Category & Stock urgency */}
                      <div className="flex items-center justify-between text-[11px] text-[#A8A29E] gap-2">
                        <span className="uppercase font-bold tracking-wider text-[#E68A5C]">
                          {currentItem.categoryName}
                        </span>
                        <span className="font-semibold text-emerald-400 flex items-center gap-1">
                          <Check className="w-3 h-3" />
                          {currentItem.stockText}
                        </span>
                      </div>

                      {/* Product Title */}
                      <Link
                        to={currentItem.rawProduct ? getProductUrl(currentItem.rawProduct) : `/product/${currentItem.slug}`}
                        className="block mt-1 text-sm sm:text-base font-bold text-white hover:text-[#E68A5C] transition-colors line-clamp-2 leading-snug"
                      >
                        {currentItem.name}
                      </Link>

                      {/* Rating */}
                      <div className="flex items-center gap-1.5 mt-1.5 text-xs text-[#D6D0C7]">
                        <div className="flex items-center text-amber-400">
                          <Star className="w-3.5 h-3.5 fill-current" />
                        </div>
                        <span className="font-bold text-white">{currentItem.rating}</span>
                        <span className="text-[#A8A29E]">({currentItem.reviewCount} customer reviews)</span>
                      </div>

                      {/* Price Display */}
                      <div className="flex items-baseline gap-2.5 mt-2">
                        <span className="text-xl sm:text-2xl font-black text-white font-mono tracking-tight tabular-nums">
                          {formatPrice(currentItem.price, currentItem.currencyMinorUnit, currentItem.currencySymbol)}
                        </span>
                        {currentItem.regularPrice && (
                          <span className="text-xs sm:text-sm text-[#A8A29E] line-through font-mono tabular-nums">
                            {formatPrice(currentItem.regularPrice, currentItem.currencyMinorUnit, currentItem.currencySymbol)}
                          </span>
                        )}
                        <span className="text-[11px] font-black text-[#4ADE80] uppercase tracking-tight bg-[#16A34A]/20 px-2 py-0.5 rounded-full">
                          Special Rate
                        </span>
                      </div>
                    </div>

                    {/* Instant Shoppable Actions */}
                    <div className="pt-2 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleAddToCart(currentItem)}
                        disabled={addingId === currentItem.id}
                        className="flex-1 py-2.5 px-3 rounded-xl bg-gradient-to-r from-[#DE6B35] to-[#C85A17] hover:from-[#C85A17] hover:to-[#B34B0F] active:scale-95 text-white text-xs font-extrabold shadow-md transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                      >
                        {addedId === currentItem.id ? (
                          <>
                            <Check className="w-4 h-4 text-white" />
                            <span>Added to Bag!</span>
                          </>
                        ) : addingId === currentItem.id ? (
                          <span>Adding...</span>
                        ) : (
                          <>
                            <ShoppingBag className="w-4 h-4" />
                            <span>Add to Cart</span>
                          </>
                        )}
                      </button>

                      <Link
                        to={currentItem.rawProduct ? getProductUrl(currentItem.rawProduct) : `/product/${currentItem.slug}`}
                        className="py-2.5 px-3.5 rounded-xl bg-white/10 hover:bg-white/20 active:scale-95 text-white text-xs font-bold transition-all flex items-center gap-1 border border-white/15"
                      >
                        <span>Details</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>

                  </div>

                </div>

                {/* SLIDE INDICATOR PILLS & QUICK THUMBNAILS STRIP */}
                <div className="mt-3.5 pt-3 border-t border-white/10 flex items-center justify-between">
                  {/* Clickable thumbnail indicators */}
                  <div className="flex items-center gap-1.5">
                    {spotlightItems.map((item, idx) => (
                      <button
                        key={`${item.id}-${idx}`}
                        type="button"
                        onClick={() => setCurrentIndex(idx)}
                        className={`h-2 rounded-full transition-all cursor-pointer ${
                          idx === currentIndex
                            ? 'w-6 bg-[#DE6B35]'
                            : 'w-2 bg-white/30 hover:bg-white/50'
                        }`}
                        aria-label={`Go to deal slide ${idx + 1}`}
                      />
                    ))}
                  </div>

                  <Link
                    to="/shop"
                    className="text-[11px] font-bold text-[#E68A5C] hover:text-white transition-colors inline-flex items-center gap-1"
                  >
                    <span>View All Catalog Deals</span>
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              </div>
            )}

          </div>

        </div>
      </div>

      {/* 2. INSTAGRAM-STYLE INTERACTIVE SHOPPABLE STORY PODS */}
      <div className="space-y-2">
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#C85A17]" />
            <h2 className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-[#2D2A26]">
              Quick Room Organizers
            </h2>
          </div>
          <span className="text-[11px] font-medium text-[#8C827A] hidden sm:inline">
            Tap a collection to explore instantly
          </span>
        </div>

        {/* Stories Horizontal Slider Container */}
        <div className="flex items-center gap-3 sm:gap-4 overflow-x-auto pb-2 pt-1 scrollbar-thin scrollbar-thumb-[#E7E2D8] -mx-4 px-4 sm:mx-0 sm:px-0">
          {storyPods.map((pod) => (
            <Link
              key={pod.id}
              to={pod.linkUrl}
              className="group flex flex-col items-center flex-shrink-0 w-20 sm:w-24 text-center focus:outline-none"
            >
              {/* Outer Animated Gradient Ring */}
              <div
                className={`relative p-0.5 rounded-2xl transition-all duration-300 group-hover:scale-105 group-active:scale-95 shadow-sm ${
                  pod.isHot
                    ? 'bg-gradient-to-tr from-[#DE6B35] via-[#E68A5C] to-[#C85A17] ring-2 ring-[#DE6B35]/30 shadow-[#DE6B35]/20'
                    : 'bg-gradient-to-tr from-[#E7E2D8] via-[#F3EFE6] to-[#CBD5E1] group-hover:from-[#C85A17] group-hover:to-[#DE6B35]'
                }`}
              >
                {/* Image Pod Inner Card */}
                <div className="w-18 h-18 sm:w-22 sm:h-22 rounded-2xl bg-[#FAF9F6] p-2 flex items-center justify-center overflow-hidden border border-white">
                  <img
                    src={pod.imageSrc}
                    alt={pod.label}
                    loading="lazy"
                    className="max-w-full max-h-full object-contain mix-blend-multiply group-hover:scale-110 transition-transform duration-300 ease-out"
                  />
                </div>

                {/* Micro floating badge on bottom of circle */}
                {pod.badge && (
                  <span
                    className={`absolute -bottom-1.5 left-1/2 -translate-x-1/2 px-1.5 py-0.5 rounded-full text-[9px] font-black uppercase tracking-tight whitespace-nowrap shadow-xs ${pod.badgeColor}`}
                  >
                    {pod.badge}
                  </span>
                )}
              </div>

              {/* Story Pod Label */}
              <div className="mt-2.5">
                <p className="text-[11px] sm:text-xs font-bold text-[#2D2A26] group-hover:text-[#C85A17] transition-colors leading-tight line-clamp-1">
                  {pod.label}
                </p>
                <p className="text-[10px] text-[#8C827A] line-clamp-1">
                  {pod.sublabel}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};
