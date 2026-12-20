'use client';
import { useState } from 'react';
import Link from 'next/link';
import { addItem } from '@/lib/cart';

const sel = 'border border-gold/50 bg-white px-3 py-2 w-full';

export default function AddToCart({ product }) {
  const [color, setColor] = useState(product.colors?.[0] || '');
  const [size, setSize] = useState(product.sizes?.[0] || '');
  const [added, setAdded] = useState(false);
  const soldOut = product.stock_count <= 0;
  return (
    <div className="mt-6 space-y-3">
      {product.colors?.length > 0 && (
        <select className={sel} value={color} onChange={(e) => setColor(e.target.value)}>
          {product.colors.map((c) => <option key={c}>{c}</option>)}
        </select>
      )}
      {product.sizes?.length > 0 && (
        <select className={sel} value={size} onChange={(e) => setSize(e.target.value)}>
          {product.sizes.map((c) => <option key={c}>{c}</option>)}
        </select>
      )}
      <button
        disabled={soldOut}
        onClick={() => {
          addItem({ id: product.id, name: product.name, price: product.price, photo: product.photos?.[0] || null, color, size, qty: 1, max: product.stock_count });
          setAdded(true);
        }}
        className="w-full bg-gold text-maroon-dark py-3 uppercase tracking-widest text-sm disabled:opacity-50"
      >
        {soldOut ? 'Sold out' : 'Add to cart'}
      </button>
      {added && <Link href="/cart" className="block text-center text-maroon underline">Added. View cart</Link>}
    </div>
  );
}
