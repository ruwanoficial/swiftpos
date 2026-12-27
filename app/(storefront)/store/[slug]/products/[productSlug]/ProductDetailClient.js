"use client";
import { Package as UiPackage, Lock as UiLock, Truck as UiTruck, Undo2 as UiUndo2, MessageCircle as UiMessageCircle } from "lucide-react";


import { useState } from "react";
import Link from "next/link";
import { useStorefrontCart } from "@/lib/store/storefront-cart-store";
import { formatCurrency } from "@/lib/utils/format";
import StorefrontProductCard from "@/components/storefront/ProductCard";

export default function ProductDetailClient({ product, images, primaryImage, slug, relatedProducts = [] }) {
  const [activeImage, setActiveImage] = useState(primaryImage ?? images[0]);
  const [selectedVariant, setSelectedVariant] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const [activeTab, setActiveTab] = useState("description");
  const { addItem, openCart } = useStorefrontCart();

  const price = selectedVariant?.selling_price ?? product.selling_price;
  const comparePrice = selectedVariant?.compare_at_price ?? product.compare_at_price;
  const stock = selectedVariant?.stock_quantity ?? product.stock_quantity;
  const outOfStock = product.track_stock && stock <= 0;
  const onSale = comparePrice > price;
  const discount = onSale ? Math.round((1 - price / comparePrice) * 100) : 0;

  function handleAddToCart() {
    if (outOfStock) return;
    for (let i = 0; i < quantity; i++) addItem(product, selectedVariant);
    setAdded(true);
    setTimeout(() => { setAdded(false); openCart(); }, 800);
  }

  return (
    <div style={{ backgroundColor: "var(--sf-bg)" }}>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 pb-28 md:pb-8">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-xs mb-8" style={{ color: "var(--sf-text-muted)" }}>
          <Link href={`/store/${slug}`} className="hover:opacity-70 transition-opacity">Home</Link>
          <span>/</span>
          <Link href={`/store/${slug}/products`} className="hover:opacity-70 transition-opacity">Products</Link>
          {product.categories && (
            <>
              <span>/</span>
              <Link href={`/store/${slug}/category/${product.categories.slug}`} className="hover:opacity-70 transition-opacity">
                {product.categories.name}
              </Link>
            </>
          )}
          <span>/</span>
          <span className="font-medium truncate max-w-[200px]" style={{ color: "var(--sf-text)" }}>{product.name}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* ── Images ── */}
          <div className="flex flex-col gap-3">
            {/* Main image */}
            <div className="relative aspect-square rounded-3xl overflow-hidden"
              style={{ backgroundColor: "var(--sf-bg-soft)" }}>
              {activeImage ? (
                <img src={activeImage.url} alt={activeImage.alt_text ?? product.name}
                  className="w-full h-full object-cover transition-transform duration-500 hover:scale-105" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-7xl opacity-20"><UiPackage aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/></div>
              )}

              {/* Sale badge */}
              {onSale && (
                <div className="absolute top-4 left-4 px-3 py-1 rounded-full text-sm font-bold text-white bg-red-500 shadow-lg">
                  -{discount}% OFF
                </div>
              )}

              {/* Out of stock overlay */}
              {outOfStock && (
                <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                  <span className="bg-white text-gray-800 font-bold text-sm px-4 py-2 rounded-full">Sold Out</span>
                </div>
              )}
            </div>

            {/* Thumbnails */}
            {images.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-1">
                {images.map((img) => (
                  <button key={img.url} onClick={() => setActiveImage(img)}
                    className="w-18 h-18 rounded-2xl overflow-hidden shrink-0 transition-all"
                    style={{
                      width: "72px", height: "72px",
                      border: `2px solid ${activeImage?.url === img.url ? "var(--sf-primary)" : "var(--sf-border)"}`,
                      opacity: activeImage?.url === img.url ? 1 : 0.6,
                    }}>
                    <img src={img.url} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}

            {/* Social share */}
            <div className="flex items-center gap-3 pt-2">
              <span className="text-xs font-medium" style={{ color: "var(--sf-text-muted)" }}>Share:</span>
              <a href={`https://wa.me/?text=${encodeURIComponent(`Check out ${product.name} - ${typeof window !== "undefined" ? window.location.href : ""}`)}`}
                target="_blank" rel="noopener noreferrer"
                className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-xl font-medium transition-all hover:scale-105"
                style={{ backgroundColor: "var(--sf-bg-soft)", color: "var(--sf-text-muted)" }}>
                <svg className="w-3.5 h-3.5 text-[#25D366]" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                </svg>
                WhatsApp
              </a>
            </div>
          </div>

          {/* ── Product info ── */}
          <div className="flex flex-col gap-5">
            {/* Category */}
            {product.categories && (
              <Link href={`/store/${slug}/category/${product.categories.slug}`}
                className="text-xs font-bold uppercase tracking-widest w-fit px-3 py-1.5 rounded-full transition-opacity hover:opacity-70"
                style={{ backgroundColor: "var(--sf-primary-light)", color: "var(--sf-primary)" }}>
                {product.categories.name}
              </Link>
            )}

            {/* Title */}
            <h1 className="text-3xl font-bold leading-tight" style={{ color: "var(--sf-text)" }}>
              {product.name}
            </h1>

            {/* Price */}
            <div className="flex items-baseline gap-3 flex-wrap">
              <span className="text-4xl font-bold" style={{ color: "var(--sf-primary)" }}>
                {formatCurrency(price)}
              </span>
              {onSale && (
                <>
                  <span className="text-xl line-through" style={{ color: "var(--sf-text-muted)" }}>
                    {formatCurrency(comparePrice)}
                  </span>
                  <span className="text-sm font-bold px-2.5 py-1 rounded-full bg-red-100 text-red-600">
                    Save {formatCurrency(comparePrice - price)}
                  </span>
                </>
              )}
            </div>

            {/* Stock status */}
            <div className="flex items-center gap-2">
              {outOfStock ? (
                <span className="inline-flex items-center gap-2 text-sm font-semibold text-red-600 px-3 py-1.5 bg-red-50 rounded-full">
                  <span className="w-2 h-2 rounded-full bg-red-500" /> Out of stock
                </span>
              ) : product.track_stock && stock <= 10 ? (
                <span className="inline-flex items-center gap-2 text-sm font-semibold text-orange-600 px-3 py-1.5 bg-orange-50 rounded-full">
                  <span className="w-2 h-2 rounded-full bg-orange-500" /> Only {stock} left — order soon!
                </span>
              ) : (
                <span className="inline-flex items-center gap-2 text-sm font-semibold px-3 py-1.5 rounded-full"
                  style={{ backgroundColor: "var(--sf-primary-light)", color: "var(--sf-primary)" }}>
                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: "var(--sf-primary)" }} /> In stock
                </span>
              )}
            </div>

            {/* Variants */}
            {product.product_variants?.length > 0 && (
              <div>
                <p className="text-sm font-bold mb-3" style={{ color: "var(--sf-text)" }}>
                  Select Option
                  {selectedVariant && <span className="ml-2 font-normal" style={{ color: "var(--sf-text-muted)" }}>— {selectedVariant.name}</span>}
                </p>
                <div className="flex flex-wrap gap-2">
                  {product.product_variants.map((v) => {
                    const isSelected = selectedVariant?.id === v.id;
                    return (
                      <button key={v.id} onClick={() => setSelectedVariant(isSelected ? null : v)}
                        className="px-4 py-2.5 rounded-xl text-sm font-semibold transition-all hover:scale-105"
                        style={{
                          backgroundColor: isSelected ? "var(--sf-primary)" : "var(--sf-bg-soft)",
                          color: isSelected ? "var(--sf-text-on-primary)" : "var(--sf-text)",
                          border: `2px solid ${isSelected ? "var(--sf-primary)" : "var(--sf-border)"}`,
                        }}>
                        {v.name}
                        {v.selling_price !== product.selling_price && (
                          <span className="ml-1.5 text-xs opacity-80">({formatCurrency(v.selling_price)})</span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Quantity */}
            <div>
              <p className="text-sm font-bold mb-3" style={{ color: "var(--sf-text)" }}>Quantity</p>
              <div className="flex items-center gap-3">
                <div className="flex items-center rounded-2xl overflow-hidden"
                  style={{ border: "2px solid var(--sf-border)", backgroundColor: "var(--sf-bg-card)" }}>
                  <button onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="w-12 h-12 flex items-center justify-center text-xl font-bold transition-colors hover:opacity-70"
                    style={{ color: "var(--sf-text)" }}>−</button>
                  <span className="w-12 text-center text-lg font-bold" style={{ color: "var(--sf-text)" }}>
                    {quantity}
                  </span>
                  <button onClick={() => setQuantity(Math.min(quantity + 1, stock || 99))}
                    className="w-12 h-12 flex items-center justify-center text-xl font-bold transition-colors hover:opacity-70"
                    style={{ color: "var(--sf-text)" }}>+</button>
                </div>
                <span className="text-sm" style={{ color: "var(--sf-text-muted)" }}>
                  {formatCurrency(price * quantity)} total
                </span>
              </div>
            </div>

            {/* Add to cart */}
            <div className="flex flex-col gap-3 pt-1">
              <button onClick={handleAddToCart} disabled={outOfStock}
                className="w-full py-4 rounded-2xl font-bold text-base transition-all hover:shadow-xl hover:scale-[1.01] disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:scale-100 disabled:hover:shadow-none"
                style={{
                  backgroundColor: added ? "var(--sf-primary-light)" : "var(--sf-primary)",
                  color: added ? "var(--sf-primary)" : "var(--sf-text-on-primary)",
                  boxShadow: added ? "none" : `0 4px 24px color-mix(in srgb, var(--sf-primary) 30%, transparent)`,
                }}>
                {added ? "✓ Added to cart!" : outOfStock ? "Out of stock" : `Add ${quantity > 1 ? `${quantity} ` : ""}to cart`}
              </button>

              <Link href={`/store/${slug}/checkout`}
                className="w-full py-4 rounded-2xl font-bold text-base text-center transition-all hover:opacity-90 border-2"
                style={{ borderColor: "var(--sf-primary)", color: "var(--sf-primary)" }}>
                Buy Now →
              </Link>
            </div>

            {/* Trust badges */}
            <div className="grid grid-cols-3 gap-2 pt-1">
              {[
                { icon: <UiLock aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/>, label: "Secure payment" },
                { icon: <UiTruck aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/>, label: "Fast delivery" },
                { icon: <UiUndo2 aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/>, label: "Easy returns" },
              ].map(b => (
                <div key={b.label} className="flex flex-col items-center gap-1 py-3 rounded-2xl text-center"
                  style={{ backgroundColor: "var(--sf-bg-soft)", border: "1px solid var(--sf-border)" }}>
                  <span className="text-lg">{b.icon}</span>
                  <span className="text-[10px] font-semibold" style={{ color: "var(--sf-text-muted)" }}>{b.label}</span>
                </div>
              ))}
            </div>

            {/* SKU */}
            {product.sku && (
              <p className="text-xs" style={{ color: "var(--sf-text-muted)" }}>SKU: {product.sku}</p>
            )}
          </div>
        </div>

        {/* ── Product tabs ── */}
        <div className="mt-16">
          <div className="flex border-b mb-8" style={{ borderColor: "var(--sf-border)" }}>
            {[
              { id: "description", label: "Description" },
              ...(product.product_variants?.length > 0 ? [{ id: "variants", label: "Options" }] : []),
              { id: "shipping", label: "Shipping & Returns" },
            ].map(tab => (
              <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                className="px-6 py-3 text-sm font-semibold border-b-2 transition-colors"
                style={{
                  borderColor: activeTab === tab.id ? "var(--sf-primary)" : "transparent",
                  color: activeTab === tab.id ? "var(--sf-primary)" : "var(--sf-text-muted)",
                }}>
                {tab.label}
              </button>
            ))}
          </div>

          {activeTab === "description" && (
            <div className="prose max-w-none">
              {product.description ? (
                <p className="text-base leading-relaxed whitespace-pre-wrap" style={{ color: "var(--sf-text-muted)" }}>
                  {product.description}
                </p>
              ) : (
                <p style={{ color: "var(--sf-text-muted)" }}>No description available for this product.</p>
              )}
            </div>
          )}

          {activeTab === "variants" && product.product_variants?.length > 0 && (
            <div className="grid gap-3">
              {product.product_variants.map(v => (
                <div key={v.id} className="flex items-center justify-between p-4 rounded-2xl"
                  style={{ backgroundColor: "var(--sf-bg-soft)", border: "1px solid var(--sf-border)" }}>
                  <span className="font-semibold" style={{ color: "var(--sf-text)" }}>{v.name}</span>
                  <span className="font-bold" style={{ color: "var(--sf-primary)" }}>{formatCurrency(v.selling_price)}</span>
                </div>
              ))}
            </div>
          )}

          {activeTab === "shipping" && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[
                { icon: <UiTruck aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/>, title: "Delivery", body: "We deliver to your doorstep. Delivery times may vary by location. Contact us for estimated arrival." },
                { icon: <UiUndo2 aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/>, title: "Returns", body: "Not satisfied? Contact us within 7 days of receiving your order and we'll make it right." },
                { icon: <UiPackage aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/>, title: "Packaging", body: "Orders are carefully packed to ensure safe delivery of your items." },
                { icon: <UiMessageCircle aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/>, title: "Questions?", body: "Reach us on WhatsApp for the fastest response. We're happy to help before or after purchase." },
              ].map(item => (
                <div key={item.title} className="flex gap-4 p-5 rounded-2xl"
                  style={{ backgroundColor: "var(--sf-bg-soft)", border: "1px solid var(--sf-border)" }}>
                  <span className="text-2xl shrink-0">{item.icon}</span>
                  <div>
                    <h4 className="font-bold mb-1" style={{ color: "var(--sf-text)" }}>{item.title}</h4>
                    <p className="text-sm leading-relaxed" style={{ color: "var(--sf-text-muted)" }}>{item.body}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* ── Related Products ── */}
        {relatedProducts.length > 0 && (
          <div className="mt-20">
            <div className="flex items-center justify-between mb-8">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest mb-1" style={{ color: "var(--sf-primary)" }}>More Like This</p>
                <h2 className="text-2xl font-bold" style={{ color: "var(--sf-text)" }}>You May Also Like</h2>
              </div>
              <Link href={`/store/${slug}/products`} className="text-sm font-semibold hover:opacity-70 transition-opacity"
                style={{ color: "var(--sf-primary)" }}>View all →</Link>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
              {relatedProducts.map(p => (
                <StorefrontProductCard key={p.id} product={p} slug={slug} />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* ── Sticky mobile add to cart ── */}
      <div className="fixed bottom-0 left-0 right-0 md:hidden z-20 p-4"
        style={{ backgroundColor: "var(--sf-bg-card)", borderTop: "1px solid var(--sf-border)", boxShadow: "0 -4px 24px rgba(0,0,0,0.1)" }}>
        <div className="flex items-center gap-3">
          <div>
            <p className="text-xs font-medium truncate max-w-[160px]" style={{ color: "var(--sf-text-muted)" }}>{product.name}</p>
            <p className="text-lg font-bold" style={{ color: "var(--sf-primary)" }}>{formatCurrency(price)}</p>
          </div>
          <button onClick={handleAddToCart} disabled={outOfStock}
            className="flex-1 py-3 rounded-2xl font-bold text-sm transition-all hover:shadow-lg disabled:opacity-40 disabled:cursor-not-allowed"
            style={{
              backgroundColor: added ? "var(--sf-primary-light)" : "var(--sf-primary)",
              color: added ? "var(--sf-primary)" : "var(--sf-text-on-primary)",
            }}>
            {added ? "✓ Added!" : outOfStock ? "Sold out" : "Add to cart"}
          </button>
        </div>
      </div>
    </div>
  );
}
