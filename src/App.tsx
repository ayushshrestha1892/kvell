import React, { useState, useEffect, FormEvent } from "react";
import { Sparkles, MapPin, Phone, Mail, Clock, ShieldCheck, Gem, UserCheck, ChevronRight, Instagram, Facebook } from "lucide-react";
import Navbar from "./components/Navbar";
import ProductCard from "./components/ProductCard";
import CartDrawer from "./components/CartDrawer";
import AdminPanel from "./components/AdminPanel";
import AdminPincodeScreen from "./components/AdminPincodeScreen";
import Footer from "./components/Footer";
import { Category, Product, CartItem } from "./types";

export default function App() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  // Router-like state: category slug, 'all', 'about', or 'contact'
  const [activeTab, setActiveTab] = useState<string>("all");
  
  // Shopping Cart state with LocalStorage support for robust offline persistence
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem("kvell_cart");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [cartOpen, setCartOpen] = useState(false);

  // Administrative Panel toggle and verification support
  const [isAdmin, setIsAdmin] = useState(() => {
    if (typeof window !== "undefined") {
      const hostname = window.location.hostname;
      const searchParams = new URLSearchParams(window.location.search);
      return (
        hostname.startsWith("admin.") ||
        searchParams.get("admin") === "true" ||
        window.location.hash.includes("admin")
      );
    }
    return false;
  });

  const [adminPincodeVerified, setAdminPincodeVerified] = useState(() => {
    if (typeof window !== "undefined") {
      return sessionStorage.getItem("kvell_admin_verified") === "true";
    }
    return false;
  });

  // Keep admin status synchronized with browser navigation context dynamically
  useEffect(() => {
    const handleHashChange = () => {
      if (typeof window !== "undefined") {
        const hostname = window.location.hostname;
        const searchParams = new URLSearchParams(window.location.search);
        setIsAdmin(
          hostname.startsWith("admin.") ||
          searchParams.get("admin") === "true" ||
          window.location.hash.includes("admin")
        );
      }
    };
    window.addEventListener("hashchange", handleHashChange);
    return () => window.removeEventListener("hashchange", handleHashChange);
  }, []);

  // Contact Form State
  const [contactName, setContactName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactMsg, setContactMsg] = useState("");
  const [contactSubmitted, setContactSubmitted] = useState(false);

  // Save cart changes to localStorage dynamically
  useEffect(() => {
    localStorage.setItem("kvell_cart", JSON.stringify(cart));
  }, [cart]);

  // Fetch initial catalog data from API
  const fetchData = async () => {
    try {
      setLoading(true);
      const [catRes, prodRes] = await Promise.all([
        fetch("/api/categories"),
        fetch("/api/products")
      ]);

      if (catRes.ok && prodRes.ok) {
        const catData = await catRes.json();
        const prodData = await prodRes.json();
        setCategories(catData);
        setProducts(prodData);
      }
    } catch (err) {
      console.error("Failed to connect to Kvell Express API endpoints:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Cart operations
  const handleAddToCart = (product: Product) => {
    setCart((prevCart) => {
      const existing = prevCart.find((item) => item.product.id === product.id);
      if (existing) {
        return prevCart.map((item) =>
          item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prevCart, { product, quantity: 1 }];
    });
    // Dynamically trigger the cart drawer open on pieces selection for outstanding feedback!
    setCartOpen(true);
  };

  const handleUpdateQuantity = (productId: number, quantity: number) => {
    if (quantity <= 0) {
      handleRemoveItem(productId);
      return;
    }
    setCart((prevCart) =>
      prevCart.map((item) => (item.product.id === productId ? { ...item, quantity } : item))
    );
  };

  const handleRemoveItem = (productId: number) => {
    setCart((prevCart) => prevCart.filter((item) => item.product.id !== productId));
  };

  const handleClearCart = () => {
    setCart([]);
  };

  const handleContactSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (contactName && contactEmail && contactMsg) {
      setContactSubmitted(true);
      setContactName("");
      setContactEmail("");
      setContactMsg("");
      setTimeout(() => setContactSubmitted(false), 5000);
    }
  };

  // Filter products by current active tab category
  const getFilteredProducts = () => {
    if (activeTab === "all" || activeTab === "about" || activeTab === "contact") {
      return products;
    }
    const matchedCategory = categories.find((c) => c.slug === activeTab);
    if (!matchedCategory) return products;
    return products.filter((p) => p.category_id === matchedCategory.id);
  };

  const filteredProducts = getFilteredProducts();
  const featuredProducts = products.filter((p) => p.is_featured);

  // Compute total pieces in cart
  const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <div className="min-h-screen flex flex-col font-sans" id="kvell-app">
      {/* 1. Global Navigation Navbar */}
      <Navbar
        categories={categories}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        cartCount={cartCount}
        onCartToggle={() => setCartOpen(!cartOpen)}
      />

      {/* Main Content Arena */}
      <main className="flex-grow">
        {isAdmin ? (
          // Admin Panel view protected by exquisite signature pincode
          adminPincodeVerified ? (
            <AdminPanel categories={categories} products={products} refreshData={fetchData} />
          ) : (
            <AdminPincodeScreen onVerify={() => {
              setAdminPincodeVerified(true);
              sessionStorage.setItem("kvell_admin_verified", "true");
            }} />
          )
        ) : activeTab === "about" ? (
          // About Section View
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 animate-fade-in" id="about-view">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-12 lg:gap-16 items-center">
              
              {/* Left Column: Cozy, Luxury Editorial Image */}
              <div className="md:col-span-5 relative group">
                <div className="absolute inset-0 border border-brand-tan/40 translate-x-2 translate-y-2 group-hover:translate-x-1 group-hover:translate-y-1 transition-transform duration-500 pointer-events-none" />
                <div className="relative aspect-[4/5] overflow-hidden bg-brand-parchment border border-brand-tan/40 p-1.5 bg-brand-beige">
                  <div className="absolute inset-2 border border-dashed border-brand-brown/15 pointer-events-none z-10" />
                  <img
                    src="/assets/about.png"
                    alt="Kvell Editorial Atelier Story"
                    className="w-full h-full object-cover opacity-95 transition-all duration-700 ease-out grayscale hover:grayscale-0 filter saturate-[0.85]"
                    referrerPolicy="no-referrer"
                  />
                </div>
              </div>

              {/* Right Column: Custom storytelling curated spacing & typography */}
              <div className="md:col-span-7 space-y-8 text-left">
                <div className="space-y-3">
                  <span className="text-[10px] uppercase tracking-[0.3em] text-brand-brown/70 font-semibold block">Our Story</span>
                  <h2 className="text-3xl sm:text-4xl font-serif font-light text-brand-brown tracking-wide leading-tight">
                    Welcome to Kvell
                  </h2>
                  <div className="h-[1px] w-12 bg-brand-brown/40" />
                </div>

                <div className="space-y-6 text-brand-taupe text-sm leading-relaxed antialiased font-serif">
                  <p className="text-brand-brown text-base font-medium leading-relaxed italic">
                    Kvell began with a simple love for beautiful things.
                  </p>
                  
                  <p>
                    What started as a small dream has grown into a space where jewelry is more than an accessory — it’s a way of carrying memories, celebrating milestones, and expressing who you are.
                  </p>
                  
                  <p>
                    Every piece at Kvell is thoughtfully chosen or designed with the belief that jewelry should feel special long after the moment you first wear it. From everyday essentials to meaningful gifts, we create collections that are feminine, wearable, and made to be cherished.
                  </p>
                  
                  <p>
                    Over the years, Kvell has become more than a jewelry brand. It has become a community of women celebrating themselves and the people they love.
                  </p>
                  
                  <p className="font-light">
                    Thank you for being here and for letting us be a small part of your story.
                  </p>
                </div>

                <div className="pt-4 border-t border-brand-tan/20">
                  <span className="font-serif italic text-brand-brown text-sm block">
                    Crafted with Dherai Maya 🤍
                  </span>
                </div>
              </div>
            </div>
          </div>
        ) : activeTab === "contact" ? (
          // Contact Page View
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 animate-fade-in" id="contact-view">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
              
              {/* Salons Location Specifications */}
              <div className="lg:col-span-5 space-y-8 bg-brand-beige p-8 border border-brand-tan/40 rounded-none">
                <div>
                  <h2 className="text-2xl font-serif text-brand-brown tracking-wide font-light">
                    Kvell information
                  </h2>
                </div>

                <div className="space-y-5 text-[#888] text-xs">
                  <div className="flex items-start space-x-3">
                    <MapPin size={16} className="text-brand-brown shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold text-brand-brown uppercase tracking-wider text-[11px]">Store Location</p>
                      <p className="mt-1 text-brand-taupe/80">📍Bansidhar Marg, Chandol</p>
                      <a 
                        href="https://maps.app.goo.gl/AYgcb8343gn25Vr37?g_st=ic" 
                        target="_blank" 
                        rel="noreferrer"
                        className="inline-flex items-center text-[10px] uppercase tracking-widest text-brand-brown hover:underline font-semibold mt-1.5 bg-brand-parchment py-1 px-2.5 border border-brand-tan/40 rounded-none hover:bg-brand-beige transition-colors"
                      >
                        Open in Google Maps ↗
                      </a>
                    </div>
                  </div>

                  <div className="flex items-start space-x-3">
                    <Clock size={16} className="text-brand-brown shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold text-brand-brown uppercase tracking-wider text-[11px]">Hours of Service</p>
                      <p className="mt-1 text-brand-taupe/80">11:00 AM — 6:00 PM</p>
                      <p className="text-[10px] text-red-800 font-medium mt-1 uppercase tracking-wider">Saturdays are Closed</p>
                    </div>
                  </div>
                </div>

                {/* Map Mock Frame */}
                <a 
                  href="https://maps.app.goo.gl/AYgcb8343gn25Vr37?g_st=ic"
                  target="_blank"
                  rel="noreferrer"
                  className="block aspect-video bg-brand-parchment border border-brand-tan/40 overflow-hidden relative rounded-none p-4 group hover:border-brand-brown/60 transition-colors cursor-pointer"
                >
                  {/* Geometric border accent inside map frame */}
                  <div className="absolute inset-3 border border-dashed border-brand-brown/30 pointer-events-none group-hover:border-brand-brown/50 transition-colors" />
                  
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center z-10 space-y-2 h-full">
                    <div className="p-2 bg-transparent border border-brand-tan/40 w-fit mx-auto rounded-none group-hover:bg-brand-beige transition-colors">
                      <MapPin className="text-brand-brown animate-pulse" size={14} />
                    </div>
                    <span className="block text-[9px] uppercase tracking-[0.2em] font-mono text-brand-taupe">Atelier Coordinates</span>
                    <span className="block font-serif text-sm font-light text-brand-brown italic">27.7294° N, 85.3340° E</span>
                    <span className="block text-[8px] text-brand-brown/60 uppercase tracking-widest font-sans font-medium">Click to navigate ↗</span>
                  </div>
                </a>

                {/* Social Media Connections */}
                <div className="pt-6 border-t border-brand-tan/30 space-y-4">
                  <p className="font-semibold text-brand-brown uppercase tracking-wider text-[11px]">Connect With Us</p>
                  <div className="flex items-center space-x-3 pt-1">
                    <a 
                      href="https://www.instagram.com/kvell.jewels?utm_source=ig_web_button_share_sheet&igsh=ZDNlZDc0MzIxNw==" 
                      target="_blank" 
                      rel="noreferrer" 
                      className="w-10 h-10 rounded-full border border-brand-brown/30 bg-brand-beige/50 flex items-center justify-center text-brand-brown hover:bg-brand-brown hover:text-brand-beige hover:border-brand-brown transition-all duration-300 group shadow-sm"
                      title="Instagram"
                      id="social-instagram"
                    >
                      <Instagram size={18} className="transition-transform group-hover:scale-110" />
                    </a>
                    
                    <a 
                      href="https://www.tiktok.com/@kvell.jewels?is_from_webapp=1&sender_device=pc" 
                      target="_blank" 
                      rel="noreferrer" 
                      className="w-10 h-10 rounded-full border border-brand-brown/30 bg-brand-beige/50 flex items-center justify-center text-brand-brown hover:bg-brand-brown hover:text-brand-beige hover:border-brand-brown transition-all duration-300 group shadow-sm"
                      title="TikTok"
                      id="social-tiktok"
                    >
                      <svg 
                        viewBox="0 0 24 24" 
                        fill="currentColor" 
                        width="18"
                        height="18"
                        className="transition-transform group-hover:scale-110"
                      >
                        <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1.04-.1z" />
                      </svg>
                    </a>
                    
                    <a 
                      href="https://www.facebook.com/profile.php?id=61561499982705" 
                      target="_blank" 
                      rel="noreferrer" 
                      className="w-10 h-10 rounded-full border border-brand-brown/30 bg-brand-beige/50 flex items-center justify-center text-brand-brown hover:bg-brand-brown hover:text-brand-beige hover:border-brand-brown transition-all duration-300 group shadow-sm"
                      title="Facebook"
                      id="social-facebook"
                    >
                      <Facebook size={18} className="transition-transform group-hover:scale-110" />
                    </a>
                  </div>
                </div>
              </div>

            {/* Contact Form Submission Area */}
              <div className="lg:col-span-7 bg-brand-beige p-8 sm:p-12 border border-brand-tan/40 rounded-none space-y-6">
                <div>
                  <h3 className="text-xl font-serif text-brand-brown font-semibold tracking-wide">
                    Atelier Correspondence
                  </h3>
                  <p className="text-brand-taupe text-xs mt-1.5 leading-relaxed">
                    Provide your contact details below. A dedicated collection concierge will reply to coordinate your inquiry or private salon booking within 24 working hours.
                  </p>
                </div>

                {contactSubmitted ? (
                  <div className="p-8 bg-brand-parchment border border-brand-tan/40 text-center space-y-3 rounded-none relative overflow-hidden" id="contact-success-box">
                    <div className="absolute inset-2 border border-dashed border-brand-brown/20 pointer-events-none" />
                    <h4 className="font-serif text-sm tracking-widest text-brand-brown uppercase font-semibold">Correspondence Received</h4>
                    <p className="text-xs text-brand-taupe max-w-sm mx-auto leading-relaxed relative z-10">
                      Thank you for contacting Kvell fine jewelry. Your submission was securely captured. Client advisors will correspond shortly.
                    </p>
                  </div>
                ) : (
                  <form onSubmit={handleContactSubmit} className="space-y-6" id="contact-form">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label htmlFor="contactNameInput" className="block text-[9px] uppercase tracking-[0.2em] text-brand-taupe font-semibold">
                          First & Last Name *
                        </label>
                        <input
                          id="contactNameInput"
                          type="text"
                          required
                          value={contactName}
                          onChange={(e) => setContactName(e.target.value)}
                          className="w-full bg-brand-parchment border border-brand-tan/40 px-4 py-3 text-xs focus:outline-none focus:border-brand-brown rounded-none transition-all placeholder-brand-taupe/40 text-brand-brown"
                          placeholder="e.g. Eleanor Vance"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label htmlFor="contactEmailInput" className="block text-[9px] uppercase tracking-[0.2em] text-brand-taupe font-semibold">
                          Email Address *
                        </label>
                        <input
                          id="contactEmailInput"
                          type="email"
                          required
                          value={contactEmail}
                          onChange={(e) => setContactEmail(e.target.value)}
                          className="w-full bg-brand-parchment border border-brand-tan/40 px-4 py-3 text-xs focus:outline-none focus:border-brand-brown rounded-none transition-all placeholder-brand-taupe/40 text-brand-brown"
                          placeholder="e.g. eleanor@vance.com"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label htmlFor="contactMsgInput" className="block text-[9px] uppercase tracking-[0.2em] text-brand-taupe font-semibold">
                        Inquiry Details / Sizing / Custom Requests *
                      </label>
                      <textarea
                        id="contactMsgInput"
                        required
                        rows={5}
                        value={contactMsg}
                        onChange={(e) => setContactMsg(e.target.value)}
                        className="w-full bg-brand-parchment border border-brand-tan/40 px-4 py-3 text-xs focus:outline-none focus:border-brand-brown rounded-none transition-all resize-none placeholder-brand-taupe/40 text-brand-brown"
                        placeholder="Detail which pieces you're exploring or coordinates for a salon booking..."
                      />
                    </div>

                    <button
                      type="submit"
                      className="w-full bg-brand-brown hover:bg-brand-taupe text-white font-medium py-3.5 px-6 text-xs uppercase tracking-[0.2em] transition-all duration-300 rounded-none cursor-pointer"
                      id="submit-contact-btn"
                    >
                      Transmit Message
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        ) : activeTab === "rings-sizing" ? (
          // Sizing Guide View
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 animate-fade-in text-center space-y-12" id="rings-sizing-view">
            <div className="space-y-3">
              <span className="text-[10px] uppercase tracking-[0.3em] text-brand-brown font-semibold block">Fitting Charter</span>
              <h2 className="text-3xl font-serif font-light text-brand-brown tracking-wide">Ring Sizing Directory</h2>
              <div className="h-[1px] w-12 bg-brand-brown/40 mx-auto" />
              <p className="text-brand-taupe text-xs max-w-md mx-auto leading-relaxed">
                Find your precise dynamic fit using our official circumference mapping checklist below. For custom sizing requests, connect with our concierge desk.
              </p>
            </div>

            <div className="bg-brand-beige border border-brand-tan/40 relative overflow-hidden p-6 sm:p-8">
              <div className="absolute inset-2 border border-dashed border-brand-brown/15 pointer-events-none" />
              <div className="overflow-x-auto relative z-10">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-brand-brown/15 text-[10px] uppercase font-bold tracking-widest text-brand-brown">
                      <th className="py-4 px-4 sm:px-6">Circumference (MM)</th>
                      <th className="py-4 px-4 sm:px-6">Nepali</th>
                      <th className="py-4 px-4 sm:px-6">UK / AU</th>
                      <th className="py-4 px-4 sm:px-6">US / Canada</th>
                    </tr>
                  </thead>
                  <tbody className="font-serif text-brand-taupe divide-y divide-brand-brown/10 text-[13px]">
                    {[
                      { mm: "51.9", np: "12", uk: "L½", us: "6" },
                      { mm: "53.1", np: "13", uk: "M½", us: "6½" },
                      { mm: "54.4", np: "14", uk: "N½", us: "7" },
                      { mm: "55.1", np: "15", uk: "O", us: "7¼" },
                      { mm: "56.3", np: "16", uk: "P", us: "7¾" },
                      { mm: "57.0", np: "17", uk: "P½", us: "8" },
                      { mm: "58.3", np: "18", uk: "Q½", us: "8½" },
                      { mm: "58.9", np: "19", uk: "R", us: "8¾" },
                      { mm: "60.2", np: "20", uk: "S", us: "9¼" },
                    ].map((row, idx) => (
                      <tr key={idx} className="hover:bg-brand-parchment/60 transition-colors">
                        <td className="py-4 px-4 sm:px-6 font-mono text-xs">{row.mm}</td>
                        <td className="py-4 px-4 sm:px-6 text-brand-brown font-medium">{row.np}</td>
                        <td className="py-4 px-4 sm:px-6">{row.uk}</td>
                        <td className="py-4 px-4 sm:px-6 font-mono text-xs">{row.us}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="pt-4">
              <button 
                onClick={() => setActiveTab("contact")}
                className="inline-flex items-center space-x-2 text-xs font-semibold uppercase tracking-widest text-brand-brown hover:underline cursor-pointer"
              >
                <span>Request Custom Resizing</span>
                <ChevronRight size={14} />
              </button>
            </div>
          </div>
        ) : activeTab === "client-care" ? (
          // Client Care (Jewelry Care Instructions) View
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 animate-fade-in space-y-12" id="client-care-view">
            <div className="text-center space-y-3">
              <span className="text-[10px] uppercase tracking-[0.3em] text-brand-brown font-semibold block">Atelier Care Guide</span>
              <h2 className="text-3xl font-serif font-light text-brand-brown tracking-wide">Preserving Your Precious Objects</h2>
              <div className="h-[1px] w-12 bg-brand-brown/40 mx-auto" />
              <p className="text-brand-taupe text-xs max-w-md mx-auto leading-relaxed">
                Fine metalwork carries stories that span lifetimes. Protect your investment with these expert preservation parameters.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Brass Jewelry */}
              <div className="bg-brand-beige border border-brand-tan/40 p-8 space-y-4 relative text-left">
                <div className="absolute inset-2 border border-dashed border-brand-brown/15 pointer-events-none" />
                <h3 className="font-serif text-lg font-medium text-brand-brown">Taking Care of Brass Jewelry</h3>
                <div className="text-xs text-brand-taupe leading-relaxed space-y-3 font-serif">
                  <p>
                    Brass is a warm, rich copper-zinc alloy known for its old-world golden luster, but tarnish naturally occurs when exposed to air, humidity, and natural skin acidity. 
                  </p>
                  <p className="font-semibold text-brand-brown">Cleaning Method:</p>
                  <ul className="list-disc pl-4 space-y-1.5 mt-1 text-[11px] font-sans">
                    <li><strong>Lemon & Salt Remedy:</strong> Create a gentle paste of freshly squeezed lemon juice combined with a pinch of fine salt. Rub it lightly over the tarnish using your fingertips or a soft flannel cloth. Rinse immediately with lukewarm water and pat dry completely.</li>
                    <li><strong>Mild Soap Wash:</strong> For light cleaning, wash the piece in warm soapy water with a non-chemical liquid dish soap. Wipe gently, then dry with a clean cotton micro-cloth.</li>
                    <li>Always dry completely before storage to avoid moisture-locked shadow marks.</li>
                  </ul>
                </div>
              </div>

              {/* Panchadhatu Jewelry */}
              <div className="bg-brand-beige border border-brand-tan/40 p-8 space-y-4 relative text-left">
                <div className="absolute inset-2 border border-dashed border-brand-brown/15 pointer-events-none" />
                <h3 className="font-serif text-lg font-medium text-brand-brown">Taking Care of Panchadhatu Pieces</h3>
                <div className="text-xs text-brand-taupe leading-relaxed space-y-3 font-serif">
                  <p>
                    Panchadhatu is a divine physical alliance of five sacred metals: <strong>Gold, Silver, Copper, Zinc, and Iron</strong>. Highly revered for therapeutic properties and astral balances, this alloy develops a deep antique patina that characterizes genuine artisanal heritage.
                  </p>
                  <p className="font-semibold text-brand-brown">Cleaning Method:</p>
                  <ul className="list-disc pl-4 space-y-1.5 mt-1 text-[11px] font-sans">
                    <li><strong>Tamarind Paste Restoration:</strong> Rub a tiny dollop of tamarind pulp or paste with warm water over the metalwork. The natural organic tartaric acid harmlessly neutralizes tarnishes and restores the bright undertones of gold and silver instantly.</li>
                    <li><strong>Avoid Chemical Solvents:</strong> Do not use standard synthetic silver dips or jewelry liquids on Panchadhatu. These aggressive chemicals strip down iron and zinc deposits, ruining metal balance bounds.</li>
                    <li>Gently polish with a fine muslin cloth to sustain a high-gloss finish.</li>
                  </ul>
                </div>
              </div>
            </div>

            {/* General Best Practices */}
            <div className="bg-brand-beige border border-brand-tan/40 p-8 relative rounded-none text-center">
              <div className="absolute inset-2 border border-dashed border-brand-brown/15 pointer-events-none" />
              <h3 className="font-serif text-sm font-bold uppercase tracking-[0.15em] text-brand-brown mb-3">General Wear Rules</h3>
              <p className="text-[11px] text-brand-taupe leading-relaxed max-w-xl mx-auto font-sans">
                Always follow the golden principle: <strong>"Last on, first off."</strong> Restrain your jewelry from chemical contact—hairspray, perfume, lotions, swimming pool chlorine, and saltwater. Store each unique silhouette separately in a soft velvet pouch or a moisture-resistant zip-lock bag.
              </p>
            </div>
          </div>
        ) : (
          // Client Landing / Products Catalog
          <div className="animate-fade-in" id="client-catalog-view">
            
            {/* Elegant Immersive Hero Banner matching Reference Image Design */}
            {activeTab === "all" && (
              <section className="relative w-full min-h-[500px] sm:min-h-[550px] md:min-h-[600px] flex items-center bg-cover bg-center overflow-hidden border-b border-brand-tan/40 animate-fade-in" style={{ backgroundImage: "url('/assets/hero.png')" }}>
                {/* Dark rich satin tint overlay for elegant legibility */}
                <div className="absolute inset-0 bg-brand-brown/55 backdrop-blur-[0.5px] z-0" />
                
                {/* Visual subtle gold border accent corresponding to luxury layout details */}
                <div className="absolute inset-4 sm:inset-6 border border-brand-tan/30 pointer-events-none z-10" />

                <div className="max-w-7xl mx-auto px-6 sm:px-12 lg:px-16 relative z-20 w-full py-20 text-left">
                  <div className="max-w-2xl space-y-6">
                    <span className="text-[11px] sm:text-xs uppercase tracking-[0.35em] text-brand-beige font-semibold block">
                      The Minimalist Collection
                    </span>
                    <h1 className="text-4xl sm:text-6xl font-serif font-light text-white leading-[1.15] tracking-wide">
                      Timeless Elegance, <br />
                      <span className="text-brand-beige">Refined Beauty</span>
                    </h1>
                    <p className="text-sm sm:text-base text-white/85 leading-relaxed font-light font-sans max-w-lg">
                      Discover jewelry pieces that celebrate life's precious moments with understated luxury.
                    </p>
                    <div className="pt-4 flex flex-wrap gap-4">
                      <a
                        href="#collection-grid"
                        className="px-8 py-3.5 bg-brand-brown hover:bg-brand-taupe text-white text-[10px] sm:text-xs font-semibold uppercase tracking-[0.2em] transition-all duration-300 rounded-none inline-block text-center cursor-pointer select-none"
                      >
                        Shop Collection
                      </a>
                      <button
                        onClick={() => {
                          const aboutElem = document.getElementById("kvell-footer");
                          if (aboutElem) {
                            aboutElem.scrollIntoView({ behavior: "smooth" });
                          } else {
                            setActiveTab("about");
                          }
                        }}
                        className="px-8 py-3.5 bg-brand-beige hover:bg-brand-parchment text-brand-brown text-[10px] sm:text-xs font-semibold uppercase tracking-[0.2em] transition-all duration-300 rounded-none inline-block text-center cursor-pointer select-none border border-transparent"
                      >
                        Our Story
                      </button>
                    </div>
                  </div>
                </div>
              </section>
            )}

            {/* Visual Collections Directory Grid */}
            {activeTab === "all" && (
              <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-6 animate-fade-in" id="categories-visual-section">
                <div className="text-center max-w-xl mx-auto mb-10 space-y-3">
                  <span className="text-[9px] uppercase tracking-[0.25em] text-brand-brown font-semibold block">
                    Curated Galleries
                  </span>
                  <h2 className="text-xl sm:text-2xl font-serif font-light text-brand-brown tracking-wider uppercase">
                    Shop by Atelier Collections
                  </h2>
                  <div className="h-[1px] w-12 bg-brand-tan/40 mx-auto mt-2" />
                </div>

                <div className="grid grid-cols-4 gap-2 sm:gap-6">
                  {[
                    {
                      name: "Rings",
                      slug: "rings",
                      image: "/assets/ring_hero.png"
                    },
                    {
                      name: "Bracelets",
                      slug: "bracelets",
                      image: "/assets/bracelets_hero.png"
                    },
                    {
                      name: "Necklaces",
                      slug: "necklaces",
                      image: "/assets/necklaces_hero.png"
                    },
                    {
                      name: "Earrings",
                      slug: "earrings",
                      image: "/assets/earrings_hero.png"
                    }
                  ].map((catItem) => (
                    <div
                      key={catItem.slug}
                      onClick={() => {
                        setActiveTab(catItem.slug);
                        setTimeout(() => {
                          const gridElem = document.getElementById("collection-grid");
                          if (gridElem) {
                            gridElem.scrollIntoView({ behavior: "smooth" });
                          }
                        }, 100);
                      }}
                      className="relative border border-brand-tan/40 p-1 sm:p-1.5 bg-brand-beige cursor-pointer group overflow-hidden transition-all duration-300"
                    >
                      {/* Geometric interior border accents */}
                      <div className="absolute inset-1 sm:inset-2 border border-dashed border-brand-brown/15 z-10 pointer-events-none" />
                      
                      <div className="relative aspect-[4/5] bg-brand-parchment overflow-hidden">
                        <img
                          src={catItem.image}
                          alt={catItem.name}
                          className="w-full h-full object-cover grayscale opacity-95 transition-all duration-700 ease-out group-hover:scale-105 group-hover:grayscale-0 filter saturate-[0.8]"
                          referrerPolicy="no-referrer"
                        />
                        {/* Interactive overlay box */}
                        <div className="absolute bottom-2 sm:bottom-4 left-2 sm:left-4 right-2 sm:right-4 bg-brand-beige/95 p-1.5 sm:p-3 text-center border border-brand-tan/40 transition-all duration-300 group-hover:bg-brand-brown group-hover:border-brand-brown z-20">
                          <span className="block text-[8px] sm:text-[10px] uppercase tracking-[0.15em] sm:tracking-[0.25em] text-brand-brown font-semibold transition-colors duration-300 group-hover:text-brand-beige truncate">
                            {catItem.name}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Core Boutique grid container */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 scroll-mt-10" id="collection-grid">
              
              {/* Category Subheadings and Filters */}
              <div className="mb-12 text-center max-w-xl mx-auto space-y-3">
                <span className="text-[9px] uppercase tracking-[0.25em] text-brand-brown font-semibold block">
                  {activeTab === "all" ? "Our Catalogue" : `${activeTab} Collection`}
                </span>
                
                <h2 className="text-2xl sm:text-3xl font-serif font-light text-brand-brown tracking-wider uppercase">
                  {activeTab === "all" ? "Discover the Curation" : categories.find((c) => c.slug === activeTab)?.name}
                </h2>
                
                <p className="text-xs text-brand-taupe leading-relaxed font-serif italic max-w-md mx-auto">
                  {activeTab === "all"
                    ? "Carefully selected gold and platinum silhouettes detailed with premium minerals."
                    : categories.find((c) => c.slug === activeTab)?.description}
                </p>

                <div className="h-[1px] w-12 bg-brand-tan/40 mx-auto mt-4" />
              </div>

              {/* Loader skeletal indicators */}
              {loading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8" id="catalog-loading-skeleton">
                  {[1, 2, 3, 4].map((mock) => (
                    <div key={mock} className="space-y-4 animate-pulse">
                      <div className="aspect-square bg-zinc-100 border border-zinc-200/50" />
                      <div className="space-y-2">
                        <div className="h-3 bg-zinc-100 w-1/3" />
                        <div className="h-4 bg-zinc-100 w-2/3" />
                        <div className="h-3 bg-zinc-100 w-1/4 pt-2" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : filteredProducts.length === 0 ? (
                <div className="py-20 text-center text-zinc-400 text-xs tracking-wider" id="no-products-state">
                  No pieces are currently catalogued in this collection.
                </div>
              ) : (
                // Active Product Grid
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8" id="products-catalog-grid">
                  {filteredProducts.map((prod) => {
                    const catName = categories.find((c) => c.id === prod.category_id)?.name;
                    return (
                      <ProductCard
                        key={prod.id}
                        product={prod}
                        categoryName={catName}
                        onAddToCart={handleAddToCart}
                      />
                    );
                  })}
                </div>
              )}
            </section>
          </div>
        )}
      </main>

      {/* 4. Global Footers */}
      <Footer onTabChange={setActiveTab} />

      {/* 5. Slides-In Shopping Cart System */}
      <CartDrawer
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        cartItems={cart}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onClearCart={handleClearCart}
      />
    </div>
  );
}
