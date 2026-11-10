import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, Grid, Search, ShoppingBag } from 'lucide-react';
import { useCart } from '../context/CartContext';

export const MobileBottomNav: React.FC = () => {
  const location = useLocation();
  const { totalItemsCount, openCart } = useCart();

  const isActive = (path: string) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  return (
    <nav
      aria-label="Mobile navigation bar"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#E7E2D8] px-2 py-1 shadow-lg"
    >
      <div className="flex items-center justify-around h-13 max-w-md mx-auto">
        
        {/* Home */}
        <Link
          to="/"
          className={`flex flex-col items-center justify-center w-16 h-12 rounded-xl transition-colors ${
            isActive('/') && !location.search
              ? 'text-[#C85A17] font-bold'
              : 'text-[#78716C] hover:text-[#2D2A26]'
          }`}
          aria-label="Home page"
        >
          <Home className="w-5 h-5" />
          <span className="text-[10px] mt-0.5 tracking-tight">Home</span>
        </Link>

        {/* Shop Catalog */}
        <Link
          to="/shop"
          className={`flex flex-col items-center justify-center w-16 h-12 rounded-xl transition-colors ${
            isActive('/shop') || isActive('/category')
              ? 'text-[#C85A17] font-bold'
              : 'text-[#78716C] hover:text-[#2D2A26]'
          }`}
          aria-label="Browse furniture catalog"
        >
          <Grid className="w-5 h-5" />
          <span className="text-[10px] mt-0.5 tracking-tight">Catalog</span>
        </Link>

        {/* Search */}
        <Link
          to="/shop"
          className="flex flex-col items-center justify-center w-16 h-12 rounded-xl text-[#78716C] hover:text-[#2D2A26] transition-colors"
          aria-label="Search furniture"
        >
          <Search className="w-5 h-5" />
          <span className="text-[10px] mt-0.5 tracking-tight">Search</span>
        </Link>

        {/* Cart */}
        <button
          type="button"
          onClick={openCart}
          className="relative flex flex-col items-center justify-center w-16 h-12 rounded-xl text-[#78716C] hover:text-[#2D2A26] transition-colors"
          aria-label={`Shopping Cart with ${totalItemsCount} items`}
        >
          <div className="relative">
            <ShoppingBag className="w-5 h-5" />
            {totalItemsCount > 0 && (
              <span className="absolute -top-1.5 -right-2 flex items-center justify-center min-w-4 h-4 px-1 text-[10px] font-extrabold text-white bg-[#C85A17] rounded-full shadow-sm">
                {totalItemsCount}
              </span>
            )}
          </div>
          <span className="text-[10px] mt-0.5 tracking-tight">Cart</span>
        </button>

      </div>
    </nav>
  );
};
