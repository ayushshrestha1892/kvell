import React, { useState, FormEvent } from "react";
import { Instagram, Facebook } from "lucide-react";

interface FooterProps {
  onTabChange?: (tab: string) => void;
}

export default function Footer({ onTabChange }: FooterProps) {
  const [email, setEmail] = useState("");
  const [signedUp, setSignedUp] = useState(false);

  const handleSubscribe = (e: FormEvent) => {
    e.preventDefault();
    if (email) {
      setSignedUp(true);
      setEmail("");
      setTimeout(() => setSignedUp(false), 4000);
    }
  };

  return (
    <footer className="bg-brand-beige text-brand-brown pt-20 pb-12 mt-24 border-t border-brand-tan/40 relative" id="kvell-footer">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Core newsletter section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 pb-16 border-b border-brand-tan/40">
 
          {/* Sitemaps */}
          <div className="lg:col-span-2 grid grid-cols-3 gap-6 text-xs text-brand-taupe">
            {/* Contact Us */}
            <div className="space-y-4 col-span-1">
              <h4 className="text-[10px] uppercase font-bold tracking-[0.2em] text-brand-brown">Contact Us</h4>
              <div className="space-y-2 font-light text-[11px] leading-normal text-brand-taupe">
                <p className="text-brand-brown font-medium">📍 Bansidhar Marg, Chandol</p>
                <p>11am - 6pm</p>
                <p className="text-red-800 text-[9px] font-semibold uppercase tracking-wider block">Saturdays are closed</p>
              </div>
            </div>

            {/* Customer Care */}
            <div className="space-y-4 col-span-1">
              <h4 className="text-[10px] uppercase font-bold tracking-[0.2em] text-brand-brown">Customer Care</h4>
              <ul className="space-y-2.5 font-light text-[11px]">
                <li>
                  <button 
                    onClick={() => {
                      if (onTabChange) {
                        onTabChange("rings-sizing");
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }
                    }} 
                    className="hover:text-brand-brown transition-colors text-left cursor-pointer"
                  >
                    Sizing Guide
                  </button>
                </li>
                <li>
                  <button 
                    onClick={() => {
                      if (onTabChange) {
                        onTabChange("client-care");
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }
                    }} 
                    className="hover:text-brand-brown transition-colors text-left cursor-pointer"
                  >
                    Client Care
                  </button>
                </li>
              </ul>
            </div>

            {/* About Us */}
            <div className="space-y-4 col-span-1">
              <h4 className="text-[10px] uppercase font-bold tracking-[0.2em] text-brand-brown">About Us</h4>
              <ul className="space-y-2.5 font-light text-[11px]">
                <li>
                  <button 
                    onClick={() => {
                      if (onTabChange) {
                        onTabChange("about");
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }
                    }} 
                    className="hover:text-brand-brown transition-colors text-left cursor-pointer"
                  >
                    Our Story
                  </button>
                </li>
                <li>
                  <button 
                    onClick={() => {
                      if (onTabChange) {
                        onTabChange("contact");
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }
                    }} 
                    className="hover:text-brand-brown transition-colors text-left cursor-pointer"
                  >
                    Atelier Info
                  </button>
                </li>
              </ul>
            </div>
          </div>
 
          {/* Newsletter Input Box */}
          <div className="lg:col-span-1 space-y-4 p-6 bg-brand-beige border border-brand-tan/40 relative rounded-none">
            <div className="absolute inset-1 border border-dashed border-brand-brown/25 pointer-events-none" />
            <h4 className="text-[10px] uppercase font-semibold tracking-[0.2em] text-brand-brown relative z-10">Atelier Bulletins</h4>
            <p className="text-brand-taupe text-xs leading-relaxed font-light relative z-10">
              Register for exclusive notifications, early collection access, and atelier updates.
            </p>
            <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-2 max-w-sm relative z-10" id="newsletter-form">
              <input
                type="email"
                required
                placeholder="Secure email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="bg-brand-parchment border border-brand-tan/40 text-brand-brown px-3.5 py-2.5 text-xs outline-none focus:border-brand-brown flex-1 placeholder-brand-taupe/50 rounded-none transition-all"
              />
              <button
                type="submit"
                className="bg-brand-brown hover:bg-brand-taupe text-white text-[10px] font-medium uppercase tracking-[0.15em] py-2.5 px-4 select-none transition-all duration-300 rounded-none cursor-pointer"
              >
                {signedUp ? "Registered" : "Subscribe"}
              </button>
            </form>
            {signedUp && (
              <p className="text-brand-brown text-[10px] animate-pulse relative z-10">
                You have successfully joined Kvell bulletins.
              </p>
            )}
          </div>
        </div>
 
        {/* Lower terms / copyrights */}
        <div className="pt-8 flex flex-col md:flex-row md:items-center md:justify-between text-[10px] uppercase tracking-[0.15em] text-brand-taupe/80 gap-4">
          <p>© {new Date().getFullYear()} Kvell Fine Jewelry House. All privileges reserved.</p>
          <div className="flex items-center space-x-3">
            <a 
              href="https://www.instagram.com/kvell.jewels?utm_source=ig_web_button_share_sheet&igsh=ZDNlZDc0MzIxNw==" 
              target="_blank" 
              rel="noreferrer" 
              className="w-10 h-10 rounded-full border border-brand-brown/30 bg-brand-beige/50 flex items-center justify-center text-brand-brown hover:bg-brand-brown hover:text-brand-beige hover:border-brand-brown transition-all duration-300 group shadow-sm"
              title="Instagram"
              id="footer-social-instagram"
            >
              <Instagram size={18} className="transition-transform group-hover:scale-110" />
            </a>
            
            <a 
              href="https://www.tiktok.com/@kvell.jewels?is_from_webapp=1&sender_device=pc" 
              target="_blank" 
              rel="noreferrer" 
              className="w-10 h-10 rounded-full border border-brand-brown/30 bg-brand-beige/50 flex items-center justify-center text-brand-brown hover:bg-brand-brown hover:text-brand-beige hover:border-brand-brown transition-all duration-300 group shadow-sm"
              title="TikTok"
              id="footer-social-tiktok"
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
              id="footer-social-facebook"
            >
              <Facebook size={18} className="transition-transform group-hover:scale-110" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
