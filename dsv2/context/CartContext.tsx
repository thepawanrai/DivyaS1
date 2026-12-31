import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { DIGITAL_PRODUCTS, type DigitalProduct } from '../data/siteData';

export interface CartStoredItem {
  slug: string;
  quantity: number;
}

export interface CartLineItem {
  product: DigitalProduct;
  quantity: number;
  lineTotal: number;
}

interface CartContextValue {
  items: CartLineItem[];
  itemCount: number;
  subtotal: number;
  isCartOpen: boolean;
  isCheckoutOpen: boolean;
  checkoutItems: CartLineItem[];
  checkoutSource: 'cart' | 'express';
  addItem: (slug: string, quantity?: number, openDrawer?: boolean) => void;
  addItemToCheckout: (slug: string) => void;
  updateQuantity: (slug: string, quantity: number) => void;
  removeItem: (slug: string) => void;
  clearCart: () => void;
  openCart: () => void;
  closeCart: () => void;
  openCartCheckout: () => void;
  openExpressCheckout: (slug: string, quantity?: number) => void;
  closeCheckout: () => void;
}

const CART_STORAGE_KEY = 'ds-digital-cart-v1';
const MAX_QTY_PER_ITEM = 20;

const PRODUCT_BY_SLUG = new Map<string, DigitalProduct>(
  DIGITAL_PRODUCTS.map((product) => [product.slug, product]),
);

function loadStoredCart(): CartStoredItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const clean: CartStoredItem[] = [];
    const seen = new Set<string>();
    for (const entry of parsed) {
      if (!entry || typeof entry !== 'object') continue;
      const rec = entry as Record<string, unknown>;
      const slug = typeof rec.slug === 'string' ? rec.slug : '';
      if (!PRODUCT_BY_SLUG.has(slug) || seen.has(slug)) continue;
      const rawQty = Number(rec.quantity);
      const quantity = Number.isInteger(rawQty)
        ? Math.min(MAX_QTY_PER_ITEM, Math.max(1, rawQty))
        : 1;
      seen.add(slug);
      clean.push({ slug, quantity });
    }
    return clean;
  } catch {
    return [];
  }
}

const CartContext = createContext<CartContextValue | null>(null);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [storedItems, setStoredItems] = useState<CartStoredItem[]>(loadStoredCart);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [checkoutSource, setCheckoutSource] = useState<'cart' | 'express'>('cart');
  const [expressItems, setExpressItems] = useState<CartStoredItem[]>([]);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(storedItems));
    } catch {
      // ignore storage errors
    }
  }, [storedItems]);

  const toLineItems = useCallback((list: CartStoredItem[]): CartLineItem[] => {
    const lines: CartLineItem[] = [];
    for (const entry of list) {
      const product = PRODUCT_BY_SLUG.get(entry.slug);
      if (!product) continue;
      lines.push({
        product,
        quantity: entry.quantity,
        lineTotal: product.price * entry.quantity,
      });
    }
    return lines;
  }, []);

  const items = useMemo(() => toLineItems(storedItems), [storedItems, toLineItems]);
  const checkoutItems = useMemo(
    () => (checkoutSource === 'express' ? toLineItems(expressItems) : items),
    [checkoutSource, expressItems, items, toLineItems],
  );

  const itemCount = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items],
  );

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.lineTotal, 0),
    [items],
  );

  const addItem = useCallback((slug: string, quantity = 1, openDrawer = true) => {
    if (!PRODUCT_BY_SLUG.has(slug)) return;
    const safeQty = Math.min(MAX_QTY_PER_ITEM, Math.max(1, Math.round(quantity)));
    setStoredItems((prev) => {
      const existing = prev.find((item) => item.slug === slug);
      if (existing) {
        return prev.map((item) =>
          item.slug === slug
            ? { ...item, quantity: Math.min(MAX_QTY_PER_ITEM, item.quantity + safeQty) }
            : item,
        );
      }
      return [...prev, { slug, quantity: safeQty }];
    });
    if (openDrawer) {
      setIsCheckoutOpen(false);
      setIsCartOpen(true);
    }
  }, []);

  const addItemToCheckout = useCallback(
    (slug: string) => {
      if (!PRODUCT_BY_SLUG.has(slug)) return;
      const updateList = (prev: CartStoredItem[]): CartStoredItem[] => {
        const existing = prev.find((item) => item.slug === slug);
        if (existing) {
          return prev.map((item) =>
            item.slug === slug
              ? { ...item, quantity: Math.min(MAX_QTY_PER_ITEM, item.quantity + 1) }
              : item,
          );
        }
        return [...prev, { slug, quantity: 1 }];
      };
      if (checkoutSource === 'express') {
        setExpressItems(updateList);
      } else {
        setStoredItems(updateList);
      }
    },
    [checkoutSource],
  );

  const updateQuantity = useCallback((slug: string, quantity: number) => {
    if (quantity <= 0) {
      setStoredItems((prev) => prev.filter((item) => item.slug !== slug));
      return;
    }
    const safeQty = Math.min(MAX_QTY_PER_ITEM, Math.max(1, Math.round(quantity)));
    setStoredItems((prev) =>
      prev.map((item) => (item.slug === slug ? { ...item, quantity: safeQty } : item)),
    );
  }, []);

  const removeItem = useCallback((slug: string) => {
    setStoredItems((prev) => prev.filter((item) => item.slug !== slug));
  }, []);

  const clearCart = useCallback(() => {
    setStoredItems([]);
  }, []);

  const openCart = useCallback(() => {
    setIsCheckoutOpen(false);
    setIsCartOpen(true);
  }, []);

  const closeCart = useCallback(() => {
    setIsCartOpen(false);
  }, []);

  const openCartCheckout = useCallback(() => {
    setCheckoutSource('cart');
    setIsCartOpen(false);
    setIsCheckoutOpen(true);
  }, []);

  const openExpressCheckout = useCallback((slug: string, quantity = 1) => {
    if (!PRODUCT_BY_SLUG.has(slug)) return;
    const safeQty = Math.min(MAX_QTY_PER_ITEM, Math.max(1, Math.round(quantity)));
    setExpressItems([{ slug, quantity: safeQty }]);
    setCheckoutSource('express');
    setIsCartOpen(false);
    setIsCheckoutOpen(true);
  }, []);

  const closeCheckout = useCallback(() => {
    setIsCheckoutOpen(false);
  }, []);

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      itemCount,
      subtotal,
      isCartOpen,
      isCheckoutOpen,
      checkoutItems,
      checkoutSource,
      addItem,
      addItemToCheckout,
      updateQuantity,
      removeItem,
      clearCart,
      openCart,
      closeCart,
      openCartCheckout,
      openExpressCheckout,
      closeCheckout,
    }),
    [
      items,
      itemCount,
      subtotal,
      isCartOpen,
      isCheckoutOpen,
      checkoutItems,
      checkoutSource,
      addItem,
      addItemToCheckout,
      updateQuantity,
      removeItem,
      clearCart,
      openCart,
      closeCart,
      openCartCheckout,
      openExpressCheckout,
      closeCheckout,
    ],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used within CartProvider');
  }
  return ctx;
}
