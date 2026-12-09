"use client";

import { products } from "@/lib/products";
import ProductCard from "@/components/ProductCard";
import { useAllProductsStock } from "@/lib/useInventory";

const furSambas = products.filter((p) => p.id.startsWith("adidas-samba-og-mule-fur"));

export default function FurSambasPage() {
  const stockMap = useAllProductsStock();

  return (
    <section className="pt-6 md:pt-12 pb-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="font-display font-black text-4xl text-gray-900 tracking-tight">
            FUR SAMBAS
          </h1>
          <p className="text-gray-500 mt-2">
            Adidas Samba OG Mule with a cozy fur lining.
          </p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-8">
          {furSambas.map((product) => {
            const isSoldOut =
              Boolean(product.soldOut) ||
              (stockMap[product.id] !== undefined && stockMap[product.id] <= 0);
            return <ProductCard key={product.id} product={product} isSoldOut={isSoldOut} />;
          })}
        </div>
      </div>
    </section>
  );
}
