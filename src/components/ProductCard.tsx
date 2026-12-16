import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, Eye, Check, SlidersHorizontal } from 'lucide-react';
import { Product } from '../types';
import { decodeHtml, formatPrice, getDiscountPercentage, getProductUrl } from '../utils/formatters';
import { useCart } from '../context/CartContext';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { addItem, openQuickView } = useCart();
  const [imageLoaded, setImageLoaded] = useState(false);
  const [addedAnimation, setAddedAnimation] = useState(false);

  const title = decodeHtml(product.name);
  const mainImage = product.images?.[0]?.src || '/assets/aistudio/novatic-emblem.png';
  const categoryName = product.categories?.[0]?.name ? decodeHtml(product.categories[0].name) : '';
  const productUrl = getProductUrl(product);

  const priceFormatted = formatPrice(
    product.prices.price,
    product.prices.currency_minor_unit,
    product.prices.currency_symbol
  );

  const regularPriceFormatted = product.prices.regular_price
    ? formatPrice(
        product.prices.regular_price,
        product.prices.currency_minor_unit,
        product.prices.currency_symbol
      )
    : null;

  const discountPercent = getDiscountPercentage(
    product.prices.regular_price,
    product.prices.price
  );

  const isVariable =
    product.type === 'variable' || (product.variations && product.variations.length > 0);
  const isOutOfStock = !product.is_in_stock;

  const handleAction = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (isOutOfStock) return;

    if (isVariable) {
      // Open Quick View modal to choose options conveniently without page reload
      openQuickView(product);
      return;
    }

    addItem({
      id: product.id,
      name: title,
    })
      .then(() => {
        setAddedAnimation(true);
        setTimeout(() => setAddedAnimation(false), 1200);
      })
      .catch((err) => {
        console.warn('Add to cart error:', err);
      });
  };

  const handleQuickViewClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    openQuickView(product);
  };

  return (
    <article className="group relative bg-white rounded-2xl border border-[#ECE7DE] hover:border-[#DACFC0] hover:shadow-lg transition-all duration-300 flex flex-col h-full overflow-hidden">
      
      {/* Product Image Area */}
      <div className="relative aspect-square w-full bg-[#FAF9F6] p-3 sm:p-4 overflow-hidden">
        {/* Shimmer skeleton */}
        {!imageLoaded && (
          <div className="absolute inset-0 bg-gradient-to-r from-[#F0EDE6] via-[#F8F6F2] to-[#F0EDE6] animate-pulse" />
        )}

        <Link
          to={productUrl}
          className="block w-full h-full relative focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C85A17]"
          aria-label={`View details for ${title}`}
        >
          <img
            src={mainImage}
            alt={title}
            loading="lazy"
            onLoad={() => setImageLoaded(true)}
            className={`w-full h-full object-contain mix-blend-multiply group-hover:scale-105 transition-transform duration-500 ease-out ${
              imageLoaded ? 'opacity-100' : 'opacity-0'
            }`}
          />
        </Link>

        {/* Badges Overlay */}
        <div className="absolute top-2.5 left-2.5 flex flex-col gap-1 z-10 items-start pointer-events-none">
          {discountPercent > 0 && !isOutOfStock && (
            <span className="px-2 py-0.5 rounded-md text-[10px] sm:text-[11px] font-extrabold uppercase tracking-wide bg-[#DE6B35] text-white shadow-sm">
              {discountPercent}% OFF
            </span>
          )}

          {isOutOfStock && (
            <span className="px-2 py-0.5 rounded-md text-[10px] sm:text-[11px] font-bold uppercase tracking-wide bg-[#44403C] text-white shadow-sm">
              Out of stock
            </span>
          )}
        </div>

        {/* Quick View Button (Desktop hover & accessible focus) */}
        <button
          type="button"
          onClick={handleQuickViewClick}
          className="absolute top-2.5 right-2.5 p-2 rounded-xl bg-white/95 shadow-md text-[#2D2A26] hover:bg-white hover:text-[#C85A17] transition-all opacity-0 group-hover:opacity-100 focus:opacity-100 z-10"
          aria-label={`Quick view ${title}`}
          title="Quick preview"
        >
          <Eye className="w-4 h-4" />
        </button>
      </div>

      {/* Product Content Details */}
      <div className="p-3.5 sm:p-4 flex-1 flex flex-col justify-between">
        <div>
          {categoryName && (
            <div className="text-[11px] font-medium text-[#8C827A] mb-1 line-clamp-1">
              <span>{categoryName}</span>
              {isVariable && (
                <>
                  <span className="mx-1" aria-hidden="true">&bull;</span>
                  <span>Multiple Options</span>
                </>
              )}
            </div>
          )}

          <Link
            to={productUrl}
            className="block text-xs sm:text-sm font-semibold text-[#2D2A26] group-hover:text-[#C85A17] transition-colors line-clamp-2 leading-snug focus:outline-none focus-visible:underline"
            title={title}
          >
            {title}
          </Link>
        </div>

        {/* Price & Action Button Footer */}
        <div className="pt-3 mt-2 border-t border-[#F5F2EB] flex items-center justify-between gap-2">
          {/* Price */}
          <div className="min-w-0">
            <div className="flex items-baseline gap-1.5 flex-wrap">
              <span className="text-sm sm:text-base font-extrabold text-[#242424] tabular-nums">
                {priceFormatted}
              </span>
              {regularPriceFormatted && regularPriceFormatted !== priceFormatted && (
                <span className="text-xs text-[#9E978E] line-through tabular-nums">
                  {regularPriceFormatted}
                </span>
              )}
            </div>
          </div>

          {/* Quick Action */}
          {isOutOfStock ? (
            <span className="text-[11px] font-medium text-[#A8A29E] px-2 py-1 bg-[#F5F2EB] rounded-lg">
              Sold out
            </span>
          ) : isVariable ? (
            <button
              type="button"
              onClick={handleAction}
              className="p-2 sm:px-3 sm:py-1.5 rounded-xl bg-[#F0EDE6] hover:bg-[#E5DFD3] text-[#2D2A26] text-xs font-semibold flex items-center gap-1 transition-colors min-h-[36px]"
              aria-label={`Select options for ${title}`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#C85A17]" />
              <span className="hidden sm:inline">Options</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={handleAction}
              disabled={addedAnimation}
              className={`p-2 sm:px-3 sm:py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1 transition-all active:scale-95 shadow-sm min-h-[36px] ${
                addedAnimation
                  ? 'bg-[#16A34A] text-white'
                  : 'bg-[#2D2A26] hover:bg-[#C85A17] text-white'
              }`}
              aria-label={`Add ${title} to cart`}
            >
              {addedAnimation ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Added</span>
                </>
              ) : (
                <>
                  <ShoppingBag className="w-3.5 h-3.5 text-[#E68A5C]" />
                  <span className="hidden sm:inline">Add</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>

    </article>
  );
};
