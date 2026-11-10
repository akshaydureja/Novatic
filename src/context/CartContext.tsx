import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { StoreCart, StoreCartItem, Product } from '../types';
import {
  getCart,
  addCartItem,
  updateCartItem,
  removeCartItem,
  selectShippingRate,
  clearStoreCart,
  resetStoredCartTokens,
} from '../services/api';

export interface AddItemParams {
  id: number;
  quantity?: number;
  variation?: Array<{ attribute: string; value: string }>;
  name?: string;
  variationId?: number;
}

interface CartContextType {
  cart: StoreCart | null;
  items: StoreCartItem[];
  isOpen: boolean;
  loading: boolean;
  actionInProgress: boolean;
  error: string | null;
  openCart: () => void;
  closeCart: () => void;
  toggleCart: () => void;
  addItem: (
    idOrParams: number | AddItemParams,
    quantity?: number,
    variation?: Array<{ attribute: string; value: string }>
  ) => Promise<void>;
  updateQuantity: (key: string, quantity: number) => Promise<void>;
  removeItem: (key: string) => Promise<void>;
  selectShipping: (packageId: number, rateId: string) => Promise<void>;
  clearCart: () => Promise<void>;
  refreshCart: () => Promise<void>;
  resetCart: () => void;
  totalItemsCount: number;
  subtotalMinor: number;
  currencySymbol: string;
  currencyMinorUnit: number;
  quickViewProduct: Product | null;
  openQuickView: (product: Product) => void;
  closeQuickView: () => void;
  toastMessage: string | null;
  clearToast: () => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [cart, setCart] = useState<StoreCart | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [actionInProgress, setActionInProgress] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((cur) => (cur === msg ? null : cur));
    }, 3500);
  };

  const clearToast = () => setToastMessage(null);

  // Initial cart load from Store API
  const refreshCart = useCallback(async () => {
    try {
      setError(null);
      const serverCart = await getCart();
      setCart(serverCart);
    } catch (err: unknown) {
      console.warn('Cart initialization error:', err);
      setError(err instanceof Error ? err.message : 'Unable to connect to cart server.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshCart();
  }, [refreshCart]);

  const openCart = () => setIsOpen(true);
  const closeCart = () => setIsOpen(false);
  const toggleCart = () => setIsOpen((prev) => !prev);

  const openQuickView = (product: Product) => setQuickViewProduct(product);
  const closeQuickView = () => setQuickViewProduct(null);

  const resetCart = () => {
    resetStoredCartTokens();
    setCart(null);
    refreshCart();
  };

  const addItem = async (
    idOrParams: number | AddItemParams,
    qty = 1,
    variation?: Array<{ attribute: string; value: string }>
  ) => {
    let productId: number;
    let finalQty = qty;
    let finalVariation = variation;
    let itemName = '';

    if (typeof idOrParams === 'object') {
      productId = idOrParams.variationId || idOrParams.id;
      finalQty = idOrParams.quantity && idOrParams.quantity > 0 ? idOrParams.quantity : 1;
      finalVariation = idOrParams.variationId ? undefined : idOrParams.variation;
      itemName = idOrParams.name || '';
    } else {
      productId = idOrParams;
    }

    try {
      setActionInProgress(true);
      setError(null);
      const updatedCart = await addCartItem(productId, finalQty, finalVariation);
      setCart(updatedCart);
      showToast(itemName ? `Added "${itemName}" to your cart` : 'Item added to your cart');
      openCart();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to add item to cart';
      setError(msg);
      showToast(msg);
      throw err;
    } finally {
      setActionInProgress(false);
    }
  };

  const updateQuantity = async (key: string, quantity: number) => {
    if (quantity <= 0) {
      await removeItem(key);
      return;
    }

    try {
      setActionInProgress(true);
      setError(null);
      const updatedCart = await updateCartItem(key, quantity);
      setCart(updatedCart);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to update quantity';
      setError(msg);
      showToast(msg);
    } finally {
      setActionInProgress(false);
    }
  };

  const removeItem = async (key: string) => {
    try {
      setActionInProgress(true);
      setError(null);
      const updatedCart = await removeCartItem(key);
      setCart(updatedCart);
      showToast('Item removed from cart');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to remove item';
      setError(msg);
      showToast(msg);
    } finally {
      setActionInProgress(false);
    }
  };

  const selectShipping = async (packageId: number, rateId: string) => {
    try {
      setActionInProgress(true);
      setError(null);
      const updatedCart = await selectShippingRate(packageId, rateId);
      setCart(updatedCart);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to select shipping';
      setError(msg);
      showToast(msg);
    } finally {
      setActionInProgress(false);
    }
  };

  const clearCart = async () => {
    try {
      setActionInProgress(true);
      setError(null);
      const emptyCart = await clearStoreCart();
      setCart(emptyCart);
    } catch (err: unknown) {
      console.warn('Clear cart error:', err);
      // Soft fallback
      resetCart();
    } finally {
      setActionInProgress(false);
    }
  };

  const items = cart?.items || [];
  const totalItemsCount = cart?.items_count ?? items.reduce((sum, it) => sum + it.quantity, 0);
  const subtotalMinor = Number(cart?.totals?.total_price) || 0;
  const currencySymbol = cart?.totals?.currency_symbol || '₹';
  const currencyMinorUnit = cart?.totals?.currency_minor_unit ?? 2;

  return (
    <CartContext.Provider
      value={{
        cart,
        items,
        isOpen,
        loading,
        actionInProgress,
        error,
        openCart,
        closeCart,
        toggleCart,
        addItem,
        updateQuantity,
        removeItem,
        selectShipping,
        clearCart,
        refreshCart,
        resetCart,
        totalItemsCount,
        subtotalMinor,
        currencySymbol,
        currencyMinorUnit,
        quickViewProduct,
        openQuickView,
        closeQuickView,
        toastMessage,
        clearToast,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
