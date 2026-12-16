import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { X, ShoppingBag, Trash2, Plus, Minus, ArrowRight, ShieldCheck, Truck, Loader2 } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { decodeHtml, formatPrice } from '../utils/formatters';

export const CartDrawer: React.FC = () => {
  const {
    items,
    isOpen,
    closeCart,
    updateQuantity,
    removeItem,
    subtotalMinor,
    currencySymbol,
    currencyMinorUnit,
    actionInProgress,
  } = useCart();

  const navigate = useNavigate();

  if (!isOpen) return null;

  const handleCheckoutClick = () => {
    closeCart();
    navigate('/checkout');
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/40 backdrop-blur-sm transition-opacity animate-in fade-in duration-200"
        onClick={closeCart}
        aria-hidden="true"
      />

      {/* Slide-over panel */}
      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-[#FAF9F6] shadow-2xl flex flex-col justify-between border-l border-[#E7E2D8] animate-in slide-in-from-right duration-200">
          
          {/* Header */}
          <div className="px-6 py-4 bg-white border-b border-[#E7E2D8] flex items-center justify-between">
            <div className="flex items-center gap-3">
              <img
                src="/assets/aistudio/novatic-emblem.png"
                alt="Novatic"
                className="w-8 h-8 object-contain"
              />
              <div>
                <h3 className="text-base font-bold text-[#2D2A26] leading-tight">Shopping Cart</h3>
                <p className="text-xs text-[#78716C]">
                  {items.length} {items.length === 1 ? 'item' : 'items'} &bull; Novatic Direct
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={closeCart}
              className="p-2 -mr-2 rounded-xl text-[#78716C] hover:text-[#2D2A26] hover:bg-[#F3EFE6] transition-colors"
              aria-label="Close cart"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Cart Free Shipping Bar */}
          <div className="bg-[#FAF0E6] px-6 py-2.5 border-b border-[#EADCCB] flex items-center gap-2 text-xs text-[#9C4309]">
            <Truck className="w-4 h-4 flex-shrink-0" />
            <span className="font-medium">
              Free Express Doorstep Delivery Across India!
            </span>
          </div>

          {/* Cart Items List */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4 relative">
            {actionInProgress && (
              <div className="absolute top-2 right-4 flex items-center gap-1.5 text-xs text-[#C85A17] bg-white/90 px-2.5 py-1 rounded-full shadow-xs border border-[#ECE7DE] z-10">
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Updating cart...</span>
              </div>
            )}

            {items.length === 0 ? (
              <div className="py-16 text-center space-y-4">
                <div className="w-16 h-16 mx-auto rounded-3xl bg-[#F0EDE6] flex items-center justify-center text-[#A8A29E]">
                  <ShoppingBag className="w-8 h-8" />
                </div>
                <div>
                  <h4 className="text-base font-bold text-[#2D2A26]">Your cart is empty</h4>
                  <p className="text-xs text-[#78716C] mt-1 max-w-xs mx-auto">
                    Explore our heavy-duty racks, shelves, and space organizers.
                  </p>
                </div>
                <Link
                  to="/shop"
                  onClick={closeCart}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#2D2A26] hover:bg-[#C85A17] text-white text-xs font-bold transition-all shadow-sm"
                >
                  <span>Start Shopping</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            ) : (
              items.map((item) => {
                const itemImg = item.images?.[0]?.src || '/assets/aistudio/novatic-emblem.png';
                const itemTitle = decodeHtml(item.name);
                const lineTotal = item.totals?.line_total || item.prices?.price;

                return (
                  <div
                    key={item.key}
                    className="bg-white rounded-2xl p-4 border border-[#ECE7DE] shadow-sm flex gap-3.5"
                  >
                    {/* Thumbnail */}
                    <div className="w-18 h-18 rounded-xl bg-[#FAF9F6] border border-[#F0EDE6] p-1.5 flex-shrink-0 overflow-hidden flex items-center justify-center">
                      <img
                        src={itemImg}
                        alt={itemTitle}
                        className="max-h-full max-w-full object-contain mix-blend-multiply"
                      />
                    </div>

                    {/* Details */}
                    <div className="flex-1 flex flex-col justify-between min-w-0">
                      <div>
                        <div className="flex items-start justify-between gap-1">
                          <h4 className="text-xs font-bold text-[#2D2A26] line-clamp-2 leading-snug">
                            {itemTitle}
                          </h4>
                          <button
                            type="button"
                            onClick={() => removeItem(item.key)}
                            disabled={actionInProgress}
                            className="p-1 text-[#A8A29E] hover:text-[#DC2626] transition-colors rounded-lg"
                            title="Remove item"
                            aria-label={`Remove ${itemTitle}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>

                        {/* Selected Variation Attributes */}
                        {item.variation && item.variation.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 mt-1">
                            {item.variation.map((v) => (
                              <span
                                key={v.attribute}
                                className="inline-block text-[10px] font-semibold px-2 py-0.5 rounded-md bg-[#F5F2EB] text-[#57534E]"
                              >
                                {decodeHtml(v.attribute)}: {decodeHtml(v.value)}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Quantity & Item Subtotal */}
                      <div className="flex items-center justify-between pt-2.5 mt-1 border-t border-[#F5F2EB]">
                        {/* Quantity stepper */}
                        <div className="flex items-center border border-[#E7E2D8] rounded-lg bg-[#FAF9F6]">
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.key, item.quantity - 1)}
                            disabled={actionInProgress}
                            className="p-1 text-[#78716C] hover:text-[#2D2A26] hover:bg-[#EFECE6] rounded-l-md transition-colors disabled:opacity-50"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="px-2.5 text-xs font-bold text-[#2D2A26] tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.key, item.quantity + 1)}
                            disabled={actionInProgress}
                            className="p-1 text-[#78716C] hover:text-[#2D2A26] hover:bg-[#EFECE6] rounded-r-md transition-colors disabled:opacity-50"
                            aria-label="Increase quantity"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <div className="text-right">
                          <span className="text-xs font-extrabold text-[#242424] tabular-nums">
                            {formatPrice(
                              lineTotal,
                              item.prices?.currency_minor_unit ?? currencyMinorUnit,
                              item.prices?.currency_symbol ?? currencySymbol
                            )}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Footer Checkout Bar */}
          {items.length > 0 && (
            <div className="bg-white p-6 border-t border-[#E7E2D8] space-y-3.5 shadow-lg">
              <div className="space-y-1.5 text-xs">
                <div className="flex justify-between text-[#78716C]">
                  <span>Subtotal</span>
                  <span className="font-semibold text-[#2D2A26] tabular-nums">
                    {formatPrice(subtotalMinor, currencyMinorUnit, currencySymbol)}
                  </span>
                </div>
                <div className="flex justify-between text-[#78716C]">
                  <span>Shipping</span>
                  <span className="font-semibold text-[#16A34A]">FREE</span>
                </div>
                <div className="flex justify-between text-sm font-extrabold text-[#242424] pt-2 border-t border-[#F5F2EB]">
                  <span>Total Payable</span>
                  <span className="tabular-nums">
                    {formatPrice(subtotalMinor, currencyMinorUnit, currencySymbol)}
                  </span>
                </div>
              </div>

              {/* Native In-App Checkout CTA */}
              <button
                type="button"
                onClick={handleCheckoutClick}
                disabled={actionInProgress}
                className="w-full py-3.5 px-4 rounded-2xl bg-[#C85A17] hover:bg-[#B34B0F] active:scale-[0.98] text-white font-bold text-sm flex items-center justify-center gap-2 shadow-md shadow-[#C85A17]/20 transition-all disabled:opacity-50"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <div className="flex items-center justify-between pt-1">
                <Link
                  to="/cart"
                  onClick={closeCart}
                  className="text-xs font-semibold text-[#57534E] hover:text-[#C85A17] underline"
                >
                  View full cart
                </Link>
                <span className="flex items-center gap-1 text-[11px] text-[#A8A29E]">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#16A34A]" />
                  Secure in-app checkout
                </span>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};
