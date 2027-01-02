"use client";

import { products } from "@/lib/products";
import Link from "next/link";
import { notFound, useParams, useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, Check, RefreshCw, ShieldCheck, Truck } from "lucide-react";
import LowStockLabel from "@/components/LowStockLabel";
import ProductGallery from "@/components/ProductGallery";
import ReturnsModal from "@/components/ReturnsModal";
import { getSupabaseClient, supabase } from "@/lib/supabaseClient";
import { SHIPPING_FEE } from "@/lib/config";
import { formatPrice } from "@/lib/formatPrice";
import { useBottomBarSpace } from "@/lib/useBottomBarSpace";
import { trackAddToCart, trackViewContent } from "@/lib/meta";

// Swatches too light for a white check mark
const LIGHT_SWATCHES = ["#ffffff", "#f0fdf4", "#f4c2cb"];

// Show how many pairs are left from this number down
const LOW_STOCK_MAX = 3;

export default function ProductPage() {
  const { id } = useParams();
  const router = useRouter();
  const product = products.find((p) => p.id === id);

  const isAccessory = product?.category === "accessories" || (product?.sizes && product.sizes.length === 0);

  const [selectedColor, setSelectedColor] = useState(product?.colors[0]);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [selectedSize, setSelectedSize] = useState<number | null>(null);
  const [isReturnsModalOpen, setIsReturnsModalOpen] = useState(false);
  const [stockMap, setStockMap] = useState<Record<number, number>>({});
  const [hasFetchedStock, setHasFetchedStock] = useState(false);

  const buyBarRef = useBottomBarSpace<HTMLDivElement>();

  const productId = product?.id;

  useEffect(() => {
    if (!product) return;
    if (typeof window !== "undefined") {
      window.ttq?.track("ViewContent", {
        content_type: "product",
        content_id: product.tiktokId ?? product.id,
        content_name: product.name,
        value: Number(product.price),
        currency: "EGP",
        contents: [
          {
            content_id: product.tiktokId ?? product.id,
            content_name: product.name,
            content_type: "product",
            quantity: 1,
            price: Number(product.price),
          },
        ],
      });
    }
    trackViewContent(product);
  }, [product]);

  useEffect(() => {
    if (!productId) return;
    async function fetchStock() {
      try {
        const client = getSupabaseClient() || supabase;
        if (!client) {
          console.warn("Supabase client unavailable. Falling back to treating all sizes as in-stock.");
          return;
        }

        const { data, error } = await client
          .from("inventory")
          .select("size, stock")
          .eq("product_id", productId);

        if (error) {
          console.error("Error response fetching inventory stock from Supabase:", error.message || error);
          return;
        }

        if (data && data.length > 0) {
          const map: Record<number, number> = {};
          data.forEach((row: { size: number; stock: number }) => {
            map[row.size] = row.stock;
          });
          setStockMap(map);
          setHasFetchedStock(true);
        }
      } catch (err: any) {
        console.error(
          "Exception caught fetching inventory stock from Supabase:",
          err?.message || err
        );
      }
    }

    fetchStock();
  }, [productId]);

  useEffect(() => {
    if (selectedSize !== null && stockMap[selectedSize] !== undefined && stockMap[selectedSize] <= 0) {
      setSelectedSize(null);
    }
  }, [stockMap, selectedSize]);

  if (!product) {
    notFound();
  }

  // Products flagged sizesFromInventory list every size that has an inventory row
  // (sold-out ones included, shown struck through); otherwise the hardcoded list.
  const inventorySizes = Object.keys(stockMap)
    .map(Number)
    .filter((size) => size > 0)
    .sort((a, b) => a - b);
  const sizes =
    product.sizesFromInventory && inventorySizes.length > 0 ? inventorySizes : product.sizes;

  // Once stock has loaded, a size with no inventory row counts as sold out, as in the orders API.
  const isSizeSoldOut = (size: number) => hasFetchedStock && !(stockMap[size] > 0);

  // Stock check: accessories track stock under size 0
  const isAllSizesOutOfStock = isAccessory
    ? hasFetchedStock && stockMap[0] !== undefined && stockMap[0] <= 0
    : hasFetchedStock &&
      sizes.length > 0 &&
      sizes.every(isSizeSoldOut);

  const isProductSoldOut = Boolean(product.soldOut) || isAllSizesOutOfStock;

  const isSelectedSizeOutOfStock =
    !isAccessory &&
    selectedSize !== null &&
    isSizeSoldOut(selectedSize);

  const isLowStock = (size: number) => stockMap[size] > 0 && stockMap[size] <= LOW_STOCK_MAX;
  let stockLabel: string | null = null;
  if (!isAccessory && !isProductSoldOut) {
    if (selectedSize === null) {
      if (sizes.some(isLowStock)) stockLabel = "Low stock - hurry!";
    } else if (isLowStock(selectedSize)) {
      const pairsLeft = stockMap[selectedSize];
      stockLabel = pairsLeft === 1 ? "Only 1 left" : `Only ${pairsLeft} left in this size`;
    }
  }

  const isBuyDisabled =
    isProductSoldOut ||
    (!isAccessory && (selectedSize === null || isSelectedSizeOutOfStock));

  // Same item in other colors, each on its own product page
  const colorVariants = product.colorGroup
    ? products.filter((p) => p.colorGroup === product.colorGroup)
    : [];
  const hasColorVariants = colorVariants.length > 1;

  const handleColorChange = (color: { name: string; hex: string }, index: number) => {
    setSelectedColor(color);
    if (product.images.length > index) {
      setSelectedImageIndex(index);
    }
  };

  const handleBuyNow = () => {
    if (isProductSoldOut) {
      alert("This product is sold out");
      return;
    }

    if (!isAccessory && (!selectedSize || isSelectedSizeOutOfStock)) {
      alert("Please select an available size");
      return;
    }

    if (typeof window !== "undefined") {
      window.ttq?.track("AddToCart", {
        content_type: "product",
        content_id: product.tiktokId ?? product.id,
        content_name: product.name,
        value: Number(product.price),
        currency: "EGP",
        contents: [
          {
            content_id: product.tiktokId ?? product.id,
            content_name: product.name,
            content_type: "product",
            quantity: 1,
            price: Number(product.price),
          },
        ],
      });
    }
    trackAddToCart(product, {
      size: isAccessory ? "One size" : selectedSize?.toString(),
      color: selectedColor?.name,
    });
    
    const checkoutParams = new URLSearchParams({
      productId: product.id,
      color: selectedColor?.name || "",
      size: isAccessory ? "One size" : (selectedSize?.toString() || ""),
    });
    
    router.push(`/checkout?${checkoutParams.toString()}`);
  };

  return (
    <div className="bg-white min-h-screen pt-3 lg:pt-8 pb-10 lg:pb-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link href="/" className="inline-flex items-center text-gray-500 hover:text-brand-green mb-3 lg:mb-8 text-sm lg:text-base transition-colors">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Home
        </Link>
        
        <div className="flex flex-col lg:flex-row gap-4 md:gap-12 lg:gap-24">
          {/* Image Gallery */}
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
            className="lg:w-1/2"
          >
            <ProductGallery
              images={product.images}
              name={product.name}
              activeImageIndex={selectedImageIndex}
              onActiveIndexChange={(idx) => {
                setSelectedImageIndex(idx);
                if (product.colors && product.colors[idx]) {
                  setSelectedColor(product.colors[idx]);
                }
              }}
            />
          </motion.div>

          {/* Product Info */}
          <div className="product-info lg:w-1/2 flex flex-col justify-center">
            <h1 className="font-display font-black text-xl leading-tight lg:text-4xl lg:leading-10 text-gray-900 mb-1 lg:mb-2">{product.name}</h1>
            <p className="text-lg lg:text-2xl font-medium text-gray-900 mb-3 lg:mb-6">
              {product.originalPrice && (
                <span className="text-gray-400 line-through mr-3">{formatPrice(product.originalPrice)}</span>
              )}
              {formatPrice(product.price)} EGP
            </p>
            
            {/* Color variants: each swatch links to that color's page */}
            {hasColorVariants && (
              <div className="mb-3 lg:mb-8 flex items-center justify-between gap-4 lg:block">
                <div className="flex gap-2 lg:justify-between items-center lg:mb-4">
                  <h3 className="font-bold text-gray-900">Color</h3>
                  <span className="text-sm text-gray-500">{product.colors[0].name}</span>
                </div>
                <div className="flex gap-3 lg:gap-4">
                  {colorVariants.map((variant) => {
                    const color = variant.colors[0];
                    const isCurrent = variant.id === product.id;

                    return (
                      <Link
                        key={variant.id}
                        href={`/product/${variant.id}`}
                        aria-label={color.name}
                        aria-current={isCurrent ? "page" : undefined}
                        className={`relative w-8 h-8 lg:w-12 lg:h-12 rounded-full border-2 transition-all flex items-center justify-center ${
                          isCurrent ? 'border-brand-green scale-110' : 'border-gray-200 hover:border-gray-400'
                        }`}
                        style={{ backgroundColor: color.hex }}
                      >
                        {isCurrent && (
                          <Check className={`w-4 h-4 lg:w-5 lg:h-5 ${LIGHT_SWATCHES.includes(color.hex.toLowerCase()) ? 'text-gray-900' : 'text-white'}`} />
                        )}
                      </Link>
                    );
                  })}
                </div>
              </div>
            )}

            <p className="text-gray-600 mb-5 lg:mb-8 leading-relaxed whitespace-pre-line">
              {product.description}
            </p>

            {/* Colors */}
            {!hasColorVariants && (
              <div className="mb-5 lg:mb-8 flex items-center justify-between gap-4 lg:block">
                <div className="flex gap-2 lg:justify-between items-center lg:mb-4">
                  <h3 className="font-bold text-gray-900">Color</h3>
                  <span className="text-sm text-gray-500">{selectedColor?.name}</span>
                </div>
                <div className="flex gap-3 lg:gap-4">
                  {product.colors.map((color, index) => (
                    <button
                      key={color.name}
                      disabled={isProductSoldOut}
                      onClick={() => handleColorChange(color, index)}
                      className={`relative w-8 h-8 lg:w-12 lg:h-12 rounded-full border-2 transition-all flex items-center justify-center ${
                        selectedColor?.name === color.name ? 'border-brand-green scale-110' : 'border-gray-200'
                      } ${isProductSoldOut ? 'opacity-50 cursor-not-allowed' : ''}`}
                      style={{ backgroundColor: color.hex }}
                      aria-label={`Select ${color.name}`}
                    >
                      {selectedColor?.name === color.name && (
                        <Check className={`w-4 h-4 lg:w-5 lg:h-5 ${LIGHT_SWATCHES.includes(color.hex.toLowerCase()) ? 'text-gray-900' : 'text-white'}`} />
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Sizes and Buy Now: a bar fixed to the bottom of the screen on phones, in the page on desktop */}
            <div
              ref={buyBarRef}
              data-buy-bar
              className="fixed inset-x-0 bottom-0 z-40 bg-white border-t border-gray-200 shadow-[0_-4px_16px_rgb(0_0_0/0.06)] px-4 pt-2.5 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:flex md:items-end md:gap-6 md:px-6 lg:static lg:z-auto lg:block lg:border-0 lg:shadow-none lg:p-0"
            >
              {isAccessory ? (
                <div className="mb-2.5 flex items-center justify-between md:mb-0 md:flex-1 lg:block lg:mb-10">
                  <div className="flex justify-between items-center lg:mb-4">
                    <h3 className="font-bold text-gray-900">Size</h3>
                  </div>
                  <div className="inline-flex items-center px-4 py-1.5 lg:py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-gray-800 font-medium text-sm">
                    One size fits all
                  </div>
                </div>
              ) : (
                <div className="mb-2.5 md:mb-0 md:flex-1 lg:mb-10">
                  <div className="flex justify-between items-center mb-2 lg:mb-3">
                    <h3 className="font-bold text-gray-900 text-sm lg:text-base">Size (EU)</h3>
                    <div className="lg:hidden">
                      <LowStockLabel text={stockLabel} />
                    </div>
                    <Link href="#" className="hidden lg:inline text-sm text-brand-green hover:underline">Size Guide</Link>
                  </div>
                  {/* Fixed height, so nothing moves when the label changes */}
                  <div className="hidden lg:block h-5 mb-3">
                    <LowStockLabel text={stockLabel} />
                  </div>
                  {/* Phones: one row for up to 7 sizes, otherwise rows of 5 */}
                  <div className={`grid gap-1.5 lg:gap-3 lg:grid-cols-5 ${sizes.length > 7 ? "grid-cols-5" : "grid-cols-7"}`}>
                    {sizes.map((size) => {
                      const isSizeOutOfStock = isProductSoldOut || isSizeSoldOut(size);
                      const isSelected = selectedSize === size;

                      return (
                        <button
                          key={size}
                          disabled={isSizeOutOfStock}
                          onClick={() => !isSizeOutOfStock && setSelectedSize(size)}
                          title={isSizeOutOfStock ? "Out of stock" : `Size ${size}`}
                          className={`relative h-11 lg:h-auto lg:py-3 rounded-xl border font-medium transition-all ${
                            isSizeOutOfStock
                              ? 'bg-gray-100 border-gray-200 text-gray-400 cursor-not-allowed line-through opacity-60'
                              : isSelected 
                                ? 'bg-brand-green border-brand-green text-white' 
                                : 'bg-white border-gray-200 text-gray-900 hover:border-gray-400'
                          }`}
                        >
                          {size}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {isProductSoldOut ? (
                <button 
                  disabled
                  className="w-full md:w-72 lg:w-full bg-gray-200 text-gray-400 py-2.5 lg:py-5 rounded-full font-bold text-lg cursor-not-allowed lg:mb-4"
                >
                  Sold Out
                </button>
              ) : (
                <button 
                  disabled={isBuyDisabled}
                  onClick={handleBuyNow}
                  className={`w-full md:w-72 lg:w-full py-2.5 lg:py-5 rounded-full font-bold text-lg transition-transform transform lg:mb-4 ${
                    isBuyDisabled
                      ? "bg-gray-200 text-gray-400 cursor-not-allowed shadow-none"
                      : "bg-brand-green hover:bg-brand-green-hover text-white hover:scale-[1.02] shadow-lg"
                  }`}
                >
                  {!isAccessory && selectedSize === null
                    ? "Select a Size"
                    : !isAccessory && isSelectedSizeOutOfStock
                    ? "Out of Stock"
                    : "Buy Now"}
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => setIsReturnsModalOpen(true)}
              className="w-full text-center text-sm font-semibold text-gray-500 hover:text-brand-green transition-colors mb-6 flex items-center justify-center gap-1.5"
            >
              <RefreshCw className="w-4 h-4 text-brand-green" />
              <span>Returns & Exchange Policy</span>
            </button>
            
            {/* Features */}
            <div className="grid grid-cols-2 gap-4 pt-6 border-t border-gray-100">
              <div className="flex items-center gap-3 text-sm text-gray-600">
                <div className="w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center text-brand-green">
                  <Truck className="w-5 h-5" />
                </div>
                <span>{SHIPPING_FEE} EGP shipping</span>
              </div>
              <div className="flex items-center gap-3 text-sm text-gray-600">
                <div className="w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center text-brand-green">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <span>Secure Checkout</span>
              </div>
            </div>
            
          </div>
        </div>
      </div>

      <ReturnsModal
        isOpen={isReturnsModalOpen}
        onClose={() => setIsReturnsModalOpen(false)}
      />
    </div>
  );
}
