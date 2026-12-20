import { supabase } from '@/lib/supabase';
import ProductCard from '@/components/ProductCard';
import Link from 'next/link';

export const revalidate = 60;

export default async function Shop({ searchParams }) {
  const params = await searchParams;
  const slug = params?.category;

  const { data: categories } = await supabase
    .from('categories')
    .select('*')
    .order('sort_order');

  let query = supabase.from('products').select('*').eq('is_active', true);

  if (slug) {
    const current = (categories || []).find((c) => c.slug === slug);
    if (current) query = query.eq('category_id', current.id);
  }

  const { data: products } = await query.order('created_at', { ascending: false });

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="font-serif text-3xl text-maroon text-center">Shop</h1>

      <div className="mt-6 flex flex-wrap justify-center gap-2 text-sm">
        <Link
          href="/shop"
          className={`px-4 py-1 border ${!slug ? 'bg-maroon text-cream border-maroon' : 'border-gold/50'}`}
        >
          All
        </Link>
        {(categories || []).map((c) => (
          <Link
            key={c.id}
            href={`/shop?category=${c.slug}`}
            className={`px-4 py-1 border ${slug === c.slug ? 'bg-maroon text-cream border-maroon' : 'border-gold/50'}`}
          >
            {c.name}
          </Link>
        ))}
      </div>

      {products && products.length > 0 ? (
        <div className="mt-10 grid grid-cols-2 md:grid-cols-4 gap-x-4 gap-y-8">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      ) : (
        <p className="mt-10 text-center text-ink/60">No products here yet.</p>
      )}
    </div>
  );
}
