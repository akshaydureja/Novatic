import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ChevronRight, ArrowLeft, Layers, AlertCircle } from 'lucide-react';
import { Product, ProductCategory } from '../types';
import { getProducts, getCategories } from '../services/api';
import { ProductCard } from '../components/ProductCard';
import { SeoHelmet } from '../components/SeoHelmet';
import { decodeHtml } from '../utils/formatters';

interface CategoryPageProps {
  categories: ProductCategory[];
  onCategoriesLoaded?: (cats: ProductCategory[]) => void;
}

export const CategoryPage: React.FC<CategoryPageProps> = ({
  categories,
  onCategoriesLoaded,
}) => {
  const { slug } = useParams<{ slug: string }>();
  const [currentCategory, setCurrentCategory] = useState<ProductCategory | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function loadCategoryAndProducts() {
      try {
        setLoading(true);
        setError(null);

        let allCats = categories;
        if (allCats.length === 0) {
          allCats = await getCategories();
          if (onCategoriesLoaded) onCategoriesLoaded(allCats);
        }

        const matched = allCats.find((c) => c.slug.toLowerCase() === slug?.toLowerCase());
        if (!matched) {
          throw new Error(`Category "${slug}" could not be found.`);
        }

        if (isMounted) setCurrentCategory(matched);

        const prodRes = await getProducts({
          category: matched.id,
          perPage: 32,
        });

        if (isMounted) {
          setProducts(prodRes.products);
        }
      } catch (err) {
        console.error('Error loading category page:', err);
        if (isMounted) {
          setError(err instanceof Error ? err.message : 'Failed to load category.');
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    loadCategoryAndProducts();

    return () => {
      isMounted = false;
    };
  }, [slug, categories]);

  const catName = currentCategory ? decodeHtml(currentCategory.name) : 'Category';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      <SeoHelmet
        title={`${catName} – Multipurpose Storage & Home Organization`}
        description={`Explore our collection of ${catName} storage and organization furniture. Heavy duty rust-proof designs with free delivery across India.`}
        canonicalPath={`/category/${slug}`}
        breadcrumbs={[
          { name: 'Home', url: '/' },
          { name: 'Categories', url: '/shop' },
          { name: catName, url: `/category/${slug}` },
        ]}
        jsonLd={{
          '@type': 'CollectionPage',
          name: `${catName} – Storage Furniture Collection`,
          description: `Explore our collection of ${catName} storage and organization furniture. Heavy duty rust-proof designs with free delivery across India.`,
          url: `https://shop.novaticfurniture.com/category/${slug}`,
        }}
      />

      {/* Breadcrumbs */}
      <nav className="flex items-center gap-2 text-xs text-[#78716C]">
        <Link to="/" className="hover:text-[#2D2A26] transition-colors">
          Home
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link to="/shop" className="hover:text-[#2D2A26] transition-colors">
          Categories
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="font-semibold text-[#2D2A26]">{catName}</span>
      </nav>

      {/* Category Hero Banner */}
      <div className="bg-gradient-to-r from-[#FAF0E6] via-[#FAF9F6] to-[#F5EBE1] rounded-3xl p-6 sm:p-10 border border-[#E7E2D8] flex flex-col sm:flex-row items-center justify-between gap-6">
        <div className="space-y-3 max-w-xl text-center sm:text-left">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/80 border border-[#E0D5C7] text-xs font-bold text-[#C85A17]">
            <Layers className="w-3.5 h-3.5" />
            <span>Category Collection</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold text-[#22201D] font-serif">
            {catName}
          </h1>
          <p className="text-xs sm:text-sm text-[#615B53] leading-relaxed">
            High-utility {catName.toLowerCase()} solutions built for compact living and maximum organization. Heavy-duty build with free pan-India shipping.
          </p>
          <div className="text-xs font-semibold text-[#8C827A] pt-1">
            {products.length} Products Available
          </div>
        </div>

        {currentCategory?.image?.src && (
          <div className="w-36 h-36 sm:w-48 sm:h-48 rounded-2xl bg-white p-3 border border-[#E7E2D8] shadow-sm flex items-center justify-center flex-shrink-0">
            <img
              src={currentCategory.image.src}
              alt={catName}
              className="max-h-full max-w-full object-contain mix-blend-multiply"
            />
          </div>
        )}
      </div>

      {/* Error state */}
      {error && (
        <div className="bg-[#FEF2F2] border border-[#FECACA] rounded-2xl p-6 text-center space-y-3">
          <AlertCircle className="w-8 h-8 text-[#DC2626] mx-auto" />
          <h3 className="text-base font-bold text-[#991B1B]">Category Not Found</h3>
          <p className="text-xs text-[#B91C1C]">{error}</p>
          <Link
            to="/shop"
            className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-[#2D2A26] text-white text-xs font-bold"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Shop</span>
          </Link>
        </div>
      )}

      {/* Products Grid */}
      {loading ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              className="bg-white rounded-2xl border border-[#ECE7DE] p-4 h-80 animate-pulse space-y-3"
            >
              <div className="w-full aspect-square bg-[#F0EDE6] rounded-xl" />
              <div className="h-4 bg-[#F0EDE6] rounded w-3/4" />
              <div className="h-4 bg-[#F0EDE6] rounded w-1/2" />
            </div>
          ))}
        </div>
      ) : products.length === 0 && !error ? (
        <div className="py-16 text-center bg-white rounded-2xl border border-[#ECE7DE] p-6 space-y-3">
          <p className="text-sm font-semibold text-[#78716C]">
            No products currently listed under this category.
          </p>
          <Link
            to="/shop"
            className="inline-block px-5 py-2.5 rounded-xl bg-[#2D2A26] text-white text-xs font-bold"
          >
            Explore Other Categories
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {products.map((p, pIdx) => (
            <ProductCard key={`${p.id}-${pIdx}`} product={p} />
          ))}
        </div>
      )}
    </div>
  );
};
