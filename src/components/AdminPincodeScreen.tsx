import React, { useState, useEffect } from "react";
import { Lock, Unlock, ArrowLeft, ShieldCheck, AlertCircle } from "lucide-react";

interface AdminPincodeScreenProps {
  onVerify: () => void;
}

export default function AdminPincodeScreen({ onVerify }: AdminPincodeScreenProps) {
  const [pin, setPin] = useState<string>("");
  const [error, setError] = useState<string | null>(null);
  const [isUnlocked, setIsUnlocked] = useState(false);
  const CORRECT_PIN = "1234";

  // Listen for physical keyboard events
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isUnlocked) return;
      
      if (e.key >= "0" && e.key <= "9") {
        setError(null);
        if (pin.length < 4) {
          setPin((prev) => prev + e.key);
        }
      } else if (e.key === "Backspace") {
        setError(null);
        setPin((prev) => prev.slice(0, -1));
      } else if (e.key === "Enter" && pin.length === 4) {
        verifyPin(pin);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [pin, isUnlocked]);

  // Automatically check PIN when it reaches 4 digits
  useEffect(() => {
    if (pin.length === 4) {
      // Small timeout for visual satisfaction of the last dot filling in
      const timer = setTimeout(() => {
        verifyPin(pin);
      }, 150);
      return () => clearTimeout(timer);
    }
  }, [pin]);

  const handleKeyClick = (digit: string) => {
    if (pin.length < 4 && !isUnlocked) {
      setError(null);
      setPin((prev) => prev + digit);
    }
  };

  const handleBackspace = () => {
    setError(null);
    setPin((prev) => prev.slice(0, -1));
  };

  const handleClear = () => {
    setError(null);
    setPin("");
  };

  const verifyPin = (currentPin: string) => {
    if (currentPin === CORRECT_PIN) {
      setIsUnlocked(true);
      setError(null);
      // Success delay for nice state transition animation
      setTimeout(() => {
        onVerify();
      }, 400);
    } else {
      setError("Invalid administrative credentials. Access Denied.");
      setPin(""); // reset PIN entry
    }
  };

  const handleExit = () => {
    // Clear hash to return to frontpage catalog
    window.location.hash = "";
  };

  return (
    <div 
      className="min-h-[80vh] flex flex-col justify-center items-center px-4 py-12 animate-fade-in"
      id="pincode-gateway-container"
    >
      <div 
        className="w-full max-w-md bg-brand-beige border border-brand-tan/50 p-8 relative shadow-lg text-center"
        id="pincode-box"
      >
        {/* Decorative inner borders consistent with luxury Kvell aesthetic */}
        <div className="absolute inset-2.5 border border-dashed border-brand-brown/15 pointer-events-none" />
        <div className="absolute inset-4 border border-brand-tan/20 pointer-events-none" />
        
        {/* Top Header */}
        <div className="relative z-10 mb-8 space-y-2">
          <div className="mx-auto w-12 h-12 flex items-center justify-center rounded-full bg-brand-brown text-brand-beige mb-4 shadow-md">
            {isUnlocked ? (
              <Unlock size={22} className="animate-pulse" />
            ) : (
              <Lock size={22} />
            )}
          </div>
          <h2 className="text-2xl font-serif tracking-[0.15em] uppercase text-brand-brown">
            Kvell Atelier
          </h2>
          <p className="text-[10px] uppercase font-bold tracking-[0.2em] text-brand-taupe/80">
            Administrative Portal
          </p>
          <div className="h-[1px] w-16 bg-brand-tan/40 mx-auto mt-3" />
        </div>

        {/* PIN Entry Visual Indicators */}
        <div className="relative z-10 space-y-6 mb-8">
          <p className="text-xs text-brand-taupe italic font-serif">
            Please enter your administrative access code
          </p>
          
          <div className="flex justify-center items-center space-x-6 py-2" id="pincode-dots-container">
            {[0, 1, 2, 3].map((index) => {
              const active = pin.length > index;
              return (
                <div 
                  key={index} 
                  className={`w-4-5 h-4-5 rounded-full border-2 transition-all duration-300 ${
                    isUnlocked
                      ? "bg-emerald-700 border-emerald-700 scale-110 shadow-sm"
                      : active 
                        ? "bg-brand-brown border-brand-brown scale-105" 
                        : "border-brand-tan/60 bg-transparent"
                  }`}
                  id={`pincode-dot-${index}`}
                />
              );
            })}
          </div>

          {/* Feedback Section */}
          <div className="h-6 flex items-center justify-center">
            {error && (
              <span className="inline-flex items-center space-x-1.5 text-[10px] uppercase tracking-wider font-semibold text-rose-800 bg-rose-100/50 px-3 py-1 rounded border border-rose-300 animate-bounce">
                <AlertCircle size={12} />
                <span>{error}</span>
              </span>
            )}
            {isUnlocked && (
              <span className="inline-flex items-center space-x-1.5 text-[10px] uppercase tracking-wider font-semibold text-emerald-800 bg-emerald-100/50 px-3 py-1 rounded border border-emerald-300">
                <ShieldCheck size={12} />
                <span>Verification Successful</span>
              </span>
            )}
          </div>
        </div>

        {/* Custom Visual Metallic Keypad */}
        <div className="relative z-10 max-w-xs mx-auto grid grid-cols-3 gap-3 mb-8" id="pincode-keypad">
          {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((num) => (
            <button
              key={num}
              onClick={() => handleKeyClick(num)}
              disabled={isUnlocked}
              className="py-3 bg-brand-parchment/60 hover:bg-brand-brown hover:text-white border border-brand-tan/30 transition-all duration-300 text-brand-brown font-serif text-lg font-medium shadow-sm hover:shadow active:scale-95 disabled:opacity-50"
              id={`pincode-btn-${num}`}
            >
              {num}
            </button>
          ))}
          <button
            onClick={handleClear}
            disabled={isUnlocked || pin.length === 0}
            className="py-3 bg-brand-parchment/30 hover:bg-rose-900/10 hover:text-rose-900 border border-brand-tan/20 transition-colors text-brand-taupe/80 text-[10px] uppercase font-bold tracking-wider active:scale-95 disabled:opacity-50"
            id="pincode-btn-clear"
          >
            Clear
          </button>
          <button
            onClick={() => handleKeyClick("0")}
            disabled={isUnlocked}
            className="py-3 bg-brand-parchment/60 hover:bg-brand-brown hover:text-white border border-brand-tan/30 transition-all duration-300 text-brand-brown font-serif text-lg font-medium shadow-sm hover:shadow active:scale-95 disabled:opacity-50"
            id="pincode-btn-0"
          >
            0
          </button>
          <button
            onClick={handleBackspace}
            disabled={isUnlocked || pin.length === 0}
            className="py-3 bg-brand-parchment/30 hover:bg-brand-brown hover:text-white border border-brand-tan/20 transition-all duration-300 text-brand-taupe/80 text-[10px] uppercase font-bold tracking-wider active:scale-95 disabled:opacity-50"
            id="pincode-btn-backspace"
          >
            Delete
          </button>
        </div>

        {/* Back navigation option */}
        <div className="relative z-10 pt-4 border-t border-brand-tan/30">
          <button
            onClick={handleExit}
            className="inline-flex items-center space-x-2 text-[10px] uppercase font-semibold tracking-[0.25em] text-brand-taupe hover:text-brand-brown transition-colors focus:outline-none"
            id="pincode-exit-btn"
          >
            <ArrowLeft size={12} />
            <span>Return to Boutique Store</span>
          </button>
        </div>
      </div>
    </div>
  );
}
