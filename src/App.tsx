import React, { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ProductCategory } from './types';
import { getCategories } from './services/api';
import { CartProvider } from './context/CartContext';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { CartDrawer } from './components/CartDrawer';
import { QuickViewModal } from './components/QuickViewModal';
import { MobileBottomNav } from './components/MobileBottomNav';
import { Toast } from './components/Toast';
import { HomePage } from './pages/HomePage';
import { ShopPage } from './pages/ShopPage';
import { CategoryPage } from './pages/CategoryPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { CartPage } from './pages/CartPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { OrderResultPage } from './pages/OrderResultPage';

export default function App() {
  const [categories, setCategories] = useState<ProductCategory[]>([]);

  useEffect(() => {
    let isMounted = true;
    getCategories()
      .then((cats) => {
        if (isMounted) setCategories(cats);
      })
      .catch((err) => {
        console.warn('Initial categories fetch failed', err);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const handleCategoriesLoaded = (cats: ProductCategory[]) => {
    setCategories(cats);
  };

  return (
    <BrowserRouter>
      <CartProvider>
        <div className="min-h-screen flex flex-col bg-[#FAF9F6] text-[#242424]">
          {/* Global Sticky Header */}
          <Header categories={categories} />

          {/* Main Content Area */}
          <main id="main-content" className="flex-1 pb-16 md:pb-0">
            <Routes>
              <Route
                path="/"
                element={
                  <HomePage
                    categories={categories}
                    onCategoriesLoaded={handleCategoriesLoaded}
                  />
                }
              />
              <Route
                path="/shop"
                element={<ShopPage categories={categories} />}
              />
              <Route
                path="/category/:slug"
                element={
                  <CategoryPage
                    categories={categories}
                    onCategoriesLoaded={handleCategoriesLoaded}
                  />
                }
              />
              <Route
                path="/product/:id"
                element={<ProductDetailPage />}
              />
              <Route
                path="/cart"
                element={<CartPage />}
              />
              {/* Native In-App Checkout */}
              <Route
                path="/checkout"
                element={<CheckoutPage />}
              />
              {/* Order Result & PhonePe Callback Verification */}
              <Route
                path="/order-complete"
                element={<OrderResultPage />}
              />
              <Route
                path="/checkout/order-received/:id"
                element={<OrderResultPage />}
              />
              {/* Fallback route */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>

          {/* Server-Side Cart Drawer Slide-over */}
          <CartDrawer />

          {/* Quick View Modal */}
          <QuickViewModal />

          {/* Action Feedback Toast */}
          <Toast />

          {/* Mobile Sticky Bottom Nav Bar */}
          <MobileBottomNav />

          {/* Global Footer */}
          <Footer categories={categories} />
        </div>
      </CartProvider>
    </BrowserRouter>
  );
}
