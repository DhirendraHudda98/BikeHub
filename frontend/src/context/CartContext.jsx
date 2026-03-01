import React, { createContext, useContext, useState, useCallback } from 'react';
import { cart as cartAPI } from '../lib/api';
import { useAuth } from './AuthContext';

const CartContext = createContext();

export function CartProvider({ children }) {
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [itemCount, setItemCount] = useState(0);
  const { isAuthenticated } = useAuth();

  const fetchCart = useCallback(async () => {
    if (!isAuthenticated) return;
    try {
      const response = await cartAPI.get();
      setItems(response.items || []);
      setTotal(response.total || 0);
      setItemCount(response.itemCount || 0);
    } catch (error) {
      console.error('Failed to fetch cart:', error);
    }
  }, [isAuthenticated]);

  const addToCart = useCallback(async (bikeId, quantity = 1) => {
    await cartAPI.add(bikeId, quantity);
    await fetchCart();
  }, [fetchCart]);

  const updateCartItem = useCallback(async (cartItemId, quantity) => {
    await cartAPI.update(cartItemId, quantity);
    await fetchCart();
  }, [fetchCart]);

  const removeFromCart = useCallback(async (cartItemId) => {
    await cartAPI.remove(cartItemId);
    await fetchCart();
  }, [fetchCart]);

  const clearCart = useCallback(async () => {
    await cartAPI.clear();
    setItems([]);
    setTotal(0);
    setItemCount(0);
  }, []);

  return (
    <CartContext.Provider
      value={{ items, total, itemCount, fetchCart, addToCart, updateCartItem, removeFromCart, clearCart }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used within CartProvider');
  return context;
}
