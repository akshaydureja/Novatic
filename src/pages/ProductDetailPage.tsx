import React, { useEffect, useState, useMemo } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ShoppingBag,
  ExternalLink,
  ChevronRight,
  ShieldCheck,
  Truck,
  RotateCcw,
  Check,
  Plus,
  Minus,
  ZoomIn,
  X,
  ChevronLeft,
  ArrowRight,
  AlertCircle,
  HelpCircle,
  Loader2,
} from 'lucide-react';
import { Product, ProductPrices } from '../types';
import { getProduct, getProducts } from '../services/api';
import { ProductCard } from '../components/ProductCard';
import { SeoHelmet } from '../components/SeoHelmet';
import { ProductDescriptionFormatted } from '../components/ProductDescriptionFormatted';
import { useCart } from '../context/CartContext';
import {
  decodeHtml,
  stripHtml,
  formatPrice,
  getDiscountPercentage,
  getProductUrl,
} from '../utils/formatters';

export const ProductDetailPage: React.FC = () => {
  const { id, slug } = useParams<{ id?: string; slug?: string }>();
  const productIdentifier = slug || id;
  const navigate = useNavigate();
  const { addItem } = useCart();

  const [product, setProduct] = useState<Product | null>(null);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [addError, setAddError] = useState<string | null>(null);

  // Gallery state
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [isZoomOpen, setIsZoomOpen] = useState(false);

  // Quantity state
  const [quantity, setQuantity] = useState(1);

  // Variation selection state: map of attribute_name -> term_slug_or_name
  const [selectedAttributes, setSelectedAttributes] = useState<Record<string, string>>({});
  const [variationDetails, setVariationDetails] = useState<
    Record<number, { is_in_stock: boolean; prices: ProductPrices }>
  >({});

  // Tab state for description
  const [activeTab, setActiveTab] = useState<'desc' | 'specs' | 'shipping'>('desc');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loadingVariations, setLoadingVariations] = useState(false);

  useEffect(() => {
    let isMounted = true;
    window.scrollTo({ top: 0, behavior: 'smooth' });

    async function loadData() {
      if (!productIdentifier) return;
      try {
        setLoading(true);
        setError(null);
        setSelectedImageIndex(0);
        setQuantity(1);

        const prod = await getProduct(productIdentifier);
        if (!isMounted) return;
        setProduct(prod);

        // If accessed via numeric ID or uncanonical slug, upgrade the browser address bar to the SEO slug
        if (prod.slug && typeof window !== 'undefined' && window.location.pathname !== `/product/${prod.slug}`) {
          window.history.replaceState(null, '', `/product/${prod.slug}`);
        }

        // Initialize default selected attributes from variations or first terms
        if (prod.attributes && prod.attributes.length > 0) {
          const initialAttr: Record<string, string> = {};
          prod.attributes.forEach((attr) => {
            const validTerms = attr.terms?.filter(
              (t) => !(t.name.toLowerCase() === 'size' && (!prod.variations || prod.variations.length === 0))
            );
            if (validTerms && validTerms.length > 0) {
              const attrKey = attr.taxonomy || attr.name.toLowerCase();
              initialAttr[attrKey] = validTerms[0].slug || validTerms[0].name;
            }
          });
          setSelectedAttributes(initialAttr);

          // If product has variations, fetch variation details in parallel
          if (prod.variations && prod.variations.length > 0) {
            Promise.all(
              prod.variations.map((v) =>
                getProduct(v.id)
                  .then((p) => ({ id: v.id, is_in_stock: p.is_in_stock, prices: p.prices }))
                  .catch(() => ({ id: v.id, is_in_stock: true, prices: prod.prices }))
              )
            ).then((details) => {
              if (!isMounted) return;
              const map: Record<number, { is_in_stock: boolean; prices: ProductPrices }> = {};
              details.forEach((d) => {
                map[d.id] = d;
              });
              setVariationDetails(map);

              // Auto-select first in-stock variation if default is out of stock
              const firstInStock = prod.variations?.find((v) => map[v.id]?.is_in_stock);
              if (firstInStock) {
                const inStockAttrs: Record<string, string> = {};
                firstInStock.attributes.forEach((a) => {
                  inStockAttrs[a.name.toLowerCase()] = a.value;
                  inStockAttrs[`pa_${a.name.toLowerCase()}`] = a.value;
                  inStockAttrs[a.name] = a.value;
                });
                setSelectedAttributes((prev) => ({ ...prev, ...inStockAttrs }));
              }
            });
          }
        }

        // Fetch related products from primary category
        if (prod.categories && prod.categories.length > 0) {
          const catId = prod.categories[0].id;
          getProducts({ category: catId, perPage: 5 })
            .then((res) => {
              if (isMounted) {
                // Filter out current product
                setRelatedProducts(res.products.filter((p) => p.id !== prod.id).slice(0, 4));
              }
            })
            .catch((e) => console.warn('Could not fetch related products', e));
        }
      } catch (err) {
        console.warn('Error loading product details:', err);
        if (isMounted) {
          setError(err instanceof Error ? err.message : 'Product could not be loaded.');
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    loadData();

    return () => {
      isMounted = false;
    };
  }, [productIdentifier]);

  // Find matched variation ID based on selected attributes
  const matchedVariation = useMemo(() => {
    if (!product || !product.variations || product.variations.length === 0) {
      return null;
    }

    return (
      product.variations.find((v) => {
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
      }) || product.variations[0]
    );
  }, [product, selectedAttributes]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 animate-pulse">
          <div className="lg:col-span-7 aspect-square bg-[#F0EDE6] rounded-3xl" />
          <div className="lg:col-span-5 space-y-4">
            <div className="h-4 bg-[#F0EDE6] rounded w-1/4" />
            <div className="h-8 bg-[#F0EDE6] rounded w-3/4" />
            <div className="h-6 bg-[#F0EDE6] rounded w-1/3" />
            <div className="h-24 bg-[#F0EDE6] rounded w-full" />
            <div className="h-12 bg-[#F0EDE6] rounded w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
        <SeoHelmet
          title="Product Not Available"
          description="This product could not be found in the Novatic Furniture catalog."
          noindex
        />
        <AlertCircle className="w-12 h-12 text-[#DC2626] mx-auto" />
        <h2 className="text-xl font-bold text-[#2D2A26]">Product Not Available</h2>
        <p className="text-sm text-[#78716C]">{error || 'Could not find this product.'}</p>
        <Link
          to="/shop"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-[#2D2A26] text-white font-bold text-sm"
        >
          <ArrowRight className="w-4 h-4 rotate-180" />
          <span>Back to Catalog</span>
        </Link>
      </div>
    );
  }

  const title = decodeHtml(product.name);
  const primaryCategory = product.categories?.[0];
  const images = product.images && product.images.length > 0 ? product.images : [];
  const currentImage = images[selectedImageIndex]?.src || '/assets/aistudio/novatic-emblem.png';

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


  const handleAddToCart = async (goToCheckout = false) => {
    setAddError(null);
    if (!isEffectiveInStock) {
      setAddError('This item or selected option is currently out of stock.');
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

      if (goToCheckout) {
        navigate('/checkout');
      }
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : 'Could not add this item to cart.';
      setAddError(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAttributeSelect = (taxonomyOrName: string, termSlugOrName: string) => {
    setSelectedAttributes((prev) => ({
      ...prev,
      [taxonomyOrName]: termSlugOrName,
    }));
  };

  const plainShortDesc = stripHtml(product.short_description);
  const plainFullDesc = stripHtml(product.description);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-14">
      <SeoHelmet
        title={`${title} – Buy Online | Novatic Furniture India`}
        description={
          plainShortDesc.slice(0, 155) ||
          `Buy ${title} online from Novatic Furniture. Heavy-duty build, rust-proof finish, with free doorstep delivery across India.`
        }
        image={product.images?.[0]?.src}
        canonicalPath={getProductUrl(product)}
        type="product"
        breadcrumbs={[
          { name: 'Home', url: '/' },
          { name: 'Shop', url: '/shop' },
          ...(primaryCategory
            ? [{ name: decodeHtml(primaryCategory.name), url: `/category/${primaryCategory.slug}` }]
            : []),
          { name: title, url: getProductUrl(product) },
        ]}
        jsonLd={{
          '@type': 'Product',
          name: title,
          image: product.images?.map((img) => img.src) || [],
          description: plainShortDesc || title,
          sku: product.sku || `NOV-${product.id}`,
          brand: {
            '@type': 'Brand',
            name: 'Novatic Furniture',
          },
          offers: {
            '@type': 'Offer',
            price: (Number(activePrices.price) / 100).toFixed(2),
            priceCurrency: 'INR',
            availability: isEffectiveInStock
              ? 'https://schema.org/InStock'
              : 'https://schema.org/OutOfStock',
            itemCondition: 'https://schema.org/NewCondition',
            url: `https://shop.novaticfurniture.com${getProductUrl(product)}`,
            seller: {
              '@type': 'Organization',
              name: 'Novatic Furniture',
            },
            shippingDetails: {
              '@type': 'OfferShippingDetails',
              shippingRate: {
                '@type': 'MonetaryAmount',
                value: 0,
                currency: 'INR',
              },
              shippingDestination: {
                '@type': 'DefinedRegion',
                addressCountry: 'IN',
              },
            },
          },
          ...(Number(product.average_rating) > 0 && product.review_count > 0
            ? {
                aggregateRating: {
                  '@type': 'AggregateRating',
                  ratingValue: product.average_rating,
                  reviewCount: String(product.review_count),
                },
              }
            : {}),
        }}
      />

      {/* Breadcrumbs */}
      <nav className="flex items-center gap-2 text-xs text-[#78716C] flex-wrap">
        <Link to="/" className="hover:text-[#2D2A26] transition-colors">
          Home
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link to="/shop" className="hover:text-[#2D2A26] transition-colors">
          Shop
        </Link>
        {primaryCategory && (
          <>
            <ChevronRight className="w-3.5 h-3.5" />
            <Link
              to={`/category/${primaryCategory.slug}`}
              className="hover:text-[#2D2A26] transition-colors"
            >
              {decodeHtml(primaryCategory.name)}
            </Link>
          </>
        )}
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="font-semibold text-[#2D2A26] truncate max-w-xs">{title}</span>
      </nav>

      {/* Product Hero: Gallery + Purchasing Details */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        
        {/* Left: Swipeable Gallery & Zoom Lightbox */}
        <div className="lg:col-span-7 space-y-4">
          <div className="relative aspect-square bg-white rounded-3xl border border-[#ECE7DE] p-4 sm:p-8 overflow-hidden group flex items-center justify-center">
            
            {/* Main Active Image */}
            <img
              src={currentImage}
              alt={title}
              className="w-full h-full object-contain mix-blend-multiply cursor-zoom-in"
              onClick={() => setIsZoomOpen(true)}
            />

            {/* Badges */}
            <div className="absolute top-4 left-4 flex flex-col gap-1.5 z-10">
              {discountPercent > 0 && product.is_in_stock && (
                <span className="px-3 py-1 rounded-full text-xs font-extrabold uppercase tracking-wide bg-[#DE6B35] text-white shadow-sm">
                  {discountPercent}% OFF
                </span>
              )}
              {!product.is_in_stock && (
                <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide bg-[#44403C] text-white shadow-sm">
                  Out of Stock
                </span>
              )}
            </div>

            {/* Zoom Trigger Button */}
            <button
              type="button"
              onClick={() => setIsZoomOpen(true)}
              className="absolute top-4 right-4 p-2.5 rounded-2xl bg-white/90 shadow-md text-[#2D2A26] hover:bg-white hover:scale-105 transition-all opacity-80 group-hover:opacity-100"
              title="Click to zoom image"
            >
              <ZoomIn className="w-4 h-4" />
            </button>

            {/* Gallery Navigation Arrows */}
            {images.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() =>
                    setSelectedImageIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1))
                  }
                  className="absolute left-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/90 shadow-md text-[#2D2A26] hover:bg-white transition-all opacity-0 group-hover:opacity-100 sm:opacity-70"
                  aria-label="Previous image"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setSelectedImageIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1))
                  }
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/90 shadow-md text-[#2D2A26] hover:bg-white transition-all opacity-0 group-hover:opacity-100 sm:opacity-70"
                  aria-label="Next image"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </>
            )}
          </div>

          {/* Thumbnail Strip */}
          {images.length > 1 && (
            <div className="flex items-center gap-3 overflow-x-auto pb-2 scrollbar-thin">
              {images.map((img, idx) => (
                <button
                  key={`${img.id ?? 'img'}-${idx}`}
                  type="button"
                  onClick={() => setSelectedImageIndex(idx)}
                  className={`relative w-18 h-18 sm:w-20 sm:h-20 rounded-2xl bg-white border p-2 flex-shrink-0 transition-all ${
                    selectedImageIndex === idx
                      ? 'border-[#C85A17] ring-2 ring-[#C85A17]/20 shadow-sm'
                      : 'border-[#ECE7DE] hover:border-[#DACFC0]'
                  }`}
                >
                  <img
                    src={img.src}
                    alt={decodeHtml(img.name || title)}
                    className="w-full h-full object-contain mix-blend-multiply"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Purchase Controls, Variations, Pricing */}
        <div className="lg:col-span-5 space-y-6">
          <div>
            {primaryCategory && (
              <Link
                to={`/category/${primaryCategory.slug}`}
                className="text-xs font-bold uppercase tracking-wider text-[#C85A17] hover:underline inline-block mb-1.5"
              >
                {decodeHtml(primaryCategory.name)}
              </Link>
            )}
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-[#22201D] font-serif leading-snug">
              {title}
            </h1>

            {/* In stock / Stock Status */}
            <div className="flex items-center gap-3 mt-3 flex-wrap">
              {isEffectiveInStock ? (
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#16A34A] bg-[#DCFCE7] px-2.5 py-1 rounded-full">
                  <Check className="w-3.5 h-3.5" />
                  In Stock &bull; Ready to Dispatch
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#991B1B] bg-[#FEE2E2] px-2.5 py-1 rounded-full">
                  <AlertCircle className="w-3.5 h-3.5" />
                  Selected Option Out of Stock
                </span>
              )}

              {loadingVariations && (
                <span className="text-xs text-[#A8A29E] inline-flex items-center gap-1">
                  <Loader2 className="w-3 h-3 animate-spin" />
                  Checking option availability...
                </span>
              )}

              {product.sku && (
                <span className="text-xs text-[#8C827A]">
                  SKU: <span className="font-mono">{decodeHtml(product.sku)}</span>
                </span>
              )}
            </div>
          </div>

          {/* Pricing Box */}
          <div className="p-4 sm:p-5 bg-white rounded-2xl border border-[#ECE7DE] space-y-2">
            <div className="flex items-baseline gap-3 flex-wrap">
              <span className="text-2xl sm:text-3xl font-black text-[#242424]">
                {priceFormatted}
              </span>
              {regularPriceFormatted && regularPriceFormatted !== priceFormatted && (
                <span className="text-base text-[#9E978E] line-through font-medium">
                  {regularPriceFormatted}
                </span>
              )}
              {discountPercent > 0 && (
                <span className="text-xs font-bold px-2 py-0.5 rounded-md bg-[#FAF0E6] text-[#C85A17]">
                  Save {discountPercent}%
                </span>
              )}
            </div>
            <p className="text-[11px] text-[#78716C]">
              Inclusive of all taxes &bull; <strong>Free Delivery across India</strong>
            </p>
          </div>

          {/* Short Description */}
          {plainShortDesc && (
            <p className="text-xs sm:text-sm text-[#57534E] leading-relaxed">
              {plainShortDesc}
            </p>
          )}

          {/* Variation Selectors */}
          {product.attributes && product.attributes.length > 0 && (
            <div className="space-y-4 pt-2 border-t border-[#E7E2D8]">
              {product.attributes.map((attr, attrIdx) => {
                const attrKey = attr.taxonomy || attr.name.toLowerCase();

                // Filter out invalid size terms if needed
                const terms = attr.terms?.filter(
                  (t) =>
                    !(
                      t.name.toLowerCase() === 'size' &&
                      (!product.variations || product.variations.length === 0)
                    )
                );

                if (!terms || terms.length === 0) return null;

                const currentSelectedVal = selectedAttributes[attrKey] || terms[0].slug;

                return (
                  <div key={`${attr.id || attr.name}-${attrIdx}`} className="space-y-2.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-[#2D2A26] uppercase tracking-wider">
                        {decodeHtml(attr.name)}:
                      </span>
                      <span className="font-semibold text-[#C85A17] capitalize">
                        {decodeHtml(
                          terms.find(
                            (t) =>
                              t.slug.toLowerCase() === currentSelectedVal?.toLowerCase() ||
                              t.name.toLowerCase() === currentSelectedVal?.toLowerCase()
                          )?.name || currentSelectedVal
                        )}
                      </span>
                    </div>

                    {/* Variation Pill Buttons */}
                    <div className="flex flex-wrap gap-2">
                      {terms.map((t, tIdx) => {
                        const isSelected =
                          currentSelectedVal?.toLowerCase() === t.slug.toLowerCase() ||
                          currentSelectedVal?.toLowerCase() === t.name.toLowerCase();

                        return (
                          <button
                            key={`${t.id || t.slug || t.name}-${tIdx}`}
                            type="button"
                            onClick={() => handleAttributeSelect(attrKey, t.slug || t.name)}
                            className={`px-4 py-2 rounded-xl text-xs font-semibold border transition-all ${
                              isSelected
                                ? 'border-[#C85A17] bg-[#FAF0E6] text-[#A3430A] ring-2 ring-[#C85A17]/25 font-bold shadow-xs'
                                : 'border-[#E7E2D8] bg-white text-[#44403C] hover:bg-[#FAF9F6]'
                            }`}
                          >
                            {decodeHtml(t.name)}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Quantity & Add to Cart Action */}
          <div className="space-y-3 pt-2">
            {/* Error banner if add to cart fails */}
            {addError && (
              <div className="p-3.5 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2 animate-in fade-in">
                <AlertCircle className="w-4 h-4 shrink-0 text-red-500" />
                <span>{addError}</span>
              </div>
            )}

            <div className="flex items-center gap-3">
              {/* Quantity Stepper */}
              <div className="flex items-center border border-[#E7E2D8] rounded-2xl bg-white p-1">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="p-2 text-[#78716C] hover:text-[#2D2A26] rounded-xl hover:bg-[#FAF9F6]"
                  aria-label="Decrease quantity"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-10 text-center text-sm font-bold text-[#2D2A26]">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                  className="p-2 text-[#78716C] hover:text-[#2D2A26] rounded-xl hover:bg-[#FAF9F6]"
                  aria-label="Increase quantity"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              {/* Add to Cart Button */}
              <button
                type="button"
                onClick={() => handleAddToCart(false)}
                disabled={!isEffectiveInStock || isSubmitting}
                className={`flex-1 py-3.5 px-6 rounded-2xl active:scale-[0.98] text-white font-bold text-sm sm:text-base flex items-center justify-center gap-2 shadow-lg transition-all ${
                  isEffectiveInStock
                    ? 'bg-[#C85A17] hover:bg-[#B34B0F] shadow-[#C85A17]/20'
                    : 'bg-[#78716C] text-[#E7E5E4] cursor-not-allowed opacity-75 shadow-none'
                }`}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>Adding to Cart...</span>
                  </>
                ) : isEffectiveInStock ? (
                  <>
                    <ShoppingBag className="w-5 h-5" />
                    <span>Add to Cart</span>
                  </>
                ) : (
                  <span>Selected Option Out of Stock</span>
                )}
              </button>
            </div>

            {/* Instant In-App Buy Now Button */}
            <button
              type="button"
              onClick={() => handleAddToCart(true)}
              disabled={!isEffectiveInStock || isSubmitting}
              className="w-full py-3.5 px-4 rounded-xl bg-[#2D2A26] hover:bg-[#1C1A18] text-white text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Preparing Order...</span>
                </>
              ) : (
                <>
                  <span>Buy Now</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </>
              )}
            </button>
          </div>

          {/* Delivery & Reassurance Pill */}
          <div className="bg-[#FAF9F6] rounded-2xl p-4 border border-[#ECE7DE] grid grid-cols-2 gap-3 text-xs text-[#57534E]">
            <div className="flex items-center gap-2">
              <Truck className="w-4 h-4 text-[#C85A17] flex-shrink-0" />
              <span>Free Delivery in 3-5 Days</span>
            </div>
            <div className="flex items-center gap-2">
              <RotateCcw className="w-4 h-4 text-[#16A34A] flex-shrink-0" />
              <span>7-Day Replacement</span>
            </div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#2563EB] flex-shrink-0" />
              <span>100% Genuine Quality</span>
            </div>
            <div className="flex items-center gap-2">
              <Check className="w-4 h-4 text-[#C85A17] flex-shrink-0" />
              <span>Rust-Proof Finish</span>
            </div>
          </div>

          {/* Quick WhatsApp Support & Bulk Order Link */}
          <a
            href={`https://wa.me/918076008913?text=${encodeURIComponent(`Hi Novatic Team! I am interested in "${decodeHtml(product.name)}" (ID: ${product.id}). Can I get support / bulk purchase pricing for this item?`)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between p-3.5 rounded-2xl bg-[#F0FDF4] border border-[#BBF7D0] hover:border-[#25D366] text-[#075E54] transition-all group shadow-2xs"
          >
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-[#25D366] text-white flex items-center justify-center shrink-0 shadow-xs">
                <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" xmlns="http://www.w3.org/2000/svg">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L0 24l6.335-1.662c1.746.953 3.71 1.456 5.711 1.456h.005c6.554 0 11.89-5.336 11.893-11.893a11.821 11.821 0 00-3.48-8.414z" />
                </svg>
              </div>
              <div className="text-left">
                <p className="text-xs font-bold text-[#075E54]">Have questions or need Bulk / Wholesale pricing?</p>
                <p className="text-[11px] text-[#16A34A]">Chat on WhatsApp with Novatic Support (+91 80760 08913)</p>
              </div>
            </div>
            <span className="text-xs font-extrabold text-[#16A34A] group-hover:translate-x-1 transition-transform">
              Ask &rarr;
            </span>
          </a>

          {/* Key Product Highlights (First 7-8 pointers with Read More) */}
          <div className="bg-white rounded-2xl p-4 sm:p-5 border border-[#ECE7DE] shadow-xs">
            <ProductDescriptionFormatted
              htmlDescription={product.description}
              shortDescription={product.short_description}
              initialLimit={7}
              titleBadge="Key Features & Highlights"
            />
          </div>

        </div>

      </div>

      {/* Description & Specs Tabs */}
      <div className="bg-white rounded-3xl border border-[#ECE7DE] p-6 sm:p-10 space-y-6">
        <div className="flex items-center gap-4 border-b border-[#ECE7DE] pb-4 overflow-x-auto">
          <button
            type="button"
            onClick={() => setActiveTab('desc')}
            className={`pb-2 text-sm font-bold transition-all relative ${
              activeTab === 'desc'
                ? 'text-[#C85A17] border-b-2 border-[#C85A17]'
                : 'text-[#78716C] hover:text-[#2D2A26]'
            }`}
          >
            Product Description
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('specs')}
            className={`pb-2 text-sm font-bold transition-all relative ${
              activeTab === 'specs'
                ? 'text-[#C85A17] border-b-2 border-[#C85A17]'
                : 'text-[#78716C] hover:text-[#2D2A26]'
            }`}
          >
            Specifications
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('shipping')}
            className={`pb-2 text-sm font-bold transition-all relative ${
              activeTab === 'shipping'
                ? 'text-[#C85A17] border-b-2 border-[#C85A17]'
                : 'text-[#78716C] hover:text-[#2D2A26]'
            }`}
          >
            Shipping &amp; Assembly
          </button>
        </div>

        {activeTab === 'desc' && (
          <div className="space-y-4">
            <ProductDescriptionFormatted
              htmlDescription={product.description}
              shortDescription={product.short_description}
              initialLimit={8}
              titleBadge="Full Specifications & Pointers"
            />
          </div>
        )}

        {activeTab === 'specs' && (
          <div className="space-y-3 text-xs sm:text-sm">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-3 bg-[#FAF9F6] rounded-xl flex justify-between">
                <span className="font-semibold text-[#78716C]">Brand</span>
                <span className="font-bold text-[#2D2A26]">Novatic Furniture</span>
              </div>
              {product.sku && (
                <div className="p-3 bg-[#FAF9F6] rounded-xl flex justify-between">
                  <span className="font-semibold text-[#78716C]">SKU / Model</span>
                  <span className="font-bold text-[#2D2A26]">{decodeHtml(product.sku)}</span>
                </div>
              )}
              {primaryCategory && (
                <div className="p-3 bg-[#FAF9F6] rounded-xl flex justify-between">
                  <span className="font-semibold text-[#78716C]">Category</span>
                  <span className="font-bold text-[#2D2A26]">
                    {decodeHtml(primaryCategory.name)}
                  </span>
                </div>
              )}
              <div className="p-3 bg-[#FAF9F6] rounded-xl flex justify-between">
                <span className="font-semibold text-[#78716C]">Country of Origin</span>
                <span className="font-bold text-[#2D2A26]">India</span>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'shipping' && (
          <div className="text-xs sm:text-sm text-[#57534E] space-y-3 leading-relaxed">
            <p>
              <strong>Fast Dispatch:</strong> Orders are dispatched within 24-48 business hours from our central warehouse.
            </p>
            <p>
              <strong>Doorstep Delivery:</strong> Delivered safely across all serviceable pin codes in India with trusted courier partners.
            </p>
            <p>
              <strong>Easy DIY Assembly:</strong> Designed for quick, hassle-free installation with clear instructions included.
            </p>
          </div>
        )}
      </div>

      {/* Related Products Section */}
      {relatedProducts.length > 0 && (
        <section className="space-y-6 pt-6">
          <div className="flex items-center justify-between">
            <h3 className="text-xl sm:text-2xl font-extrabold text-[#22201D] font-serif">
              Similar Storage Solutions
            </h3>
            {primaryCategory && (
              <Link
                to={`/category/${primaryCategory.slug}`}
                className="text-xs sm:text-sm font-bold text-[#C85A17] hover:underline"
              >
                View Category &rarr;
              </Link>
            )}
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {relatedProducts.map((p, pIdx) => (
              <ProductCard key={`${p.id}-${pIdx}`} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* Image Zoom Lightbox Modal */}
      {isZoomOpen && (
        <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4">
          <button
            type="button"
            onClick={() => setIsZoomOpen(false)}
            className="absolute top-6 right-6 p-3 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
            aria-label="Close zoomed view"
          >
            <X className="w-6 h-6" />
          </button>

          <div className="max-w-4xl max-h-[85vh] p-4 flex items-center justify-center">
            <img
              src={currentImage}
              alt={title}
              className="max-w-full max-h-[80vh] object-contain rounded-2xl"
            />
          </div>
        </div>
      )}

    </div>
  );
};
