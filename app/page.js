import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import ProductCard from '@/components/ProductCard';

export const revalidate = 60;

export default async function Home() {
  const { data: categories } = await supabase
    .from('categories')
    .select('*')
    .order('sort_order');

  const { data: products } = await supabase
    .from('products')
    .select('*')
    .eq('is_active', true)
    .order('created_at', { ascending: false })
    .limit(8);

  return (
    <div>
      {/* Hero */}
      <section className="bg-maroon text-cream">
        <div className="mx-auto max-w-6xl px-4 py-24 md:py-36 text-center">
          <p className="text-gold uppercase tracking-[0.35em] text-xs">New season</p>
          <h1 className="mt-4 font-serif text-4xl md:text-6xl">Woven in Tradition</h1>
          <p className="mt-4 max-w-xl mx-auto text-cream/80">
            Dupattas, chunris and suits, made with care and rich in culture.
          </p>
          <Link
            href="/shop"
            className="inline-block mt-8 bg-gold text-maroon-dark px-8 py-3 uppercase tracking-widest text-sm hover:bg-cream transition"
          >
            Shop now
          </Link>
        </div>
      </section>

      {/* Categories */}
      <section className="mx-auto max-w-6xl px-4 mt-14">
        <h2 className="font-serif text-3xl text-maroon text-center">Shop by category</h2>
        <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-4">
          {(categories || []).map((c) => (
            <Link
              key={c.id}
              href={`/shop?category=${c.slug}`}
              className="relative aspect-[4/5] flex items-end justify-center bg-gold/15 border border-gold/30 hover:bg-gold/25 transition"
            >
              <span className="mb-6 font-serif text-xl text-maroon">{c.name}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* New arrivals */}
      <section className="mx-auto max-w-6xl px-4 mt-16">
        <h2 className="font-serif text-3xl text-maroon text-center">New arrivals</h2>
        {products && products.length > 0 ? (
          <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-x-4 gap-y-8">
            {products.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        ) : (
          <p className="mt-8 text-center text-ink/60">
            Our collection is coming soon.
          </p>
        )}
      </section>
    </div>
  );
}
