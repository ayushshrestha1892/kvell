import { ShoppingBag, ChevronDown, Menu, X } from "lucide-react";
import { useState } from "react";
import { Category } from "../types";

interface NavbarProps {
  categories: Category[];
  activeTab: string;
  setActiveTab: (tab: string) => void;
  cartCount: number;
  onCartToggle: () => void;
}

export default function Navbar({
  categories,
  activeTab,
  setActiveTab,
  cartCount,
  onCartToggle,
}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [hoveredCategory, setHoveredCategory] = useState<string | null>(null);

  // Helper to switch view/category
  const handleCategorySelect = (slug: string) => {
    setActiveTab(slug);
    setMobileMenuOpen(false);
    setHoveredCategory(null);
  };

  return (
    <header className="sticky top-0 z-40 bg-brand-parchment/95 backdrop-blur-md border-b border-brand-tan/40" id="kvell-header">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          
          {/* Mobile menu trigger */}
          <div className="flex md:hidden">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="text-brand-brown hover:text-brand-taupe transition-colors p-2"
              aria-label="Toggle Menu"
              id="mobile-menu-trigger"
            >
              {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>

          {/* Left Brand Title matching reference image exactly */}
          <div className="flex items-center">
            <button
              onClick={() => handleCategorySelect("all")}
              className="text-2xl font-serif font-light tracking-[0.25em] text-brand-brown uppercase hover:text-brand-taupe transition-colors select-none"
              id="nav-logo"
            >
              Kvell
            </button>
          </div>
 
          {/* Navigation Links (Desktop) matching reference layout perfectly */}
          <nav className="hidden md:flex items-center space-x-9 text-xs sm:text-[13px] uppercase tracking-[0.25em] font-semibold">
            <button
              onClick={() => handleCategorySelect("all")}
              className={`hover:text-brand-brown transition-colors duration-300 py-1 border-b-2 ${
                activeTab === "all" ? "text-brand-brown border-brand-brown" : "text-brand-taupe/70 border-transparent"
              }`}
              id="nav-home"
            >
              HOME
            </button>
 
            {/* Categories dropdown containing rings, bracelets, necklaces, earrings etc. */}
            <div
              className="relative group py-2"
              onMouseEnter={() => setHoveredCategory("categories_dropdown")}
              onMouseLeave={() => setHoveredCategory(null)}
            >
              <button
                className={`flex items-center space-x-1 hover:text-brand-brown transition-colors duration-300 uppercase tracking-[0.25em] py-1 border-b-2 ${
                  categories.some(cat => cat.slug === activeTab)
                    ? "text-brand-brown border-brand-brown"
                    : "text-brand-taupe/70 border-transparent"
                }`}
                id="nav-categories-trigger"
              >
                <span>CATEGORIES</span>
                <ChevronDown size={12} className="opacity-60 transition-transform duration-300 group-hover:rotate-180" />
              </button>

              {/* Dropdown menu showing individual dynamic categories */}
              {hoveredCategory === "categories_dropdown" && (
                <div
                  className="absolute left-1/2 -translate-x-1/2 mt-2 w-48 bg-brand-beige border border-brand-tan/60 py-2.5 z-50 rounded-none shadow-sm animate-fade-in"
                  id="nav-categories-dropdown"
                >
                  {/* Accent gold line box */}
                  <div className="absolute inset-1 border border-dashed border-brand-brown/15 pointer-events-none" />
                  
                  {categories.map((cat) => (
                    <button
                      key={cat.id}
                      onClick={() => {
                        handleCategorySelect(cat.slug);
                        setHoveredCategory(null);
                      }}
                      className={`block w-full text-left px-5 py-2 text-[11px] hover:bg-brand-parchment hover:text-brand-brown transition-all font-semibold uppercase tracking-[0.15em] relative z-10 ${
                        activeTab === cat.slug ? "text-brand-brown bg-brand-parchment" : "text-brand-taupe"
                      }`}
                    >
                      {cat.name.toUpperCase()}
                    </button>
                  ))}
                </div>
              )}
            </div>
 
            <button
              onClick={() => handleCategorySelect("about")}
              className={`hover:text-brand-brown transition-colors duration-300 py-1 border-b-2 ${
                activeTab === "about" ? "text-brand-brown border-brand-brown" : "text-brand-taupe/70 border-transparent"
              }`}
              id="nav-about"
            >
              ABOUT US
            </button>
 
            <button
              onClick={() => handleCategorySelect("contact")}
              className={`hover:text-brand-brown transition-colors duration-300 py-1 border-b-2 ${
                activeTab === "contact" ? "text-brand-brown border-brand-brown" : "text-brand-taupe/70 border-transparent"
              }`}
              id="nav-contact"
            >
              CONTACT
            </button>
          </nav>
 
          {/* Right Action Buttons - Single Shopping Bag Icon matching Image */}
          <div className="flex items-center space-x-6">
            <button
              onClick={onCartToggle}
              className="relative p-2 text-brand-brown hover:text-brand-taupe transition-colors duration-300 cursor-pointer"
              aria-label="Toggle Shopping Cart"
              id="nav-cart-trigger"
            >
              <ShoppingBag size={20} strokeWidth={1.5} />
              {cartCount > 0 && (
                <span className="absolute top-0 right-0 bg-brand-brown text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center border border-white animate-pulse">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Slide-out */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-brand-tan/40 bg-brand-beige animate-fade-in" id="mobile-menu-container">
          <div className="px-6 py-6 space-y-4 text-xs uppercase tracking-widest font-medium">
            <button
              onClick={() => handleCategorySelect("all")}
              className={`block w-full text-left py-2 border-b border-brand-tan/40 ${
                activeTab === "all" ? "text-brand-brown font-semibold" : "text-brand-taupe"
              }`}
            >
              Home
            </button>
            
            {/* Direct Mobile Categories */}
            <div className="space-y-2.5 pl-3">
              <span className="block text-[10px] text-brand-taupe/65 tracking-[0.2em] font-medium">Collections</span>
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => handleCategorySelect(cat.slug)}
                  className={`block w-full text-left py-1 text-[11px] uppercase tracking-[0.15em] pl-2 transition-all duration-300 ${
                    activeTab === cat.slug ? "text-brand-brown font-semibold" : "text-brand-taupe hover:text-brand-brown"
                  }`}
                >
                  — {cat.name}
                </button>
              ))}
            </div>

            <button
              onClick={() => handleCategorySelect("about")}
              className={`block w-full text-left py-2 border-b border-brand-tan/40 ${
                activeTab === "about" ? "text-brand-brown font-semibold" : "text-brand-taupe"
              }`}
            >
              About Us
            </button>
            <button
              onClick={() => handleCategorySelect("contact")}
              className={`block w-full text-left py-2 border-b border-brand-tan/40 ${
                activeTab === "contact" ? "text-brand-brown font-semibold" : "text-brand-taupe"
              }`}
            >
              Contact
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
