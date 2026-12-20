'use client';
import Link from 'next/link';
import { useCart, writeCart } from '@/lib/cart';
import { rs } from '@/lib/format';

export default function Cart() {
  const items = useCart();
  const set = (i, qty) => {
    const c = [...items];
    if (qty < 1) c.splice(i, 1); else c[i] = { ...c[i], qty: Math.min(qty, c[i].max || 99) };
    writeCart(c);
  };
  const sub = items.reduce((s, x) => s + x.price * x.qty, 0);

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="font-serif text-3xl text-maroon text-center">Your cart</h1>
      {items.length === 0 ? (
        <p className="mt-8 text-center text-ink/60">Your cart is empty. <Link href="/shop" className="underline text-maroon">Shop now</Link></p>
      ) : (
        <>
          <div className="mt-8 divide-y divide-gold/30">
            {items.map((x, i) => (
              <div key={i} className="py-4 flex gap-4 items-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {x.photo ? <img src={x.photo} alt="" className="w-16 h-20 object-cover" /> : <div className="w-16 h-20 bg-gold/10" />}
                <div className="flex-1">
                  <p className="font-serif">{x.name}</p>
                  <p className="text-sm text-ink/60">{[x.color, x.size].filter(Boolean).join(' · ')}</p>
                  <p className="text-maroon">{rs(x.price)}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button className="border border-gold/50 w-8 h-8" onClick={() => set(i, x.qty - 1)}>−</button>
                  <span className="w-6 text-center">{x.qty}</span>
                  <button className="border border-gold/50 w-8 h-8" onClick={() => set(i, x.qty + 1)}>+</button>
                </div>
              </div>
            ))}
          </div>
          <p className="mt-6 text-right text-lg">Subtotal: <b>{rs(sub)}</b></p>
          <p className="text-right text-sm text-ink/60">Delivery is added at checkout.</p>
          <Link href="/checkout" className="mt-6 block text-center bg-gold text-maroon-dark py-3 uppercase tracking-widest text-sm">Checkout</Link>
        </>
      )}
    </div>
  );
}
