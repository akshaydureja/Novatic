import React, { useState } from 'react';
import { MessageSquare, X, ChevronUp, Package, Headphones, Sparkles, Send } from 'lucide-react';

interface WhatsAppOption {
  id: string;
  label: string;
  desc: string;
  icon: typeof Headphones;
  message: string;
  badge?: string;
}

const WHATSAPP_NUMBER = '918076008913';
const FORMATTED_PHONE = '+91 80760 08913';

const PRESET_OPTIONS: WhatsAppOption[] = [
  {
    id: 'support',
    label: 'Customer Support & Tracking',
    desc: 'Delivery status, returns & assembly guidance',
    icon: Headphones,
    message: 'Hello Novatic Support team! I need help with an order / delivery status / product guidance.',
  },
  {
    id: 'bulk',
    label: 'Bulk & Wholesale Orders',
    desc: 'Special B2B pricing for builders, shops & offices',
    icon: Package,
    message: 'Hello Novatic Team! I am interested in bulk / wholesale purchasing of your storage racks and organizers. Please share catalog and quantity pricing.',
    badge: 'Special Pricing',
  },
  {
    id: 'custom',
    label: 'Product Fit & Dimensions',
    desc: 'Ask about sizes, load capacity & materials',
    icon: Sparkles,
    message: 'Hello Novatic Team! I would like to confirm dimensions and suitability for my kitchen / balcony space.',
  },
];

export const WhatsAppStickyButton: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [hasDismissedPrompt, setHasDismissedPrompt] = useState(false);

  const createWhatsAppUrl = (message: string) => {
    return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
  };

  const handleOpenChat = (message: string) => {
    const url = createWhatsAppUrl(message);
    window.open(url, '_blank', 'noopener,noreferrer');
    setIsOpen(false);
  };

  return (
    <div className="fixed right-4 md:right-6 bottom-18 md:bottom-6 z-40 flex flex-col items-end">
      {/* 1. EXPANDED POPUP MENU */}
      {isOpen && (
        <div
          role="dialog"
          aria-label="WhatsApp quick chat options"
          className="mb-3 w-80 sm:w-92 bg-white rounded-3xl shadow-2xl border border-[#E7E2D8] overflow-hidden animate-in fade-in slide-in-from-bottom-3 duration-200"
        >
          {/* Header */}
          <div className="bg-gradient-to-r from-[#075E54] via-[#128C7E] to-[#25D366] p-4 text-white">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="relative">
                  <div className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-xs flex items-center justify-center p-1.5">
                    <svg
                      viewBox="0 0 24 24"
                      className="w-full h-full fill-white"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L0 24l6.335-1.662c1.746.953 3.71 1.456 5.711 1.456h.005c6.554 0 11.89-5.336 11.893-11.893a11.821 11.821 0 00-3.48-8.414z" />
                    </svg>
                  </div>
                  <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-[#10B981] border-2 border-white" />
                </div>

                <div>
                  <h3 className="font-bold text-sm leading-tight">Novatic Customer Desk</h3>
                  <div className="flex items-center gap-1.5 text-[11px] text-[#DCFCE7]">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#10B981] animate-pulse" />
                    <span>Typically replies in 5 minutes</span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="p-1.5 rounded-full text-white/80 hover:text-white hover:bg-white/10 transition-colors"
                aria-label="Close WhatsApp options"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-white/90 mt-2.5 leading-relaxed">
              Hi! How can we assist you today with Novatic organizers &amp; home storage furniture?
            </p>
          </div>

          {/* Quick Option Cards */}
          <div className="p-3 space-y-2 bg-[#FAF9F6] max-h-72 overflow-y-auto">
            {PRESET_OPTIONS.map((opt) => {
              const Icon = opt.icon;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleOpenChat(opt.message)}
                  className="w-full text-left p-3 rounded-2xl bg-white border border-[#E7E2D8] hover:border-[#25D366] hover:bg-[#F0FDF4] transition-all group flex items-start gap-3 active:scale-98"
                >
                  <div className="w-8 h-8 rounded-xl bg-[#F0FDF4] text-[#16A34A] group-hover:bg-[#25D366] group-hover:text-white flex items-center justify-center shrink-0 transition-colors">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1">
                      <p className="text-xs font-bold text-[#2D2A26] group-hover:text-[#075E54]">
                        {opt.label}
                      </p>
                      {opt.badge && (
                        <span className="text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded-full bg-[#FEF3C7] text-[#92400E]">
                          {opt.badge}
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-[#78716C] mt-0.5 line-clamp-1">
                      {opt.desc}
                    </p>
                  </div>
                  <Send className="w-3.5 h-3.5 text-[#A8A29E] group-hover:text-[#25D366] group-hover:translate-x-0.5 transition-all shrink-0 mt-1" />
                </button>
              );
            })}
          </div>

          {/* Direct Start Chat Bar */}
          <div className="p-3 border-t border-[#E7E2D8] bg-white flex items-center justify-between gap-2">
            <div className="text-[11px] text-[#78716C]">
              <span>Direct WhatsApp: </span>
              <strong className="text-[#2D2A26] font-mono">{FORMATTED_PHONE}</strong>
            </div>
            <button
              type="button"
              onClick={() => handleOpenChat('Hello Novatic Team! I would like to chat with support.')}
              className="px-3.5 py-1.5 rounded-xl bg-[#25D366] hover:bg-[#20BA56] text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-sm active:scale-95 transition-all"
            >
              <span>Chat Now</span>
              <Send className="w-3 h-3" />
            </button>
          </div>
        </div>
      )}

      {/* 2. DISMISSIBLE WELCOME CHAT PROMPT (Shown initially if not open) */}
      {!isOpen && !hasDismissedPrompt && (
        <div className="mb-2 bg-white rounded-2xl shadow-xl border border-[#E7E2D8] p-3 flex items-center gap-2.5 max-w-xs animate-in fade-in slide-in-from-bottom-2 duration-300">
          <div className="w-2 h-2 rounded-full bg-[#10B981] animate-ping shrink-0" />
          <div className="flex-1 cursor-pointer" onClick={() => setIsOpen(true)}>
            <p className="text-xs font-bold text-[#2D2A26]">Need help or bulk pricing?</p>
            <p className="text-[11px] text-[#78716C]">Chat on WhatsApp with Novatic team</p>
          </div>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setHasDismissedPrompt(true);
            }}
            className="p-1 text-[#A8A29E] hover:text-[#2D2A26] rounded-lg transition-colors"
            aria-label="Dismiss message"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* 3. MAIN STICKY FLOATING WHATSAPP BUTTON */}
      <div className="flex items-center gap-2">
        {/* Optional Pill label for desktop */}
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white text-[#075E54] border border-[#E7E2D8] hover:border-[#25D366] shadow-md hover:shadow-lg text-xs font-extrabold tracking-tight transition-all active:scale-95 cursor-pointer"
          aria-label="Toggle WhatsApp chat options"
        >
          <span className="w-2 h-2 rounded-full bg-[#10B981]" />
          <span>Contact Us on WhatsApp</span>
        </button>

        {/* Circular Action Button */}
        <button
          type="button"
          onClick={() => {
            if (isOpen) {
              setIsOpen(false);
            } else {
              setIsOpen(true);
            }
          }}
          className="relative w-13 h-13 sm:w-14 sm:h-14 rounded-full bg-gradient-to-tr from-[#128C7E] to-[#25D366] hover:from-[#0E7A6E] hover:to-[#20BA56] text-white shadow-xl hover:shadow-2xl flex items-center justify-center transition-all duration-300 hover:scale-108 active:scale-95 cursor-pointer focus:outline-none focus-visible:ring-4 focus-visible:ring-[#25D366]/40"
          aria-label="Contact Us on WhatsApp for Support or Bulk Orders"
          title="Contact Us on WhatsApp (+91 80760 08913)"
        >
          {isOpen ? (
            <X className="w-6 h-6 stroke-[2.5]" />
          ) : (
            <>
              {/* WhatsApp Icon */}
              <svg
                viewBox="0 0 24 24"
                className="w-7 h-7 sm:w-8 sm:h-8 fill-white drop-shadow-xs"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L0 24l6.335-1.662c1.746.953 3.71 1.456 5.711 1.456h.005c6.554 0 11.89-5.336 11.893-11.893a11.821 11.821 0 00-3.48-8.414z" />
              </svg>
              {/* Online pulse dot */}
              <span className="absolute top-0 right-0 w-3.5 h-3.5 rounded-full bg-[#10B981] border-2 border-white" />
            </>
          )}
        </button>
      </div>
    </div>
  );
};
