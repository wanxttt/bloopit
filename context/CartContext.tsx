
"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import type { Product } from "@/data/products";

export interface CartItem {
  id: string;
  name: string;
  price: number;
  image: string;
  quantity: number;
}

interface CartContextType {
  items: CartItem[];
  itemCount: number;
  subtotal: number;
  addToCart: (item: Omit<CartItem, "quantity">) => void;
  increaseQuantity: (id: string) => void;
  decreaseQuantity: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  removeFromCart: (id: string) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  // Load products from PostgreSQL API
  useEffect(() => {
    let cancelled = false;

    async function loadProducts() {
      try {
        const response = await fetch("/api/products", {
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error("Failed to fetch products");
        }

        const data: Product[] = await response.json();

        if (!cancelled && Array.isArray(data)) {
          setProducts(data);
        }
      } catch (error) {
        console.error("Failed to load products:", error);
      }
    }

    loadProducts();

    return () => {
      cancelled = true;
    };
  }, []);

  // Load saved cart
  useEffect(() => {
    try {
      const savedCart = localStorage.getItem("bloopit-cart");

      if (savedCart) {
        const parsedCart: CartItem[] = JSON.parse(savedCart);

        if (Array.isArray(parsedCart)) {
          const validItems = parsedCart.filter(
            (item) =>
              typeof item.id === "string" &&
              typeof item.name === "string" &&
              typeof item.price === "number" &&
              typeof item.image === "string" &&
              Number.isInteger(item.quantity) &&
              item.quantity > 0
          );

          setItems(validItems);
        }
      }
    } catch (error) {
      console.error("Failed to load cart:", error);
    }

    setIsLoaded(true);
  }, []);

  // Save cart to localStorage
  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem("bloopit-cart", JSON.stringify(items));
    }
  }, [items, isLoaded]);

  const getProduct = (slug: string) =>
    products.find((product) => product.slug === slug);

  // Add product
  const addToCart = (item: Omit<CartItem, "quantity">) => {
    const product = getProduct(item.id);

    if (!product || !product.isActive || product.stock <= 0) {
      return;
    }

    setItems((currentItems) => {
      const existingItem = currentItems.find(
        (cartItem) => cartItem.id === item.id
      );

      const currentQuantity = existingItem?.quantity ?? 0;

      if (currentQuantity >= product.stock) {
        return currentItems;
      }

      if (existingItem) {
        return currentItems.map((cartItem) =>
          cartItem.id === item.id
            ? { ...cartItem, quantity: cartItem.quantity + 1 }
            : cartItem
        );
      }

      return [...currentItems, { ...item, quantity: 1 }];
    });
  };

  // Increase quantity
  const increaseQuantity = (id: string) => {
    const product = getProduct(id);

    if (!product || !product.isActive || product.stock <= 0) {
      return;
    }

    setItems((currentItems) =>
      currentItems.map((item) =>
        item.id === id && item.quantity < product.stock
          ? { ...item, quantity: item.quantity + 1 }
          : item
      )
    );
  };

  // Decrease quantity
  const decreaseQuantity = (id: string) => {
    setItems((currentItems) =>
      currentItems
        .map((item) =>
          item.id === id
            ? { ...item, quantity: item.quantity - 1 }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  // Update quantity
  const updateQuantity = (id: string, quantity: number) => {
    if (!Number.isInteger(quantity) || quantity <= 0) return;

    const product = getProduct(id);

    if (!product || !product.isActive || product.stock <= 0) {
      removeFromCart(id);
      return;
    }

    setItems((currentItems) =>
      currentItems.map((item) =>
        item.id === id
          ? { ...item, quantity: Math.min(quantity, product.stock) }
          : item
      )
    );
  };

  // Remove item
  const removeFromCart = (id: string) => {
    setItems((currentItems) =>
      currentItems.filter((item) => item.id !== id)
    );
  };

  // Clear cart
  const clearCart = () => {
    setItems([]);
  };

  const itemCount = items.reduce(
    (total, item) => total + item.quantity,
    0
  );

  const subtotal = items.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

  return (
    <CartContext.Provider
      value={{
        items,
        itemCount,
        subtotal,
        addToCart,
        increaseQuantity,
        decreaseQuantity,
        updateQuantity,
        removeFromCart,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error("useCart must be used inside CartProvider");
  }

  return context;
}
