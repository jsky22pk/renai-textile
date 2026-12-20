import { notFound } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { rs } from '@/lib/format';
import AddToCart from '@/components/AddToCart';

export const revalidate = 60;

export default async function ProductPage({ params }) {
  const { id } = await params;
  const { data: product } = await supabase.from('products').select('*').eq('id', id).maybeSingle();
  if (!product) notFound();
  const { data: s } = await supabase.from('settings').select('whatsapp_number').eq('id', 1).maybeSingle();
  const wa = s?.whatsapp_number
    ? `https://wa.me/${s.whatsapp_number.replace(/\D/g, '')}?text=${encodeURIComponent('Hello, I want to order: ' + product.name)}`
    : null;
  const soldOut = product.stock_count <= 0;

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 grid md:grid-cols-2 gap-10">
      <div className="space-y-3">
        {product.photos?.length > 0 ? (
          product.photos.map((src, i) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={i} src={src} alt={product.name} className="w-full" />
          ))
        ) : (
          <div className="aspect-[3/4] bg-gold/10 flex items-center justify-center text-gold/60 font-serif text-2xl">Renai</div>
        )}
      </div>
      <div>
        <h1 className="font-serif text-3xl text-maroon">{product.name}</h1>
        <p className="mt-2 text-2xl">{rs(product.price)}</p>
        {product.fabric_note && <p className="mt-4 text-ink/70">{product.fabric_note}</p>}
        {product.description && <p className="mt-3">{product.description}</p>}
        <p className={`mt-6 text-sm ${soldOut ? 'text-maroon' : 'text-green-700'}`}>
          {soldOut ? 'Sold out' : `In stock (${product.stock_count} left)`}
        </p>
        <AddToCart product={product} />
        {wa && (
          <a href={wa} target="_blank" rel="noreferrer" className="mt-3 block text-center border border-green-700 text-green-700 py-3 text-sm">
            Order on WhatsApp
          </a>
        )}
      </div>
    </div>
  );
}
