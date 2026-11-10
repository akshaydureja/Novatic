import React from 'react';
import { Link } from 'react-router-dom';
import { Layers, ShieldCheck, Truck, ExternalLink, Heart } from 'lucide-react';
import { ProductCategory } from '../types';
import { decodeHtml } from '../utils/formatters';

interface FooterProps {
  categories?: ProductCategory[];
}

export const Footer: React.FC<FooterProps> = ({ categories = [] }) => {
  return (
    <footer className="bg-[#211E1B] text-[#D6D0C7] pt-14 pb-8 border-t border-[#38332E]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-[#38332E]">
          
          {/* Brand info */}
          <div className="lg:col-span-2 space-y-4">
            <Link
              to="/"
              className="inline-block bg-white p-2.5 rounded-2xl shadow-sm hover:opacity-95 transition-opacity"
              aria-label="Novatic Furniture - Organised Home is Sweet Home"
            >
              <img
                src="/assets/aistudio/novatic-logo-trimmed.png"
                alt="Novatic Furniture"
                className="h-11 w-auto object-contain"
              />
            </Link>
            <p className="text-sm text-[#A8A29E] leading-relaxed max-w-sm">
              Novatic Furniture is your trusted Indian online store for high-utility, affordable storage furniture, heavy-duty organizer racks, modular wardrobes, and home space-saving innovations.
            </p>
            <div className="flex items-center gap-4 pt-2 text-xs text-[#E5DFD3]">
              <span className="flex items-center gap-1.5">
                <Truck className="w-4 h-4 text-[#C85A17]" />
                Pan-India Shipping
              </span>
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#C85A17]" />
                Secure Checkout
              </span>
            </div>
          </div>

          {/* Popular Categories */}
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-4">
              Categories
            </h4>
            <ul className="space-y-2.5 text-sm">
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
                <Link to="/shop" className="text-[#E68A5C] font-medium hover:underline">
                  View All Categories &rarr;
                </Link>
              </li>
            </ul>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-4">
              Navigation
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/" className="text-[#A8A29E] hover:text-white transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/shop" className="text-[#A8A29E] hover:text-white transition-colors">
                  Shop Catalog
                </Link>
              </li>
              <li>
                <Link to="/cart" className="text-[#A8A29E] hover:text-white transition-colors">
                  View Cart
                </Link>
              </li>
              <li>
                <a
                  href="https://novaticfurniture.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#A8A29E] hover:text-white transition-colors inline-flex items-center gap-1"
                >
                  <span>Main Website</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </li>
            </ul>
          </div>

          {/* Store Guarantee */}
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-4">
              Store Promise
            </h4>
            <div className="bg-[#2D2A26] rounded-xl p-4 text-xs text-[#A8A29E] space-y-2.5 border border-[#3D3833]">
              <p className="font-semibold text-white">Direct-to-Customer Value</p>
              <p className="leading-relaxed">
                Products are crafted for modern Indian apartments, compact kitchens, balconies, and study rooms.
              </p>
              <p className="text-[11px] text-[#E68A5C] font-medium">
                Made for durability &amp; effortless assembly.
              </p>
            </div>
          </div>

        </div>

        {/* Bottom Bar */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-[#78716C] gap-3">
          <p>
            &copy; {new Date().getFullYear()} Novatic Furniture. All rights reserved. Catalog powered by WooCommerce.
          </p>
          <p className="flex items-center gap-1">
            Built with <Heart className="w-3.5 h-3.5 text-[#C85A17] fill-current" /> for Indian Homes &amp; Spaces
          </p>
        </div>
      </div>
    </footer>
  );
};
