import Link from "next/link";
import Image from "next/image";
import { Product } from "@/lib/products";
import { formatPrice } from "@/lib/formatPrice";

interface ProductCardProps {
  product: Product;
  isSoldOut?: boolean;
}

export default function ProductCard({ product, isSoldOut }: ProductCardProps) {
  const effectiveSoldOut = isSoldOut !== undefined ? isSoldOut : Boolean(product.soldOut);

  return (
    <Link href={`/product/${product.id}`} className="group block">
      <div className="relative aspect-square bg-gray-100 rounded-2xl overflow-hidden mb-4">
        <div className="relative w-full h-full">
          <Image
            src={product.images[0]}
            alt={product.name}
            fill
            className="object-cover transition-transform duration-700 group-hover:scale-105"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
          />
          {/* Secondary image on hover (optional enhancement) */}
          {product.images[1] && (
            <Image
              src={product.images[1]}
              alt={`${product.name} alternate view`}
              fill
              className="object-cover transition-opacity duration-700 opacity-0 group-hover:opacity-100 absolute inset-0"
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
            />
          )}
        </div>
        
        <div className="absolute top-4 left-4 flex flex-col gap-2">
          {product.isNewArrival && (
            <span className="bg-white text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider text-gray-900 shadow-sm">
              New
            </span>
          )}
          {effectiveSoldOut && (
            <span className="bg-black text-white text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider shadow-sm">
              Sold Out
            </span>
          )}
        </div>
      </div>
      
      {/* Discounted prices are too wide to sit beside the name on mobile, so stack them */}
      <div className={`flex justify-between items-start ${product.originalPrice ? "flex-col gap-1 md:flex-row md:gap-2" : ""}`}>
        <div>
          <h3 className="font-bold text-gray-900 text-lg mb-1">{product.name}</h3>
          <p className="text-gray-500 text-sm">
            {product.colors.length === 1 ? "1 Color" : `${product.colors.length} Colors`}
          </p>
        </div>
        <p className="font-medium text-gray-900 text-right whitespace-nowrap">
          {product.originalPrice && (
            <span className="text-gray-400 line-through mr-2">{formatPrice(product.originalPrice)}</span>
          )}
          {formatPrice(product.price)} EGP
        </p>
      </div>
    </Link>
  );
}
