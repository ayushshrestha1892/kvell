import React from "react";
import { Plus } from "lucide-react";
import { Product } from "../types";

interface ProductCardProps {
  key?: React.Key;
  product: Product;
  categoryName?: string;
  onAddToCart: (p: Product) => void;
}

export default function ProductCard({ product, categoryName, onAddToCart }: ProductCardProps) {
  const hasDiscount = product.discount_amount > 0;
  const finalPrice = hasDiscount ? product.base_price - product.discount_amount : product.base_price;

  // Formatting helper
  const formatNPR = (amount: number) => {
    return new Intl.NumberFormat("en-NP", {
      style: "currency",
      currency: "NPR",
      minimumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <div
      className="group flex flex-col space-y-3 bg-brand-beige p-4 border border-brand-tan/30"
      id={`product-card-${product.id}`}
    >
      {/* Product Image Stage */}
      <div className="relative aspect-square bg-brand-parchment border border-brand-tan/40 flex items-center justify-center p-3 group cursor-pointer overflow-hidden transition-all duration-500 hover:border-brand-brown/50">
        
        {/* Discount Tag Badge (Geometric, sharp edges) */}
        {hasDiscount && (
          <span
            className="absolute top-6 left-6 z-20 bg-brand-brown text-white text-[9px] tracking-[0.2em] font-medium uppercase px-3 py-1.5 rounded-none"
            id={`discount-badge-${product.id}`}
          >
            Offer
          </span>
        )}

        <img
          src={product.image_url}
          alt={product.name}
          className="w-full h-full object-cover z-0 transition-transform duration-700 ease-out group-hover:scale-105 filter saturate-[0.85]"
          loading="lazy"
          referrerPolicy="no-referrer"
        />
        
        {/* Subtle quick hover shadow overlay */}
        <div className="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none z-0" />
      </div>

      {/* Copywriting / Product Info (Open frame, zero cards padding) */}
      <div className="flex-grow flex flex-col justify-between pt-1">
        <div className="space-y-1">
          {categoryName && (
            <span className="text-[10px] uppercase tracking-[0.2em] text-brand-taupe/90 font-semibold block">
              {categoryName}
            </span>
          )}
          <h3 className="font-serif text-[13px] text-brand-brown tracking-wider font-semibold group-hover:text-brand-taupe transition-colors line-clamp-1">
            {product.name}
          </h3>
          <p className="text-[11px] text-brand-taupe/80 font-normal leading-relaxed line-clamp-2 h-8">
            {product.description}
          </p>
        </div>

        <div className="mt-4 flex items-center justify-between pt-3 border-t border-brand-tan/40">
          <div className="flex flex-col">
            {hasDiscount ? (
              <div className="flex items-baseline space-x-2">
                <span className="text-[13px] font-medium text-brand-brown" id={`discounted-price-${product.id}`}>
                  {formatNPR(finalPrice)}
                </span>
                <span className="text-[11px] text-brand-taupe/50 line-through font-mono" id={`original-price-${product.id}`}>
                  {formatNPR(product.base_price)}
                </span>
              </div>
            ) : (
              <span className="text-[13px] font-medium text-brand-brown" id={`price-${product.id}`}>
                {formatNPR(product.base_price)}
              </span>
            )}
            
            {hasDiscount && (
              <span className="text-[9px] text-brand-brown font-medium uppercase tracking-widest mt-0.5">
                Save {formatNPR(product.discount_amount)}
              </span>
            )}
          </div>

          <button
            onClick={() => onAddToCart(product)}
            className="flex items-center justify-center w-8 h-8 rounded-none border border-brand-tan/60 bg-transparent hover:border-brand-brown hover:bg-brand-brown text-brand-brown hover:text-white transition-all duration-300"
            title="Add to Shopping Casket"
            id={`add-to-cart-btn-${product.id}`}
          >
            <Plus size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}
