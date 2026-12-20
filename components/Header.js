import Link from 'next/link';

export default function Header() {
  return (
    <header className="sticky top-0 z-20 bg-cream/95 backdrop-blur border-b border-gold/30">
      <div className="mx-auto max-w-6xl px-4 py-3 flex items-center justify-between">
        <Link href="/" className="font-serif text-2xl tracking-wide text-maroon">
          Renai
          <span className="block text-[10px] uppercase tracking-[0.3em] text-gold -mt-1">Cultural Textile</span>
        </Link>
        <nav className="flex items-center gap-5 text-sm">
          <Link href="/shop" className="hover:text-maroon">Shop</Link>
          <Link href="/track" className="hover:text-maroon">Track order</Link>
          <Link href="/cart" className="hover:text-maroon">Cart</Link>
        </nav>
      </div>
    </header>
  );
}
