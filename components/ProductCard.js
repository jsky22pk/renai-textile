import Link from 'next/link';
import { rs } from '@/lib/format';

export default function ProductCard({ product }) {
  const photo = product.photos && product.photos[0];
  const soldOut = product.stock_count <= 0;

  return (
    <Link href={`/product/${product.id}`} className="group block">
      <div className="relative aspect-[3/4] overflow-hidden rounded-sm bg-gold/10">
        {photo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={photo}
            alt={product.name}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="h-full w-full flex items-center justify-center text-gold/60 font-serif">
            Renai
          </div>
        )}
        {soldOut && (
          <span className="absolute top-2 left-2 bg-maroon text-cream text-xs px-2 py-1">
            Sold out
          </span>
        )}
      </div>
      <h3 className="mt-3 font-serif text-lg leading-tight">{product.name}</h3>
      <p className="text-maroon">{rs(product.price)}</p>
    </Link>
  );
}
