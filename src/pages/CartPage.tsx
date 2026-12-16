import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ShoppingBag,
  Trash2,
  Plus,
  Minus,
  ArrowRight,
  ShieldCheck,
  Truck,
  RotateCcw,
  ChevronRight,
  Loader2,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { decodeHtml, formatPrice } from '../utils/formatters';
import { SeoHelmet } from '../components/SeoHelmet';

export const CartPage: React.FC = () => {
  const {
    items,
    updateQuantity,
    removeItem,
    clearCart,
    subtotalMinor,
    currencySymbol,
    currencyMinorUnit,
    actionInProgress,
  } = useCart();

  const navigate = useNavigate();
  const totalCount = items.reduce((s, it) => s + it.quantity, 0);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      <SeoHelmet
        title="Your Shopping Cart"
        description="Review selected storage furniture items in your cart. Free delivery across India."
        noindex
        nofollow
      />

      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-xs text-[#78716C]">
        <Link to="/" className="hover:text-[#2D2A26] transition-colors">
          Home
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="font-semibold text-[#2D2A26]">Shopping Cart</span>
      </nav>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-[#E7E2D8] gap-4">
        <div>
          <h1 className="text-2xl sm:text-4xl font-extrabold text-[#22201D] font-serif">
            Shopping Cart
          </h1>
          <p className="text-sm text-[#78716C] mt-1">
            {totalCount} {totalCount === 1 ? 'item' : 'items'} in your cart &bull; Synced with store session
          </p>
        </div>

        {items.length > 0 && (
          <button
            type="button"
            onClick={clearCart}
            disabled={actionInProgress}
            className="text-xs font-semibold text-[#DC2626] hover:underline self-start sm:self-auto disabled:opacity-50"
          >
            Clear Entire Cart
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="py-20 bg-white rounded-3xl border border-[#ECE7DE] text-center space-y-5 p-6">
          <div className="w-20 h-20 mx-auto rounded-3xl bg-[#FAF0E6] flex items-center justify-center text-[#C85A17]">
            <ShoppingBag className="w-10 h-10" />
          </div>
          <div className="space-y-1">
            <h2 className="text-xl font-bold text-[#2D2A26]">Your cart is empty</h2>
            <p className="text-sm text-[#78716C] max-w-sm mx-auto">
              You haven&apos;t added any storage organizers yet. Check out our bestsellers.
            </p>
          </div>
          <Link
            to="/shop"
            className="inline-flex items-center gap-2 px-8 py-3.5 rounded-2xl bg-[#2D2A26] hover:bg-[#C85A17] active:scale-95 text-white text-sm font-bold shadow-md transition-all"
          >
            <span>Explore Furniture Catalog</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start relative">
          
          {actionInProgress && (
            <div className="absolute top-0 right-4 flex items-center gap-2 text-xs font-semibold text-[#C85A17] bg-white px-3 py-1.5 rounded-full shadow-md border border-[#E7E2D8] z-20">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Updating cart...</span>
            </div>
          )}

          {/* Cart Items List */}
          <div className="lg:col-span-8 space-y-4">
            {items.map((item) => {
              const itemImg = item.images?.[0]?.src || '/assets/aistudio/novatic-emblem.png';
              const itemTitle = decodeHtml(item.name);
              const lineTotal = item.totals?.line_total || item.prices?.price;

              return (
                <div
                  key={item.key}
                  className="bg-white rounded-2xl p-4 sm:p-6 border border-[#ECE7DE] shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-4 min-w-0 flex-1">
                    <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-[#FAF9F6] border border-[#F0EDE6] p-2 flex-shrink-0 flex items-center justify-center overflow-hidden">
                      <img
                        src={itemImg}
                        alt={itemTitle}
                        className="max-h-full max-w-full object-contain mix-blend-multiply"
                      />
                    </div>

                    <div className="min-w-0 space-y-1.5 flex-1">
                      <h3 className="text-sm sm:text-base font-bold text-[#2D2A26] line-clamp-2 leading-snug">
                        {itemTitle}
                      </h3>

                      {item.variation && item.variation.length > 0 && (
                        <div className="flex flex-wrap gap-2 text-xs">
                          {item.variation.map((v) => (
                            <span
                              key={v.attribute}
                              className="px-2 py-0.5 rounded-md bg-[#FAF9F6] border border-[#E7E2D8] text-[#57534E]"
                            >
                              {decodeHtml(v.attribute)}: <strong>{decodeHtml(v.value)}</strong>
                            </span>
                          ))}
                        </div>
                      )}

                      <div className="text-xs text-[#78716C]">
                        Unit Price:{' '}
                        <span className="font-semibold text-[#2D2A26] tabular-nums">
                          {formatPrice(
                            item.prices?.price,
                            item.prices?.currency_minor_unit ?? currencyMinorUnit,
                            item.prices?.currency_symbol ?? currencySymbol
                          )}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Stepper + Subtotal + Remove */}
                  <div className="flex items-center justify-between sm:justify-end gap-6 w-full sm:w-auto pt-3 sm:pt-0 border-t sm:border-t-0 border-[#F5F2EB]">
                    {/* Stepper */}
                    <div className="flex items-center border border-[#E7E2D8] rounded-xl bg-[#FAF9F6]">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.key, item.quantity - 1)}
                        disabled={actionInProgress}
                        className="p-1.5 text-[#78716C] hover:text-[#2D2A26] hover:bg-[#EFECE6] rounded-l-lg transition-colors disabled:opacity-50"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="px-3 text-xs font-bold text-[#2D2A26] tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.key, item.quantity + 1)}
                        disabled={actionInProgress}
                        className="p-1.5 text-[#78716C] hover:text-[#2D2A26] hover:bg-[#EFECE6] rounded-r-lg transition-colors disabled:opacity-50"
                        aria-label="Increase quantity"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* Line Subtotal */}
                    <div className="text-right min-w-[80px]">
                      <span className="text-sm sm:text-base font-extrabold text-[#242424] tabular-nums">
                        {formatPrice(
                          lineTotal,
                          item.prices?.currency_minor_unit ?? currencyMinorUnit,
                          item.prices?.currency_symbol ?? currencySymbol
                        )}
                      </span>
                    </div>

                    {/* Remove */}
                    <button
                      type="button"
                      onClick={() => removeItem(item.key)}
                      disabled={actionInProgress}
                      className="p-2 text-[#A8A29E] hover:text-[#DC2626] rounded-lg transition-colors disabled:opacity-50"
                      title="Remove item"
                      aria-label={`Remove ${itemTitle}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                </div>
              );
            })}

            <div className="pt-2">
              <Link
                to="/shop"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#C85A17] hover:underline"
              >
                <span>&larr; Continue shopping for more organizers</span>
              </Link>
            </div>
          </div>

          {/* Order Summary Sidebar */}
          <div className="lg:col-span-4 space-y-4">
            <div className="bg-white rounded-3xl p-6 border border-[#ECE7DE] shadow-sm space-y-5">
              <h3 className="text-base font-bold text-[#2D2A26] pb-3 border-b border-[#ECE7DE]">
                Order Summary
              </h3>

              <div className="space-y-3 text-xs sm:text-sm">
                <div className="flex justify-between text-[#78716C]">
                  <span>Items Subtotal</span>
                  <span className="font-semibold text-[#2D2A26] tabular-nums">
                    {formatPrice(subtotalMinor, currencyMinorUnit, currencySymbol)}
                  </span>
                </div>

                <div className="flex justify-between text-[#78716C]">
                  <span>Shipping Across India</span>
                  <span className="font-bold text-[#16A34A]">FREE</span>
                </div>

                <div className="flex justify-between text-[#78716C]">
                  <span>Estimated Taxes</span>
                  <span className="text-[#57534E]">Included</span>
                </div>

                <div className="flex justify-between text-base sm:text-lg font-black text-[#242424] pt-3 border-t border-[#ECE7DE]">
                  <span>Total Amount</span>
                  <span className="tabular-nums">
                    {formatPrice(subtotalMinor, currencyMinorUnit, currencySymbol)}
                  </span>
                </div>
              </div>

              {/* Native Checkout CTA */}
              <button
                type="button"
                onClick={() => navigate('/checkout')}
                disabled={actionInProgress}
                className="w-full py-4 px-6 rounded-2xl bg-[#C85A17] hover:bg-[#B34B0F] active:scale-[0.98] text-white font-bold text-sm sm:text-base flex items-center justify-center gap-2 shadow-lg shadow-[#C85A17]/25 transition-all disabled:opacity-50"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="w-5 h-5" />
              </button>

              <div className="space-y-2 pt-2 text-[11px] text-[#78716C]">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#16A34A] flex-shrink-0" />
                  <span>Official in-app checkout via PhonePe</span>
                </div>
                <div className="flex items-center gap-2">
                  <Truck className="w-4 h-4 text-[#C85A17] flex-shrink-0" />
                  <span>Pan-India Doorstep Dispatch</span>
                </div>
                <div className="flex items-center gap-2">
                  <RotateCcw className="w-4 h-4 text-[#2563EB] flex-shrink-0" />
                  <span>7-Day Replacement Guarantee</span>
                </div>
              </div>
            </div>
          </div>

        </div>
      )}
    </div>
  );
};
