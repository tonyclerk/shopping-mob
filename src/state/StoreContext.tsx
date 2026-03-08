import React, { createContext, PropsWithChildren, useContext, useMemo, useState } from 'react';
import { Product, products } from '../data/products';

type ThemeMode = "light" | "dark";

type CartItem = {
  product: Product;
  quantity: number;
};

type StoreState = {
  products: Product[];
  cart: CartItem[];
  addToCart: (product: Product) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  incrementQty: (productId: string) => void;
  decrementQty: (productId: string) => void;
  subtotal: number;
  theme: ThemeMode;
toggleTheme: () => void;
};

const StoreContext = createContext<StoreState | undefined>(undefined);

export function StoreProvider({ children }: PropsWithChildren) {
  const [theme, setTheme] = useState<ThemeMode>("light");
  const toggleTheme = () => setTheme((prev) => (prev === "light" ? "dark" : "light"));

  const [cart, setCart] = useState<CartItem[]>([]);

  const addToCart = (product: Product) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item,
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
  };

  const removeFromCart = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const clearCart = () => setCart([]);

  const incrementQty = (productId: string) => {
    setCart((prev) =>
      prev.map((item) =>
        item.product.id === productId ? { ...item, quantity: item.quantity + 1 } : item,
      ),
    );
  };

  const decrementQty = (productId: string) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.product.id === productId
            ? { ...item, quantity: Math.max(1, item.quantity - 1) }
            : item,
        )
        .filter((item) => item.quantity > 0),
    );
  };

  const subtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0),
    [cart],
  );

  return (
    <StoreContext.Provider
      value={{
        products,
        cart,
        addToCart,
        removeFromCart,
        clearCart,
        incrementQty,
        decrementQty,
        theme,
        toggleTheme,
        subtotal,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const context = useContext(StoreContext);
  if (!context) {
    throw new Error('useStore must be used within StoreProvider');
  }
  return context;
}
