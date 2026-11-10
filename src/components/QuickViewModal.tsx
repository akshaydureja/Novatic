import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  X,
  ShoppingBag,
  Check,
  Plus,
  Minus,
  ArrowRight,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { getProduct } from '../services/api';
import { ProductPrices } from '../types';
import {
  decodeHtml,
  stripHtml,
  formatPrice,
  getDiscountPercentage,
  getColorSwatch,
} from '../utils/formatters';

export const QuickViewModal: React.FC = () => {
  const { quickViewProduct, closeQuickView, addItem } = useCart();

  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [selectedAttributes, setSelectedAttributes] = useState<Record<string, string>>({});
  const [addedSuccess, setAddedSuccess] = useState(false);
  const [addError, setAddError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [variationDetails, setVariationDetails] = useState<
    Record<number, { is_in_stock: boolean; prices: ProductPrices }>
  >({});
  const [loadingVariations, setLoadingVariations] = useState(false);

  useEffect(() => {
    if (quickViewProduct) {
      setActiveImageIdx(0);
      setQuantity(1);
      setAddedSuccess(false);
      setAddError(null);

      // Default attributes
      if (quickViewProduct.attributes && quickViewProduct.attributes.length > 0) {
        const initial: Record<string, string> = {};
        quickViewProduct.attributes.forEach((attr) => {
          const terms = attr.terms?.filter(
            (t) =>
              !(
                t.name.toLowerCase() === 'size' &&
                (!quickViewProduct.variations || quickViewProduct.variations.length === 0)
              )
          );
          if (terms && terms.length > 0) {
            const key = attr.taxonomy || attr.name.toLowerCase();
            initial[key] = terms[0].slug || terms[0].name;
          }
        });
        setSelectedAttributes(initial);
      }

      // If product has variations, fetch variation details in parallel
      if (quickViewProduct.variations && quickViewProduct.variations.length > 0) {
        let isMounted = true;
        setLoadingVariations(true);

        Promise.all(
          quickViewProduct.variations.map((v) =>
            getProduct(v.id)
              .then((p) => ({
                id: v.id,
                is_in_stock: p.is_in_stock,
                prices: p.prices,
              }))
              .catch(() => ({
                id: v.id,
                is_in_stock: quickViewProduct.is_in_stock,
                prices: quickViewProduct.prices,
              }))
          )
        ).then((details) => {
          if (!isMounted) return;
          const map: Record<number, { is_in_stock: boolean; prices: ProductPrices }> = {};
          details.forEach((d) => {
            map[d.id] = d;
          });
          setVariationDetails(map);
          setLoadingVariations(false);

          // If the first variation is out of stock, auto-switch to first in-stock option
          const firstInStock = quickViewProduct.variations?.find((v) => map[v.id]?.is_in_stock);
          if (firstInStock) {
            const autoAttrs: Record<string, string> = {};
            firstInStock.attributes.forEach((a) => {
              const k = a.name.toLowerCase();
              autoAttrs[k] = a.value;
              autoAttrs[`pa_${k}`] = a.value;
            });
            setSelectedAttributes((prev) => ({ ...prev, ...autoAttrs }));
          }
        });

        return () => {
          isMounted = false;
        };
      } else {
        setVariationDetails({});
        setLoadingVariations(false);
      }
    }
  }, [quickViewProduct]);

  // Handle escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeQuickView();
    };
    if (quickViewProduct) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [quickViewProduct, closeQuickView]);

  const matchedVariation = useMemo(() => {
    if (
      !quickViewProduct ||
      !quickViewProduct.variations ||
      quickViewProduct.variations.length === 0
    ) {
      return null;
    }

    return (
      quickViewProduct.variations.find((v) => {
        return v.attributes.every((vAttr) => {
          const key = vAttr.name.toLowerCase();
          const selectedVal =
            selectedAttributes[key] ||
            selectedAttributes[`pa_${key}`] ||
            selectedAttributes[vAttr.name];

          if (!selectedVal) return true;
          return (
            selectedVal.toLowerCase() === vAttr.value.toLowerCase() ||
            selectedVal.toLowerCase().replace(/\s+/g, '-') === vAttr.value.toLowerCase()
          );
        });
      }) || quickViewProduct.variations[0]
    );
  }, [quickViewProduct, selectedAttributes]);

  if (!quickViewProduct) return null;

  const product = quickViewProduct;
  const title = decodeHtml(product.name);
  const images = product.images && product.images.length > 0 ? product.images : [];
  const currentImg = images[activeImageIdx]?.src || '/placeholder-furniture.png';

  // Dynamic pricing based on matched variation
  const activePrices =
    matchedVariation && variationDetails[matchedVariation.id]?.prices
      ? variationDetails[matchedVariation.id].prices
      : product.prices;

  const priceFormatted = formatPrice(
    activePrices.price,
    activePrices.currency_minor_unit,
    activePrices.currency_symbol
  );

  const regularPriceFormatted = activePrices.regular_price
    ? formatPrice(
        activePrices.regular_price,
        activePrices.currency_minor_unit,
        activePrices.currency_symbol
      )
    : null;

  const discountPercent = getDiscountPercentage(
    activePrices.regular_price,
    activePrices.price
  );

  // Stock status of currently selected variation
  const isEffectiveInStock = matchedVariation
    ? (variationDetails[matchedVariation.id]?.is_in_stock ?? product.is_in_stock)
    : product.is_in_stock;

  const handleAddToCart = async () => {
    setAddError(null);
    if (!isEffectiveInStock) {
      setAddError('This item/option is currently out of stock.');
      return;
    }

    try {
      setIsSubmitting(true);
      const targetId = matchedVariation ? matchedVariation.id : product.id;

      await addItem({
        id: targetId,
        variationId: matchedVariation?.id,
        quantity,
        name: title,
      });

      setAddedSuccess(true);
      setTimeout(() => {
        setAddedSuccess(false);
        closeQuickView();
      }, 900);
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : 'Could not add this item to cart.';
      setAddError(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAttributeSelect = (key: string, val: string) => {
    setSelectedAttributes((prev) => ({ ...prev, [key]: val }));
  };

  const plainShortDesc = stripHtml(product.short_description || product.description);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="quick-view-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
        onClick={closeQuickView}
        aria-hidden="true"
      />

      {/* Modal Card */}
      <div className="relative w-full max-w-3xl bg-white rounded-3xl shadow-2xl border border-[#E7E2D8] overflow-hidden z-10 max-h-[90vh] flex flex-col animate-in zoom-in-95 duration-200">
        
        {/* Header bar with close button */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#F0EDE6] bg-[#FAF9F6]">
          <div className="flex items-center gap-2">
            <img src="/assets/aistudio/novatic-emblem.png" alt="Novatic" className="w-4 h-4 object-contain" />
            <span className="text-xs font-bold uppercase tracking-wider text-[#78716C]">
              Quick Product Preview
            </span>
          </div>
          <button
            type="button"
            onClick={closeQuickView}
            className="p-1.5 rounded-xl text-[#78716C] hover:text-[#2D2A26] hover:bg-[#EFECE6] transition-colors"
            aria-label="Close preview"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto flex-1 grid grid-cols-1 md:grid-cols-12 gap-6 sm:gap-8 items-start">
          
          {/* Gallery Left */}
          <div className="md:col-span-6 space-y-3">
            <div className="aspect-square bg-[#FAF9F6] rounded-2xl border border-[#ECE7DE] p-4 flex items-center justify-center relative overflow-hidden">
              <img
                src={currentImg}
                alt={title}
                className="max-h-full max-w-full object-contain mix-blend-multiply"
              />
              {discountPercent > 0 && product.is_in_stock && (
                <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-xs font-extrabold bg-[#DE6B35] text-white shadow-sm">
                  {discountPercent}% OFF
                </span>
              )}
            </div>

            {/* Thumbnail Strip */}
            {images.length > 1 && (
              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                {images.slice(0, 5).map((img, idx) => (
                  <button
                    key={`${img.id ?? 'img'}-${idx}`}
                    type="button"
                    onClick={() => setActiveImageIdx(idx)}
                    className={`w-14 h-14 rounded-xl border p-1 bg-white flex-shrink-0 transition-all ${
                      activeImageIdx === idx
                        ? 'border-[#C85A17] ring-2 ring-[#C85A17]/20 shadow-sm'
                        : 'border-[#ECE7DE] hover:border-[#DACFC0]'
                    }`}
                  >
                    <img
                      src={img.src}
                      alt=""
                      className="w-full h-full object-contain mix-blend-multiply"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Details Right */}
          <div className="md:col-span-6 space-y-4">
            <div>
              {product.categories?.[0] && (
                <p className="text-[11px] font-bold text-[#8C827A] uppercase tracking-wider mb-1">
                  {decodeHtml(product.categories[0].name)}
                </p>
              )}
              <h2
                id="quick-view-title"
                className="text-base sm:text-lg font-bold text-[#22201D] line-clamp-2 leading-snug"
              >
                {title}
              </h2>
            </div>

            {/* Pricing */}
            <div className="flex items-baseline gap-2.5 flex-wrap">
              <span className="text-xl sm:text-2xl font-black text-[#242424]">
                {priceFormatted}
              </span>
              {regularPriceFormatted && regularPriceFormatted !== priceFormatted && (
                <span className="text-xs sm:text-sm text-[#9E978E] line-through">
                  {regularPriceFormatted}
                </span>
              )}
              {discountPercent > 0 && (
                <span className="text-xs font-bold px-2 py-0.5 rounded-md bg-[#FAF0E6] text-[#C85A17]">
                  Save {discountPercent}%
                </span>
              )}
            </div>

            {/* Stock indicator */}
            <div className="flex items-center gap-2 flex-wrap">
              {isEffectiveInStock ? (
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#16A34A] bg-[#DCFCE7] px-2.5 py-0.5 rounded-full">
                  <Check className="w-3.5 h-3.5" />
                  In Stock &bull; Free Pan-India Delivery
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#991B1B] bg-[#FEE2E2] px-2.5 py-0.5 rounded-full">
                  <AlertCircle className="w-3.5 h-3.5" />
                  Selected Option Out of Stock
                </span>
              )}
              {loadingVariations && (
                <span className="text-[11px] text-[#A8A29E] inline-flex items-center gap-1">
                  <Loader2 className="w-3 h-3 animate-spin" />
                  Checking options...
                </span>
              )}
            </div>

            {/* Short description */}
            {plainShortDesc && (
              <p className="text-xs text-[#615B53] line-clamp-3 leading-relaxed">
                {plainShortDesc}
              </p>
            )}

            {/* Variations / Attributes */}
            {product.attributes && product.attributes.length > 0 && (
              <div className="space-y-3 pt-2 border-t border-[#F0EDE6]">
                {product.attributes.map((attr, attrIdx) => {
                  const attrKey = attr.taxonomy || attr.name.toLowerCase();
                  const isColor =
                    attrKey === 'pa_color' || attrKey === 'color' || attr.name.toLowerCase() === 'color';
                  const terms = attr.terms?.filter(
                    (t) =>
                      !(
                        t.name.toLowerCase() === 'size' &&
                        (!product.variations || product.variations.length === 0)
                      )
                  );

                  if (!terms || terms.length === 0) return null;

                  const currentVal = selectedAttributes[attrKey] || terms[0].slug;

                  return (
                    <div key={`${attr.id || attr.name}-${attrIdx}`} className="space-y-1.5">
                      <div className="flex justify-between text-xs">
                        <span className="font-semibold text-[#57534E]">
                          {decodeHtml(attr.name)}:
                        </span>
                        <span className="font-bold text-[#C85A17] capitalize">
                          {currentVal}
                        </span>
                      </div>

                      {isColor ? (
                        <div className="flex flex-wrap gap-2">
                          {terms.map((t, tIdx) => {
                            const isSelected =
                              currentVal?.toLowerCase() === t.slug.toLowerCase() ||
                              currentVal?.toLowerCase() === t.name.toLowerCase();
                            const swatch = getColorSwatch(t.slug || t.name);

                            return (
                              <button
                                key={`${t.id || t.slug || t.name}-${tIdx}`}
                                type="button"
                                onClick={() => handleAttributeSelect(attrKey, t.slug || t.name)}
                                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-xs font-semibold border transition-all ${
                                  isSelected
                                    ? 'border-[#C85A17] bg-[#FAF0E6] text-[#A3430A] ring-2 ring-[#C85A17]/25 font-bold'
                                    : 'border-[#E7E2D8] bg-white text-[#44403C]'
                                }`}
                              >
                                <span
                                  className="w-3.5 h-3.5 rounded-full inline-block"
                                  style={{ backgroundColor: swatch.hex }}
                                />
                                <span>{decodeHtml(t.name)}</span>
                              </button>
                            );
                          })}
                        </div>
                      ) : (
                        <div className="flex flex-wrap gap-1.5">
                          {terms.map((t, tIdx) => {
                            const isSelected =
                              currentVal?.toLowerCase() === t.slug.toLowerCase() ||
                              currentVal?.toLowerCase() === t.name.toLowerCase();

                            return (
                              <button
                                key={`${t.id || t.slug || t.name}-${tIdx}`}
                                type="button"
                                onClick={() => handleAttributeSelect(attrKey, t.slug || t.name)}
                                className={`px-3 py-1 rounded-xl text-xs font-semibold border transition-all ${
                                  isSelected
                                    ? 'border-[#C85A17] bg-[#FAF0E6] text-[#A3430A] ring-2 ring-[#C85A17]/25 font-bold'
                                    : 'border-[#E7E2D8] bg-white text-[#44403C]'
                                }`}
                              >
                                {decodeHtml(t.name)}
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* Error banner if add to cart fails */}
            {addError && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2 animate-in fade-in">
                <AlertCircle className="w-4 h-4 shrink-0 text-red-500" />
                <span>{addError}</span>
              </div>
            )}

            {/* Quantity Stepper & Add to Cart */}
            <div className="pt-2 flex items-center gap-3">
              <div className="flex items-center border border-[#E7E2D8] rounded-xl bg-white p-0.5">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="p-1.5 text-[#78716C] hover:text-[#2D2A26] rounded-lg"
                  aria-label="Decrease quantity"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="w-8 text-center text-xs font-bold text-[#2D2A26]">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                  className="p-1.5 text-[#78716C] hover:text-[#2D2A26] rounded-lg"
                  aria-label="Increase quantity"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>

              <button
                type="button"
                onClick={handleAddToCart}
                disabled={!isEffectiveInStock || addedSuccess || isSubmitting}
                className={`flex-1 py-3 px-4 rounded-xl font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all active:scale-95 shadow-md ${
                  addedSuccess
                    ? 'bg-[#16A34A] text-white'
                    : isEffectiveInStock
                    ? 'bg-[#C85A17] hover:bg-[#B34B0F] text-white shadow-[#C85A17]/20'
                    : 'bg-[#78716C] text-[#E7E5E4] cursor-not-allowed opacity-75'
                }`}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Adding to Cart...</span>
                  </>
                ) : addedSuccess ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>Added to Cart!</span>
                  </>
                ) : isEffectiveInStock ? (
                  <>
                    <ShoppingBag className="w-4 h-4" />
                    <span>Add to Cart</span>
                  </>
                ) : (
                  <span>Selected Option Out of Stock</span>
                )}
              </button>
            </div>

            {/* View Full Product Link */}
            <div className="pt-2 text-center">
              <Link
                to={`/product/${product.id}`}
                onClick={closeQuickView}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#57534E] hover:text-[#C85A17] underline"
              >
                <span>View full product specifications &amp; reviews</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
};
