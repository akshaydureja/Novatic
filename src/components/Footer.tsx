import React from 'react';
import { Link } from 'react-router-dom';
import {
  Layers,
  ShieldCheck,
  Truck,
  ExternalLink,
  Heart,
  RotateCcw,
  BookOpen,
  Mail,
  Clock,
  ArrowRight,
  Phone,
  MapPin,
} from 'lucide-react';
import { ProductCategory } from '../types';
import { decodeHtml } from '../utils/formatters';

interface FooterProps {
  categories?: ProductCategory[];
}

export const Footer: React.FC<FooterProps> = ({ categories = [] }) => {
  return (
    <footer className="bg-[#1C1A17] text-[#D6D0C7] pt-14 pb-8 border-t border-[#38332E]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* 4-Column Flagship E-Commerce Footer */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-[#38332E]">
          
          {/* Col 1: Brand & Identity */}
          <div className="space-y-4">
            <Link
              to="/"
              className="inline-block bg-white p-2.5 rounded-2xl shadow-sm hover:opacity-95 transition-opacity"
              aria-label="Novatic Furniture - Organised Home is Sweet Home"
            >
              <img
                src="/assets/aistudio/novatic-logo-trimmed.png"
                alt="Novatic Furniture"
                className="h-10 w-auto object-contain"
              />
            </Link>
            <p className="text-xs sm:text-sm text-[#A8A29E] leading-relaxed max-w-sm">
              Novatic Furniture is your trusted store for high-utility, affordable home storage furniture, heavy-duty organizer racks, modular wardrobes, and space-saving solutions.
            </p>
            <div className="space-y-2 text-xs text-[#E5DFD3] pt-1">
              <div className="flex items-center gap-2">
                <Truck className="w-4 h-4 text-[#DE6B35] shrink-0" />
                <span>Free Pan-India Doorstep Delivery</span>
              </div>
              <div className="flex items-center gap-2">
                <RotateCcw className="w-4 h-4 text-[#DE6B35] shrink-0" />
                <span>7-Day Easy Replacement Guarantee</span>
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#DE6B35] shrink-0" />
                <span>100% Rust-Proof Electro-Coating</span>
              </div>
            </div>
          </div>

          {/* Col 2: Shop Categories */}
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-4">
              Categories
            </h4>
            <ul className="space-y-2.5 text-xs sm:text-sm">
              {categories.slice(0, 6).map((cat) => (
                <li key={cat.id}>
                  <Link
                    to={`/category/${cat.slug}`}
                    className="text-[#A8A29E] hover:text-[#E68A5C] transition-colors"
                  >
                    {decodeHtml(cat.name)}
                  </Link>
                </li>
              ))}
              <li>
                <Link to="/shop" className="text-[#DE6B35] font-bold hover:underline inline-flex items-center gap-1">
                  <span>Browse All Products</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Customer Policies & Legal */}
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-4">
              Policies &amp; Terms
            </h4>
            <ul className="space-y-2.5 text-xs sm:text-sm">
              <li>
                <a
                  href="https://novaticfurniture.com/terms-conditions/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#A8A29E] hover:text-white transition-colors inline-flex items-center gap-1.5 group"
                >
                  <span className="group-hover:text-[#DE6B35]">Terms &amp; Conditions</span>
                  <ExternalLink className="w-3.5 h-3.5 text-[#8C827A] group-hover:text-[#DE6B35]" />
                </a>
              </li>
              <li>
                <a
                  href="https://novaticfurniture.com/refund-policy/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#A8A29E] hover:text-white transition-colors inline-flex items-center gap-1.5 group"
                >
                  <span className="group-hover:text-[#DE6B35]">Refund Policy</span>
                  <ExternalLink className="w-3.5 h-3.5 text-[#8C827A] group-hover:text-[#DE6B35]" />
                </a>
              </li>
              <li>
                <a
                  href="https://novaticfurniture.com/privacy-policy/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#A8A29E] hover:text-white transition-colors inline-flex items-center gap-1.5 group"
                >
                  <span className="group-hover:text-[#DE6B35]">Privacy Policy</span>
                  <ExternalLink className="w-3.5 h-3.5 text-[#8C827A] group-hover:text-[#DE6B35]" />
                </a>
              </li>
              <li>
                <Link
                  to="/shipping-policy"
                  className="text-[#A8A29E] hover:text-white transition-colors"
                >
                  Shipping &amp; Delivery Policy
                </Link>
              </li>
              <li>
                <Link
                  to="/faqs"
                  className="text-[#A8A29E] hover:text-white transition-colors"
                >
                  FAQs &amp; Assembly Guides
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 4: Support & Contact */}
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-4">
              Help &amp; Contact
            </h4>
            <div className="space-y-3.5 text-xs text-[#A8A29E]">
              {/* Phone */}
              <div className="flex items-start gap-2.5">
                <Phone className="w-4 h-4 text-[#DE6B35] shrink-0 mt-0.5" />
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-[#78716C] font-bold">Call Support</p>
                  <a
                    href="tel:+919873131758"
                    className="font-bold text-white hover:text-[#DE6B35] text-xs sm:text-sm transition-colors"
                  >
                    +91 9873131758
                  </a>
                </div>
              </div>

              {/* Email */}
              <div className="flex items-start gap-2.5">
                <Mail className="w-4 h-4 text-[#DE6B35] shrink-0 mt-0.5" />
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-[#78716C] font-bold">Email Us</p>
                  <a
                    href="mailto:info@novaticfurniture.com"
                    className="font-semibold text-white hover:text-[#DE6B35] transition-colors block"
                  >
                    info@novaticfurniture.com
                  </a>
                  <a
                    href="mailto:support@novaticfurniture.com"
                    className="text-[#8C827A] hover:text-white text-[11px] transition-colors"
                  >
                    support@novaticfurniture.com
                  </a>
                </div>
              </div>

              {/* Physical Address */}
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#DE6B35] shrink-0 mt-0.5" />
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-[#78716C] font-bold">Showroom &amp; Office</p>
                  <p className="text-[#D6D0C7] text-xs leading-relaxed">
                    C-155, Backside Basement, Phase 2, Mayapuri Industrial Area, New Delhi - 110064
                  </p>
                </div>
              </div>

              {/* Support Hours */}
              <div className="flex items-start gap-2.5">
                <Clock className="w-4 h-4 text-[#DE6B35] shrink-0 mt-0.5" />
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-[#78716C] font-bold">Operating Hours</p>
                  <p className="text-[#D6D0C7] font-semibold text-xs">Mon – Sat: 9:30 AM – 6:30 PM IST</p>
                </div>
              </div>

              {/* Links to Contact & Blog */}
              <div className="pt-2 border-t border-[#38332E]/70 flex flex-col space-y-2">
                <a
                  href="https://novaticfurniture.com/contact-novatic-furniture/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-white hover:text-[#DE6B35] font-bold text-xs inline-flex items-center gap-1.5 transition-colors group"
                >
                  <span>Official Contact Desk</span>
                  <ExternalLink className="w-3.5 h-3.5 text-[#DE6B35]" />
                </a>
                <a
                  href="https://novaticfurniture.com/blog/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs text-[#A8A29E] hover:text-white transition-colors"
                >
                  <BookOpen className="w-3.5 h-3.5 text-[#DE6B35]" />
                  <span>Storage Blog &amp; Room Tips</span>
                </a>
              </div>
            </div>
          </div>

        </div>

        {/* Bottom Bar: Copyright & Standards */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-[#78716C] gap-3">
          <p>
            &copy; {new Date().getFullYear()} Novatic Furniture. All rights reserved. Organised Home is Sweet Home.
          </p>
          <div className="flex items-center gap-3 text-[11px] text-[#8C827A]">
            <span>Free Delivery across 19,000+ Indian Pincodes</span>
            <span>&bull;</span>
            <span className="flex items-center gap-1">
              Crafted with <Heart className="w-3 h-3 text-[#DE6B35] fill-current" /> for Modern Homes
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
};
