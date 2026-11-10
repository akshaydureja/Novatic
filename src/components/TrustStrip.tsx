import React from 'react';
import { Truck, ShieldCheck, RotateCcw, Clock, IndianRupee } from 'lucide-react';

export const TrustStrip: React.FC = () => {
  return (
    <section className="bg-white border-y border-[#E7E2D8] py-8 sm:py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-center gap-2.5 mb-6 pb-4 border-b border-[#F0EDE6] text-xs font-bold text-[#57534E] flex-wrap text-center">
          <img src="/assets/aistudio/novatic-emblem.png" alt="Novatic" className="w-4 h-4 object-contain inline-block" />
          <span className="uppercase tracking-widest text-[#2D2A26]">Novatic Furniture Promise</span>
          <span className="text-[#C85A17] hidden sm:inline">&bull;</span>
          <span className="italic text-[#78716C] font-normal">&quot;Organised Home is Sweet Home&quot;</span>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 sm:gap-8">
          
          <div className="flex items-start gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-[#FAF0E6] text-[#C85A17] flex items-center justify-center flex-shrink-0">
              <Truck className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-[#2D2A26]">All-India Delivery</h4>
              <p className="text-xs text-[#78716C] mt-0.5 leading-relaxed">
                Fast &amp; reliable doorstep dispatch across all states &amp; pin codes.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-[#F0FDF4] text-[#16A34A] flex items-center justify-center flex-shrink-0">
              <RotateCcw className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-[#2D2A26]">Easy 7-Day Returns</h4>
              <p className="text-xs text-[#78716C] mt-0.5 leading-relaxed">
                Hassle-free replacement if damaged or not fitting your space.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center flex-shrink-0">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-[#2D2A26]">Heavy-Duty &amp; Rust-Proof</h4>
              <p className="text-xs text-[#78716C] mt-0.5 leading-relaxed">
                Engineered from reinforced steel and coated for humid climates.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-[#FEF9C3] text-[#CA8A04] flex items-center justify-center flex-shrink-0">
              <IndianRupee className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-[#2D2A26]">Factory Direct Pricing</h4>
              <p className="text-xs text-[#78716C] mt-0.5 leading-relaxed">
                Affordable prices with no retail markups. Real honest value.
              </p>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
};
