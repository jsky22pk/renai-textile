'use client';
import { useEffect, useState } from 'react';
const KEY = 'renai_cart';
export function readCart() { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; } }
export function writeCart(items) { localStorage.setItem(KEY, JSON.stringify(items)); window.dispatchEvent(new Event('cart')); }
export function useCart() {
  const [items, setItems] = useState([]);
  useEffect(() => {
    const f = () => setItems(readCart());
    f(); window.addEventListener('cart', f);
    return () => window.removeEventListener('cart', f);
  }, []);
  return items;
}
export function addItem(item) {
  const c = readCart();
  const i = c.findIndex((x) => x.id === item.id && x.color === item.color && x.size === item.size);
  if (i >= 0) c[i].qty += item.qty; else c.push(item);
  writeCart(c);
}
