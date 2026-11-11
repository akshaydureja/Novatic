import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles,
  Flame,
  Clock,
  ShieldCheck,
  Truck,
  RotateCcw,
  ChevronRight,
  TrendingUp,
  Tag,
  Star,
} from 'lucide-react';
import { decodeHtml } from '../utils/formatters';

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

export const HomeTopSpotlight: React.FC = () => {
  // Live dynamic countdown timer for urgency (resets to 4 hours)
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

  // Curated Shoppable Stories with real store products & high-converting tags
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

  const padZero = (n: number) => n.toString().padStart(2, '0');

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-2">
      {/* 1. ATTENTION-GRABBING BRAND SPOTLIGHT BANNER */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#23201D] via-[#2F2A25] to-[#1C1A17] text-white shadow-xl border border-[#443E37] p-4 sm:p-6 mb-6">
        {/* Subtle decorative glow circles */}
        <div className="absolute -top-16 -right-16 w-64 h-64 bg-[#DE6B35]/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-16 -left-16 w-64 h-64 bg-[#C85A17]/15 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          {/* Left Column: Brand Emblem + Catchy Headline + Live Countdown */}
          <div className="space-y-3 max-w-2xl">
            {/* Live Status Pill Row */}
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-wider bg-[#DE6B35] text-white shadow-xs animate-pulse">
                <Flame className="w-3.5 h-3.5 fill-current" />
                Special Online Offer
              </span>

              {/* Countdown Urgency Pill */}
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold bg-white/10 backdrop-blur-sm border border-white/15 text-[#F5F2EB]">
                <Clock className="w-3.5 h-3.5 text-[#E68A5C]" />
                <span>Ends in:</span>
                <span className="font-mono font-bold text-white tracking-widest">
                  {padZero(timeLeft.hours)}h : {padZero(timeLeft.minutes)}m : {padZero(timeLeft.seconds)}s
                </span>
              </div>

              {/* Social Proof */}
              <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-medium text-[#D6D0C7]">
                <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                <span>4.8/5 Star Rated Space Savers</span>
              </span>
            </div>

            {/* Main Punchy Hook */}
            <div>
              <h1 className="text-xl sm:text-2xl lg:text-3xl font-extrabold tracking-tight text-white font-serif leading-snug">
                Organised Home is Sweet Home.
              </h1>
              <p className="text-xs sm:text-sm text-[#D6D0C7] mt-1 leading-relaxed">
                Direct factory-crafted heavy duty multipurpose racks, kitchen trolleys &amp; foldable storage designed for modern Indian apartments.
              </p>
            </div>
          </div>

          {/* Right Column: Quick Trust Badges & Direct Shop CTAs */}
          <div className="flex flex-col sm:flex-row lg:flex-col items-start lg:items-end gap-3 shrink-0 pt-2 lg:pt-0 border-t lg:border-t-0 border-white/10">
            {/* Three Micro-Guarantees */}
            <div className="grid grid-cols-3 gap-2 w-full sm:w-auto">
              <div className="px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-center">
                <Truck className="w-4 h-4 mx-auto text-[#E68A5C] mb-1" />
                <p className="text-[10px] font-bold text-white uppercase">Free Shipping</p>
                <p className="text-[9px] text-[#A8A29E]">Pan-India</p>
              </div>

              <div className="px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-center">
                <ShieldCheck className="w-4 h-4 mx-auto text-[#E68A5C] mb-1" />
                <p className="text-[10px] font-bold text-white uppercase">Rust-Proof</p>
                <p className="text-[9px] text-[#A8A29E]">Carbon Steel</p>
              </div>

              <div className="px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-center">
                <RotateCcw className="w-4 h-4 mx-auto text-[#E68A5C] mb-1" />
                <p className="text-[10px] font-bold text-white uppercase">7-Day Return</p>
                <p className="text-[9px] text-[#A8A29E]">Hassle-Free</p>
              </div>
            </div>

            {/* Direct Action Button */}
            <Link
              to="/shop?orderby=price&order=asc"
              className="inline-flex items-center justify-center gap-2 w-full sm:w-auto px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#DE6B35] to-[#C85A17] hover:from-[#C85A17] hover:to-[#B34B0F] text-white text-xs font-bold shadow-md transition-all active:scale-95 text-center"
            >
              <span>Explore Deals Under ₹999</span>
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>

      {/* 2. INSTAGRAM-STYLE INTERACTIVE SHOPPABLE STORY PODS (Horizontal Scrollable Strip) */}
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
