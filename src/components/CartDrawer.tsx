import { X, Minus, Plus, Trash2, ArrowRight } from "lucide-react";
import React, { useState, FormEvent } from "react";
import { CartItem } from "../types";

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  onUpdateQuantity: (id: number, quantity: number) => void;
  onRemoveItem: (id: number) => void;
  onClearCart: () => void;
}

export default function CartDrawer({
  isOpen,
  onClose,
  cartItems,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
}: CartDrawerProps) {
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [orderId, setOrderId] = useState<string | null>(null);

  // Math totals calculation
  const getProductFinalPrice = (product: any) => {
    return product.base_price - (product.discount_amount || 0);
  };

  const subtotal = cartItems.reduce((acc, item) => {
    return acc + getProductFinalPrice(item.product) * item.quantity;
  }, 0);

  const formatNPR = (amount: number) => {
    return new Intl.NumberFormat("en-NP", {
      style: "currency",
      currency: "NPR",
      minimumFractionDigits: 0,
    }).format(amount);
  };

  // Checkout submission
  const handleSubmitOrder = async (e: FormEvent) => {
    e.preventDefault();
    if (cartItems.length === 0) return;
    if (!customerName || !customerEmail) return;

    setLoading(true);

    const orderData = {
      items: cartItems,
      total: subtotal,
      customerName,
      customerEmail,
    };

    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(orderData),
      });

      if (response.ok) {
        const savedOrder = await response.json();
        // Console log data as per guideline Requirement-1
        console.log("Kvell Checkout Order successfully captured inside console:", savedOrder);
        setOrderId(savedOrder.id);
        
        // Clear forms and client cart
        setCustomerName("");
        setCustomerEmail("");
        
        // Wait 3 seconds then close and clear
        setTimeout(() => {
          onClearCart();
          setOrderId(null);
          onClose();
        }, 3500);
      } else {
        alert("Failed to process boutique transaction. Please try again.");
      }
    } catch (err) {
      console.error("Order error:", err);
      alert("Network server error occurred during checkout checkout.");
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex overflow-hidden" id="cart-drawer-overlay">
      {/* Dynamic blurred backdrop */}
      <div
        className="absolute inset-0 bg-brand-brown/30 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />
 
      <div className="absolute inset-y-0 right-0 max-w-full flex pl-10" id="cart-drawer-container">
        <div className="w-screen max-w-md bg-brand-parchment shadow-2xl flex flex-col h-full border-l border-brand-tan/40">
          
          {/* Cart Header */}
          <div className="px-6 py-6 border-b border-brand-tan/40 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-serif tracking-widest text-brand-brown uppercase font-light italic">
                Your Atelier Cart
              </h2>
              <p className="text-[10px] font-sans text-brand-taupe/90 uppercase tracking-[0.2em] mt-1">
                {cartItems.length} {cartItems.length === 1 ? "Selected piece" : "Selected pieces"}
              </p>
            </div>
            <button
              onClick={onClose}
              className="text-brand-brown hover:text-brand-taupe p-2 transition-colors rounded-none hover:bg-brand-beige"
              id="close-cart-drawer"
            >
              <X size={18} />
            </button>
          </div>
 
          {/* Cart Items Stage */}
          <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
            {orderId ? (
              // Order Success Splash Screen (Geometric with dashed accent)
              <div className="h-full flex flex-col items-center justify-center text-center space-y-6 py-8 px-4 relative" id="order-success-screen">
                <div className="absolute inset-6 border border-dashed border-brand-brown/25 pointer-events-none" />
                <div className="w-14 h-14 border border-dashed border-brand-brown/50 flex items-center justify-center text-brand-brown text-xl font-serif rounded-none bg-brand-beige">
                  K
                </div>
                <div className="space-y-2 relative z-10">
                  <h3 className="font-serif text-lg font-light text-brand-brown tracking-wider uppercase">
                    Reservation Captured
                  </h3>
                  <p className="text-brand-taupe text-xs max-w-xs leading-relaxed">
                    Your luxury acquisition request has been registered under invoice <span className="font-mono font-medium text-brand-brown bg-brand-beige px-2 py-0.5 border border-brand-tan/30">{orderId}</span>.
                  </p>
                </div>
                <div className="text-[9px] uppercase font-mono tracking-[0.2em] text-brand-brown bg-brand-beige px-4 py-1.5 border border-brand-tan/30 relative z-10">
                  Curation Registered
                </div>
              </div>
            ) : cartItems.length === 0 ? (
              // Empty State
              <div className="h-full flex flex-col items-center justify-center text-center space-y-4 py-12" id="empty-cart-state">
                <div className="text-brand-tan">
                  <X className="mx-auto block stroke-[1]" size={32} />
                </div>
                <div>
                  <h4 className="font-serif text-[11px] font-semibold tracking-[0.2em] text-brand-brown uppercase">
                    Cart Is Empty
                  </h4>
                  <p className="text-brand-taupe text-[11px] max-w-xs mx-auto mt-2 leading-relaxed">
                    Browse our quiet luxury collections of gold rings, drop earrings, and necklaces to begin.
                  </p>
                </div>
                <button
                  onClick={onClose}
                  className="mt-4 text-[10px] uppercase tracking-[0.2em] font-medium text-brand-brown border-b border-brand-brown pb-0.5 hover:text-brand-taupe hover:border-brand-taupe transition-all font-sans"
                >
                  Continue Browsing
                </button>
              </div>
            ) : (
              // Items List
              <div className="divide-y divide-brand-tan/30" id="cart-items-list">
                {cartItems.map((item) => {
                  const itemFinalPrice = getProductFinalPrice(item.product);
                  return (
                    <div key={item.product.id} className="py-4 flex items-center space-x-4">
                      <div className="relative w-16 h-16 bg-brand-beige border border-brand-tan/30 p-1 shrink-0">
                        <div className="absolute inset-1 border border-dashed border-brand-brown/20 pointer-events-none" />
                        <img
                          src={item.product.image_url}
                          alt={item.product.name}
                          className="w-full h-full object-cover grayscale opacity-90"
                          referrerPolicy="no-referrer"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-serif text-xs text-brand-brown tracking-wider font-semibold truncate">
                          {item.product.name}
                        </h4>
                        <div className="flex items-center space-x-2 mt-1">
                          <span className="text-xs font-semibold text-brand-brown">
                            {formatNPR(itemFinalPrice)}
                          </span>
                          {item.product.discount_amount > 0 && (
                            <span className="text-[10px] text-brand-taupe/50 line-through">
                              {formatNPR(item.product.base_price)}
                            </span>
                          )}
                        </div>
 
                        {/* Increment / Decrement Quantity Controls (Geometric) */}
                        <div className="flex items-center space-x-1 mt-2">
                          <button
                            onClick={() => onUpdateQuantity(item.product.id, item.quantity - 1)}
                            disabled={item.quantity <= 1}
                            className="p-1 border border-brand-tan/50 hover:border-brand-brown bg-transparent text-brand-taupe/60 hover:text-brand-brown transition-colors cursor-pointer rounded-none"
                            id={`decrease-qty-${item.product.id}`}
                          >
                            <Minus size={10} />
                          </button>
                          <span className="text-[11px] font-mono w-6 text-center text-brand-brown">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => onUpdateQuantity(item.product.id, item.quantity + 1)}
                            className="p-1 border border-brand-tan/50 hover:border-brand-brown bg-transparent text-brand-taupe/60 hover:text-brand-brown transition-colors cursor-pointer rounded-none"
                            id={`increase-qty-${item.product.id}`}
                          >
                            <Plus size={10} />
                          </button>
                        </div>
                      </div>
 
                      {/* Remove Button */}
                      <button
                        onClick={() => onRemoveItem(item.product.id)}
                        className="text-brand-taupe/50 hover:text-red-500 p-2 transition-colors duration-300"
                        title="Remove piece"
                        id={`remove-item-${item.product.id}`}
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
 
          {/* Checkout billing & subtotal if not blank */}
          {!orderId && cartItems.length > 0 && (
            <div className="bg-brand-beige border-t border-brand-tan/40 px-6 py-6" id="cart-drawer-checkout-box">
              <div className="flex items-center justify-between text-sm mb-4">
                <span className="text-brand-taupe uppercase tracking-[0.2em] text-[10px] font-semibold">Subtotal</span>
                <span className="text-brand-brown font-serif font-semibold text-lg">{formatNPR(subtotal)}</span>
              </div>
 
              {/* Checkout Customer Form */}
              <form onSubmit={handleSubmitOrder} className="space-y-3.5 mt-4">
                <span className="block text-[9px] text-brand-brown uppercase tracking-[0.2em] font-bold">
                  Atelier Acquisition Registry
                </span>
                
                <div className="space-y-1">
                  <label htmlFor="customerName" className="sr-only">Your Name</label>
                  <input
                    type="text"
                    id="customerName"
                    required
                    placeholder="Signature Full Name"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full bg-brand-parchment border border-brand-tan/40 px-3.5 py-2.5 text-xs text-brand-brown focus:outline-none focus:border-brand-brown rounded-none transition-all placeholder-brand-taupe/50"
                  />
                </div>
 
                <div className="space-y-1">
                  <label htmlFor="customerEmail" className="sr-only">Email Address</label>
                  <input
                    type="email"
                    id="customerEmail"
                    required
                    placeholder="Correspondence Email"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    className="w-full bg-brand-parchment border border-brand-tan/40 px-3.5 py-2.5 text-xs text-brand-brown focus:outline-none focus:border-brand-brown rounded-none transition-all placeholder-brand-taupe/50"
                  />
                </div>
 
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-brand-brown hover:bg-brand-taupe text-white font-medium py-3 text-xs uppercase tracking-[0.2em] transition-all duration-300 flex items-center justify-center space-x-2 rounded-none cursor-pointer mt-2"
                  id="checkout-order-btn"
                >
                  <span>{loading ? "Registering Piece..." : "Place Reserve Order"}</span>
                  {!loading && <ArrowRight size={12} className="text-brand-beige" />}
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
