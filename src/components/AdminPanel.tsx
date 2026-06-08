import React, { useState, useEffect, FormEvent } from "react";
import { Plus, Edit3, Trash2, Tag, Layers, ClipboardList, TrendingDown, DollarSign, Image } from "lucide-react";
import { Category, Product, Order } from "../types";

interface AdminPanelProps {
  categories: Category[];
  products: Product[];
  refreshData: () => Promise<void>;
}

type AdminTab = "products" | "categories" | "orders";

export default function AdminPanel({ categories, products, refreshData }: AdminPanelProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>("products");
  const [orders, setOrders] = useState<Order[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);

  // Forms state
  const [isProductFormOpen, setIsProductFormOpen] = useState(false);
  const [editingProductId, setEditingProductId] = useState<number | null>(null);
  const [prodName, setProdName] = useState("");
  const [prodDescription, setProdDescription] = useState("");
  const [prodCategory, setProdCategory] = useState("");
  const [prodBasePrice, setProdBasePrice] = useState("");
  const [prodDiscount, setProdDiscount] = useState("");
  const [prodImg, setProdImg] = useState("");
  const [prodFeatured, setProdFeatured] = useState(false);

  const [isCategoryFormOpen, setIsCategoryFormOpen] = useState(false);
  const [editingCategoryId, setEditingCategoryId] = useState<number | null>(null);
  const [catName, setCatName] = useState("");
  const [catSlug, setCatSlug] = useState("");
  const [catDesc, setCatDesc] = useState("");

  // Fetch orders from the backend
  const fetchOrders = async () => {
    setLoadingOrders(true);
    try {
      const res = await fetch("/api/orders");
      if (res.ok) {
        const data = await res.json();
        setOrders(data);
      }
    } catch (err) {
      console.error("Failed to fetch boutique order logs:", err);
    } finally {
      setLoadingOrders(false);
    }
  };

  useEffect(() => {
    if (activeTab === "orders") {
      fetchOrders();
    }
  }, [activeTab]);

  // Product CRUD
  const handleLocalImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        alert("To maintain clean database storage, please upload an image smaller than 2MB.");
        return;
      }
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setProdImg(event.target.result as string);
        }
      };
      reader.onerror = () => {
        alert("Failed to read image file.");
      };
      reader.readAsDataURL(file);
    }
  };

  const handleOpenProductCreate = () => {
    setEditingProductId(null);
    setProdName("");
    setProdDescription("");
    setProdCategory(categories[0]?.id.toString() || "");
    setProdBasePrice("");
    setProdDiscount("0");
    setProdImg("https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?q=80&w=600&auto=format&fit=crop");
    setProdFeatured(false);
    setIsProductFormOpen(true);
  };

  const handleOpenProductEdit = (p: Product) => {
    setEditingProductId(p.id);
    setProdName(p.name);
    setProdDescription(p.description);
    setProdCategory(p.category_id.toString());
    setProdBasePrice(p.base_price.toString());
    setProdDiscount(p.discount_amount.toString());
    setProdImg(p.image_url);
    setProdFeatured(p.is_featured);
    setIsProductFormOpen(true);
  };

  const handleSaveProduct = async (e: FormEvent) => {
    e.preventDefault();
    if (!prodName || !prodCategory || isNaN(parseFloat(prodBasePrice))) {
      alert("Name, Category, and Base Price are required!");
      return;
    }

    const payload = {
      name: prodName,
      description: prodDescription,
      category_id: parseInt(prodCategory, 10),
      base_price: parseFloat(prodBasePrice),
      discount_amount: parseFloat(prodDiscount) || 0,
      image_url: prodImg,
      is_featured: prodFeatured,
    };

    try {
      const url = editingProductId ? `/api/products/${editingProductId}` : "/api/products";
      const method = editingProductId ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        setIsProductFormOpen(false);
        await refreshData();
      } else {
        const errorData = await res.json();
        alert(`Error saving piece: ${errorData.error}`);
      }
    } catch (err) {
      console.error(err);
      alert("Failed to connect to the atelier server API.");
    }
  };

  const handleDeleteProduct = async (id: number) => {
    if (!confirm("Are you certain you wish to remove this jewelry piece from inventory?")) return;
    try {
      const res = await fetch(`/api/products/${id}`, { method: "DELETE" });
      if (res.ok) {
        await refreshData();
      } else {
        alert("Failed to delete product.");
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Category CRUD
  const handleOpenCategoryCreate = () => {
    setEditingCategoryId(null);
    setCatName("");
    setCatSlug("");
    setCatDesc("");
    setIsCategoryFormOpen(true);
  };

  const handleOpenCategoryEdit = (c: Category) => {
    setEditingCategoryId(c.id);
    setCatName(c.name);
    setCatSlug(c.slug);
    setCatDesc(c.description);
    setIsCategoryFormOpen(true);
  };

  const handleSaveCategory = async (e: FormEvent) => {
    e.preventDefault();
    if (!catName || !catSlug) {
      alert("Name and slug are required!");
      return;
    }

    const payload = { name: catName, slug: catSlug, description: catDesc };

    try {
      const url = editingCategoryId ? `/api/categories/${editingCategoryId}` : "/api/categories";
      const method = editingCategoryId ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        setIsCategoryFormOpen(false);
        await refreshData();
      } else {
        alert("Failed to save collection category.");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteCategory = async (id: number) => {
    if (
      !confirm(
        "Deleting this category will remove Associated Jewelry Pieces as well. Proceed?"
      )
    )
      return;
    try {
      const res = await fetch(`/api/categories/${id}`, { method: "DELETE" });
      if (res.ok) {
        await refreshData();
      } else {
        alert("Delete category failed.");
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Helper inside forms to auto generate categories slug
  const handleNameChangeGenerateSlug = (val: string) => {
    setCatName(val);
    setCatSlug(val.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, ""));
  };

  const formatNPR = (amount: number) => {
    return new Intl.NumberFormat("en-NP", {
      style: "currency",
      currency: "NPR",
      minimumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 animate-fade-in" id="admin-panel">
      
      {/* Upper Deck Stats / Header */}
      <div className="mb-10 text-center sm:text-left flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-brand-tan/40 pb-8">
        <div>
          <h1 className="text-3xl font-serif font-light tracking-wider text-brand-brown uppercase">
            Control Atelier
          </h1>
          <p className="text-xs text-brand-taupe uppercase tracking-[0.2em] mt-1.5">
            Database Administration & Custom Inventory Settings
          </p>
        </div>
        <div className="mt-4 sm:mt-0 flex flex-wrap justify-center gap-4">
          <div className="bg-brand-beige border border-brand-tan/40 px-6 py-4 rounded-none text-center min-w-[140px] relative">
            <div className="absolute inset-1 border border-dashed border-brand-brown/20 pointer-events-none" />
            <span className="block text-[9px] uppercase tracking-[0.2em] text-brand-taupe font-bold mb-1">Total Pieces</span>
            <span className="font-serif text-xl font-light text-brand-brown">{products.length}</span>
          </div>
          <div className="bg-brand-beige border border-brand-tan/40 px-6 py-4 rounded-none text-center min-w-[140px] relative">
            <div className="absolute inset-1 border border-dashed border-brand-brown/20 pointer-events-none" />
            <span className="block text-[9px] uppercase tracking-[0.2em] text-brand-taupe font-bold mb-1">Collections</span>
            <span className="font-serif text-xl font-light text-brand-brown">{categories.length}</span>
          </div>
        </div>
      </div>

      {/* Admin Module Tabs */}
      <div className="flex border-b border-brand-tan/40 mb-8 overflow-x-auto space-x-1 sm:space-x-8" id="admin-tabs">
        <button
          onClick={() => setActiveTab("products")}
          className={`pb-4 px-2 text-xs uppercase tracking-[0.2em] font-bold transition-all duration-300 flex items-center space-x-2 border-b-2 outline-none cursor-pointer ${
            activeTab === "products"
              ? "border-brand-brown text-brand-brown"
              : "border-transparent text-brand-taupe/70 hover:text-brand-brown"
          }`}
          id="admin-products-tab"
        >
          <Layers size={13} />
          <span>Jewelry Pieces</span>
        </button>

        <button
          onClick={() => setActiveTab("categories")}
          className={`pb-4 px-2 text-xs uppercase tracking-[0.2em] font-bold transition-all duration-300 flex items-center space-x-2 border-b-2 outline-none cursor-pointer ${
            activeTab === "categories"
              ? "border-brand-brown text-brand-brown"
              : "border-transparent text-brand-taupe/70 hover:text-brand-brown"
          }`}
          id="admin-categories-tab"
        >
          <Tag size={13} />
          <span>Categories</span>
        </button>

        <button
          onClick={() => setActiveTab("orders")}
          className={`pb-4 px-2 text-xs uppercase tracking-[0.2em] font-bold transition-all duration-300 flex items-center space-x-2 border-b-2 outline-none cursor-pointer ${
            activeTab === "orders"
              ? "border-brand-brown text-brand-brown"
              : "border-transparent text-brand-taupe/70 hover:text-brand-brown"
          }`}
          id="admin-orders-tab"
        >
          <ClipboardList size={13} />
          <span>Orders Log</span>
        </button>
      </div>

      {/* ================================== */}
      {/* 1. PRODUCTS TAB PANEL */}
      {/* ================================== */}
      {activeTab === "products" && (
            <div className="space-y-6" id="products-inventory-panel">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <h2 className="text-sm font-serif tracking-widest text-brand-brown uppercase font-light italic">
              Product List
            </h2>
            <button
              onClick={handleOpenProductCreate}
              className="bg-brand-brown hover:bg-brand-taupe text-white text-[10px] tracking-[0.2em] uppercase font-bold py-2.5 px-5 flex items-center space-x-2 rounded-none transition-all duration-300 cursor-pointer w-fit"
              id="admin-create-product-btn"
            >
              <Plus size={14} className="text-brand-beige" />
              <span>Add Fine Piece</span>
            </button>
          </div>

          {/* Products List Table */}
          <div className="bg-brand-beige border border-brand-tan/40 overflow-hidden rounded-none shadow-none">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-brand-parchment text-[10px] uppercase font-mono tracking-widest text-brand-taupe border-b border-brand-tan/40">
                    <th className="py-4 px-6 font-semibold">Jewelry Details</th>
                    <th className="py-4 px-6 font-semibold">Collection</th>
                    <th className="py-4 px-6 font-semibold text-right">Retail Price</th>
                    <th className="py-4 px-6 font-semibold text-right">Active Discount</th>
                    <th className="py-4 px-6 font-semibold text-right">Final Price</th>
                    <th className="py-4 px-6 font-semibold text-center">Settings</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-brand-tan/20 text-xs text-brand-brown" id="products-table-body">
                  {products.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-12 text-center text-brand-taupe font-sans">
                        No products are currently catalogued in this salon.
                      </td>
                    </tr>
                  ) : (
                    products.map((prod) => {
                      const catName = categories.find((c) => c.id === prod.category_id)?.name || "Uncategorized";
                      const discountAmount = prod.discount_amount || 0;
                      const discountedFinal = prod.base_price - discountAmount;
                      const hasDiscount = discountAmount > 0;

                      return (
                        <tr key={prod.id} className="hover:bg-brand-parchment/40 transition-colors">
                          <td className="py-4 px-6 flex items-center space-x-3.5 min-w-[250px]">
                            <div className="relative w-10 h-10 border border-brand-tan/30 bg-brand-parchment p-0.5 shrink-0 select-none">
                              <div className="absolute inset-0.5 border border-dashed border-brand-brown/15 pointer-events-none" />
                              <img
                                src={prod.image_url}
                                alt={prod.name}
                                className="w-full h-full object-cover"
                                referrerPolicy="no-referrer"
                              />
                            </div>
                            <div>
                              <span className="font-serif text-sm font-light text-brand-brown block">{prod.name}</span>
                              {prod.is_featured && (
                                <span className="bg-brand-parchment text-brand-brown border border-brand-tan/30 text-[8px] tracking-widest uppercase font-bold px-2 py-0.5 mt-0.5 inline-block rounded-none">
                                  Featured Home
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="py-4 px-6 font-sans text-brand-taupe">
                            {catName}
                          </td>
                          <td className="py-4 px-6 text-right font-mono font-medium text-brand-taupe/80">
                            {formatNPR(prod.base_price)}
                          </td>
                          <td className="py-4 px-6 text-right font-mono font-medium text-brand-brown">
                            {hasDiscount ? `-${formatNPR(discountAmount)}` : "—"}
                          </td>
                          <td className="py-4 px-6 text-right font-mono font-bold text-brand-brown">
                            {formatNPR(discountedFinal)}
                          </td>
                          <td className="py-4 px-6 text-center">
                            <div className="flex items-center justify-center space-x-2">
                              <button
                                onClick={() => handleOpenProductEdit(prod)}
                                className="p-2 border border-brand-tan/40 text-brand-taupe hover:text-brand-brown hover:border-brand-brown transition-colors rounded-none bg-transparent cursor-pointer"
                                title="Edit Product Specs"
                                id={`edit-prod-btn-${prod.id}`}
                              >
                                <Edit3 size={11} />
                              </button>
                              <button
                                onClick={() => handleDeleteProduct(prod.id)}
                                className="p-2 border border-brand-tan/40 text-brand-taupe hover:text-red-700 hover:border-red-300 transition-colors rounded-none bg-transparent cursor-pointer"
                                title="Remove item"
                                id={`delete-prod-btn-${prod.id}`}
                              >
                                <Trash2 size={11} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* ================================== */}
          {/* PRODUCT FORM OVERLAY MODAL */}
          {/* ================================== */}
          {isProductFormOpen && (
            <div className="fixed inset-0 bg-brand-brown/30 backdrop-blur-xs flex items-center justify-center z-50 p-4" id="product-form-modal">
              <div className="bg-brand-beige shadow-2xl w-full max-w-xl border border-brand-tan/40 rounded-none overflow-hidden relative">
                {/* Visual geometric border accent */}
                <div className="absolute inset-2 border border-dashed border-brand-brown/20 pointer-events-none z-0" />
                
                <div className="px-6 py-5 bg-brand-brown text-white flex justify-between items-center relative z-10">
                  <h3 className="font-serif tracking-widest text-[11px] uppercase text-brand-beige">
                    {editingProductId ? "Update Fine Piece" : "Catalog New Piece"}
                  </h3>
                  <button onClick={() => setIsProductFormOpen(false)} className="text-white/60 hover:text-brand-beige cursor-pointer" id="close-prod-modal">
                    —
                  </button>
                </div>
                
                <form onSubmit={handleSaveProduct} className="p-6 space-y-4 relative z-10">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="col-span-1 sm:col-span-2 space-y-1">
                      <label htmlFor="prodNameInput" className="block text-[9px] uppercase tracking-[0.2em] text-brand-taupe font-bold">
                        Jewelry Piece Name *
                      </label>
                      <input
                        id="prodNameInput"
                        type="text"
                        required
                        value={prodName}
                        onChange={(e) => setProdName(e.target.value)}
                        className="w-full bg-brand-parchment border border-brand-tan/40 px-4 py-2.5 text-xs focus:outline-none focus:border-brand-brown rounded-none transition-all placeholder-brand-taupe/40 text-brand-brown"
                        placeholder="e.g. Aurelia Gold Ring"
                      />
                    </div>

                    <div className="space-y-1">
                      <label htmlFor="prodCategoryDropdown" className="block text-[9px] uppercase tracking-[0.2em] text-brand-taupe font-bold">
                        Collections Category *
                      </label>
                      <select
                        id="prodCategoryDropdown"
                        required
                        value={prodCategory}
                        onChange={(e) => setProdCategory(e.target.value)}
                        className="w-full bg-brand-parchment border border-brand-tan/40 px-4 py-2.5 text-xs focus:outline-none focus:border-brand-brown rounded-none transition-all text-brand-brown"
                      >
                        {categories.map((c) => (
                           <option key={c.id} value={c.id}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="flex items-center space-x-2 pt-5 select-none">
                      <input
                        type="checkbox"
                        id="prodFeaturedInput"
                        checked={prodFeatured}
                        onChange={(e) => setProdFeatured(e.target.checked)}
                        className="accent-brand-brown w-3.5 h-3.5 cursor-pointer rounded-none"
                      />
                      <label htmlFor="prodFeaturedInput" className="text-[9px] uppercase tracking-[0.2em] text-brand-taupe font-bold cursor-pointer">
                        Feature on Hero Grid
                      </label>
                    </div>

                    <div className="space-y-1">
                      <label htmlFor="prodBasePriceInput" className="block text-[9px] uppercase tracking-[0.2em] text-brand-taupe font-bold">
                        Base Price (NPR) *
                      </label>
                      <div className="relative">
                        <span className="absolute left-3 top-2.5 text-brand-taupe/70 text-xs"><DollarSign size={10} /></span>
                        <input
                          id="prodBasePriceInput"
                          type="number"
                          step="0.01"
                          required
                          value={prodBasePrice}
                          onChange={(e) => setProdBasePrice(e.target.value)}
                          className="w-full bg-brand-parchment border-brand-tan/40 border px-4 py-2.5 pl-7 pr-3 text-xs focus:outline-none focus:border-brand-brown rounded-none transition-all text-brand-brown"
                          placeholder="e.g. 150000"
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label htmlFor="prodDiscountInput" className="block text-[9px] uppercase tracking-[0.2em] text-brand-taupe font-bold">
                        Discount Amount (NPR)
                      </label>
                      <div className="relative">
                        <span className="absolute left-3 top-2.5 text-brand-taupe/70 text-xs"><TrendingDown size={10} /></span>
                        <input
                          id="prodDiscountInput"
                          type="number"
                          step="0.01"
                          value={prodDiscount}
                          onChange={(e) => setProdDiscount(e.target.value)}
                          className="w-full bg-brand-parchment border-brand-tan/40 border px-4 py-2.5 pl-7 pr-3 text-xs focus:outline-none focus:border-brand-brown rounded-none transition-all text-brand-brown"
                          placeholder="e.g. 10000"
                        />
                      </div>
                    </div>

                    <div className="col-span-1 sm:col-span-2 space-y-1">
                      <label htmlFor="prodImgInput" className="block text-[9px] uppercase tracking-[0.2em] text-brand-taupe font-bold">
                        Image File Path or Web URL *
                      </label>
                      <div className="relative">
                        <span className="absolute left-3 top-2.5 text-brand-taupe/60 text-xs"><Image size={11} /></span>
                        <input
                          id="prodImgInput"
                          type="text"
                          required
                          value={prodImg}
                          onChange={(e) => setProdImg(e.target.value)}
                          className="w-full bg-brand-parchment border border-brand-tan/40 pl-8 pr-3 py-2.5 text-xs focus:outline-none focus:border-brand-brown rounded-none transition-all text-brand-brown font-mono"
                          placeholder="e.g. /assets/my_ring.jpg or https://images..."
                        />
                      </div>

                      {/* Local File Upload Dropzone/Uploader */}
                      <div className="pt-2">
                        <span className="block text-[8px] uppercase tracking-widest text-brand-taupe/60 font-medium mb-1.5">— OR UPLOAD YOUR OWN JEWELRY IMAGE DIRECTLY —</span>
                        <div className="border border-dashed border-brand-tan/60 p-4 bg-brand-parchment/60 hover:bg-brand-parchment hover:border-brand-brown transition-all flex flex-col items-center justify-center text-center cursor-pointer relative group">
                          <input
                            type="file"
                            accept="image/*"
                            id="localImageChooser"
                            onChange={handleLocalImageUpload}
                            className="absolute inset-0 opacity-0 cursor-pointer z-10"
                          />
                          <div className="flex flex-col items-center space-y-1">
                            <Plus size={16} className="text-brand-taupe group-hover:text-brand-brown transition-colors" />
                            <span className="text-[10px] text-brand-taupe font-sans font-medium group-hover:text-brand-brown transition-colors">Click to Browse local files or drag image here</span>
                            <span className="text-[8px] text-brand-taupe/50 italic">Saves directly into your database (supported formats: JPG, PNG, WEBP, SVG)</span>
                          </div>
                        </div>
                      </div>

                      {/* Display image preview if set */}
                      {prodImg && (
                        <div className="pt-2 flex items-center space-x-3 bg-brand-parchment border border-brand-tan/30 p-2 text-[10px]">
                          <div className="relative w-12 h-12 bg-white border border-brand-tan/40 p-0.5 shrink-0 select-none">
                            <img
                              src={prodImg}
                              alt="New jeweled upload preview"
                              className="w-full h-full object-cover"
                              referrerPolicy="no-referrer"
                            />
                          </div>
                          <div className="flex-1 min-w-0">
                            <span className="block text-brand-brown font-semibold uppercase tracking-wider text-[9px]">Image Selection Live Preview</span>
                            <span className="block text-brand-taupe truncate max-w-xs font-mono">{prodImg.startsWith("data:") ? "Direct Base64 encoded asset sequence" : prodImg}</span>
                          </div>
                          <button
                            type="button"
                            onClick={() => setProdImg("")}
                            className="text-red-700 font-sans font-bold hover:underline cursor-pointer bg-transparent border-none"
                          >
                            Clear
                          </button>
                        </div>
                      )}
                    </div>

                    <div className="col-span-1 sm:col-span-2 flex flex-col space-y-1">
                      <label htmlFor="prodDescInput" className="block text-[9px] uppercase tracking-[0.2em] text-brand-taupe font-bold">
                        Narrative Description
                      </label>
                      <textarea
                        id="prodDescInput"
                        rows={3}
                        value={prodDescription}
                        onChange={(e) => setProdDescription(e.target.value)}
                        className="w-full bg-brand-parchment border border-brand-tan/40 px-4 py-2.5 text-xs focus:outline-none focus:border-brand-brown rounded-none transition-all resize-none text-brand-brown"
                        placeholder="Write dynamic craft descriptions..."
                      />
                    </div>
                  </div>

                  <div className="flex justify-end space-x-3 pt-5 border-t border-brand-tan/20">
                    <button
                      type="button"
                      onClick={() => setIsProductFormOpen(false)}
                      className="px-5 py-2.5 text-brand-taupe border border-brand-tan/40 text-[10px] uppercase tracking-[0.2em] font-medium rounded-none hover:bg-brand-parchment transition-colors cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-6 py-2.5 text-white bg-brand-brown hover:bg-brand-taupe text-[10px] uppercase tracking-[0.2em] font-bold rounded-none transition-colors cursor-pointer"
                      id="save-prod-submit"
                    >
                      {editingProductId ? "Save Changes" : "Save and File"}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ================================== */}
      {/* 2. CATEGORIES TAB PANEL */}
      {/* ================================== */}
      {activeTab === "categories" && (
        <div className="space-y-6" id="categories-panel">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <h2 className="text-sm font-serif tracking-widest text-brand-brown uppercase font-light italic">
              Collection Categories
            </h2>
            <button
              onClick={handleOpenCategoryCreate}
              className="bg-brand-brown hover:bg-brand-taupe text-white text-[10px] tracking-[0.2em] uppercase font-bold py-2.5 px-5 flex items-center space-x-2 rounded-none transition-all duration-300 cursor-pointer w-fit"
              id="admin-create-cat-btn"
            >
              <Plus size={14} className="text-brand-beige" />
              <span>Add Collection</span>
            </button>
          </div>

          <div className="bg-brand-beige border border-brand-tan/40 overflow-hidden rounded-none shadow-none">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-brand-parchment text-[10px] uppercase font-mono tracking-widest text-brand-taupe border-b border-brand-tan/40">
                  <th className="py-4 px-6 font-semibold">Category Name</th>
                  <th className="py-4 px-6 font-semibold">Database slug</th>
                  <th className="py-4 px-6 font-semibold">Description Label</th>
                  <th className="py-4 px-6 font-semibold text-center">Settings</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-tan/20 text-xs text-brand-brown" id="categories-table-body">
                {categories.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-12 text-center text-brand-taupe font-sans">
                      No collections are configured.
                    </td>
                  </tr>
                ) : (
                  categories.map((cat) => (
                    <tr key={cat.id} className="hover:bg-brand-parchment/40 transition-colors">
                      <td className="py-4 px-6 font-serif font-light text-brand-brown text-sm">
                        {cat.name}
                      </td>
                      <td className="py-4 px-6 font-mono text-brand-brown tracking-wider text-[11px] uppercase font-semibold">
                        {cat.slug}
                      </td>
                      <td className="py-4 px-6 text-brand-taupe font-light max-w-sm truncate">
                        {cat.description || "—"}
                      </td>
                      <td className="py-4 px-6 text-center">
                        <div className="flex items-center justify-center space-x-2">
                          <button
                            onClick={() => handleOpenCategoryEdit(cat)}
                            className="p-2 border border-brand-tan/40 text-brand-taupe hover:text-brand-brown hover:border-brand-brown transition-colors rounded-none bg-transparent cursor-pointer"
                            title="Edit Category Details"
                            id={`edit-cat-btn-${cat.id}`}
                          >
                            <Edit3 size={11} />
                          </button>
                          <button
                            onClick={() => handleDeleteCategory(cat.id)}
                            className="p-2 border border-brand-tan/40 text-brand-taupe hover:text-red-700 hover:border-red-300 transition-colors rounded-none bg-transparent cursor-pointer"
                            title="Remove Category"
                            id={`delete-cat-btn-${cat.id}`}
                          >
                            <Trash2 size={11} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* CATEGORY FORM MODAL */}
          {isCategoryFormOpen && (
            <div className="fixed inset-0 bg-brand-brown/30 backdrop-blur-xs flex items-center justify-center z-50 p-4" id="category-form-modal">
              <div className="bg-brand-beige shadow-2xl w-full max-w-sm border border-brand-tan/40 rounded-none overflow-hidden relative">
                <div className="absolute inset-2 border border-dashed border-brand-brown/20 pointer-events-none z-0" />
                
                <div className="px-6 py-5 bg-brand-brown text-white flex justify-between items-center relative z-10">
                  <h3 className="font-serif tracking-widest text-[11px] uppercase text-brand-beige">
                    {editingCategoryId ? "Update Collection Specs" : "Add Collection Type"}
                  </h3>
                  <button onClick={() => setIsCategoryFormOpen(false)} className="text-white/60 hover:text-brand-beige cursor-pointer" id="close-cat-modal">
                    —
                  </button>
                </div>

                <form onSubmit={handleSaveCategory} className="p-6 space-y-4 relative z-10">
                  <div className="space-y-1">
                    <label htmlFor="catNameInput" className="block text-[9px] uppercase tracking-[0.2em] text-brand-taupe font-bold">
                      Collection Name *
                    </label>
                    <input
                      id="catNameInput"
                      type="text"
                      required
                      value={catName}
                      onChange={(e) => handleNameChangeGenerateSlug(e.target.value)}
                      className="w-full bg-brand-parchment border border-brand-tan/40 px-4 py-2.5 text-xs focus:outline-none focus:border-brand-brown rounded-none transition-all placeholder-brand-taupe/40 text-brand-brown"
                      placeholder="e.g. Statement Rings"
                    />
                  </div>

                  <div className="space-y-1">
                    <label htmlFor="catSlugInput" className="block text-[9px] uppercase tracking-[0.2em] text-brand-taupe font-bold">
                      Slug * (Auto-generated link parameter)
                    </label>
                    <input
                      id="catSlugInput"
                      type="text"
                      required
                      value={catSlug}
                      onChange={(e) => setCatSlug(e.target.value)}
                      className="w-full bg-brand-parchment border border-brand-tan/40 px-4 py-2.5 text-xs focus:outline-none focus:border-brand-brown rounded-none transition-all font-mono text-brand-brown"
                      placeholder="e.g. statement-rings"
                    />
                  </div>

                  <div className="space-y-1">
                    <label htmlFor="catDescInput" className="block text-[9px] uppercase tracking-[0.2em] text-brand-taupe font-bold">
                      Tagline / description
                    </label>
                    <textarea
                      id="catDescInput"
                      rows={3}
                      value={catDesc}
                      onChange={(e) => setCatDesc(e.target.value)}
                      className="w-full bg-brand-parchment border border-brand-tan/40 px-4 py-2.5 text-xs focus:outline-none focus:border-brand-brown rounded-none transition-all resize-none text-brand-brown"
                      placeholder="Describe this collection's fine characteristics..."
                    />
                  </div>

                  <div className="flex justify-end space-x-3 pt-5 border-t border-brand-tan/20">
                    <button
                      type="button"
                      onClick={() => setIsCategoryFormOpen(false)}
                      className="px-5 py-2.5 text-brand-taupe border border-brand-tan/40 text-[10px] uppercase tracking-[0.2em] font-medium rounded-none hover:bg-brand-parchment transition-colors cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-6 py-2.5 text-white bg-brand-brown hover:bg-brand-taupe text-[10px] uppercase tracking-[0.2em] font-bold rounded-none transition-colors cursor-pointer"
                      id="save-cat-submit"
                    >
                      Save Collection
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ================================== */}
      {/* 3. CAPTURED ORDERS TAB PANEL */}
      {/* ================================== */}
      {activeTab === "orders" && (
        <div className="space-y-6" id="orders-log-panel">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-serif tracking-widest text-brand-brown uppercase font-light italic">
              Checkout & Purchases Log
            </h2>
            <button
              onClick={fetchOrders}
              className="text-[9px] uppercase tracking-[0.2em] border border-brand-tan/40 bg-transparent hover:border-brand-brown hover:bg-brand-brown hover:text-white transition-all font-bold py-1.5 px-4 rounded-none cursor-pointer text-brand-brown"
              id="refresh-orders-btn"
            >
              Sync Records
            </button>
          </div>

          <div className="bg-brand-beige border border-brand-tan/40 overflow-hidden rounded-none shadow-none">
            {loadingOrders ? (
              <div className="py-20 text-center text-brand-taupe">Fetching Kvell registers...</div>
            ) : orders.length === 0 ? (
              <div className="py-20 text-center text-brand-taupe font-light italic text-xs">
                No orders have been submitted yet. Submitting an order from the cart will log the data here.
              </div>
            ) : (
              <div className="divide-y divide-brand-tan/20">
                {orders.map((ord) => (
                  <div key={ord.id} className="p-6 hover:bg-brand-parchment/35 transition-colors">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-brand-tan/20 pb-3 mb-4">
                      <div>
                        <span className="font-mono text-xs font-semibold text-brand-brown block uppercase tracking-wider">{ord.id}</span>
                        <div className="text-[10px] text-brand-taupe/60 mt-1 uppercase tracking-wider font-semibold">
                          Placed: <span className="font-medium text-brand-brown">{new Date(ord.createdAt).toLocaleString()}</span>
                        </div>
                      </div>
                      <div className="text-right sm:text-right">
                        <span className="text-[9px] text-brand-taupe/65 uppercase tracking-widest block font-bold">Grand Total</span>
                        <span className="font-serif text-base font-light text-brand-brown">{formatNPR(ord.total)}</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs font-medium">
                      <div>
                        <span className="block text-[9px] uppercase tracking-[0.2em] text-brand-taupe font-bold mb-2">Customer Credentials</span>
                        <div className="bg-brand-parchment p-4 border border-brand-tan/40 rounded-none">
                          <p className="font-bold text-brand-brown font-sans">{ord.customerName}</p>
                          <p className="text-brand-taupe/80 font-medium">{ord.customerEmail}</p>
                        </div>
                      </div>

                      <div>
                        <span className="block text-[9px] uppercase tracking-[0.2em] text-brand-taupe font-bold mb-2">Order Line Items</span>
                        <div className="space-y-3 max-h-[150px] overflow-y-auto">
                          {ord.items.map((item, idx) => {
                            const unitPrice = item.product.base_price - (item.product.discount_amount || 0);
                            return (
                              <div key={idx} className="flex items-center space-x-3 bg-brand-parchment border border-brand-tan/40 p-2 text-[11px] rounded-none">
                                <div className="relative w-8 h-8 bg-brand-beige border border-brand-tan/30 p-0.5 shrink-0">
                                  <div className="absolute inset-0.5 border border-dashed border-brand-brown/15 pointer-events-none" />
                                  <img
                                    src={item.product.image_url}
                                    alt={item.product.name}
                                    className="w-full h-full object-cover grayscale opacity-95"
                                    referrerPolicy="no-referrer"
                                  />
                                </div>
                                <div className="flex-1 min-w-0">
                                  <p className="font-serif text-brand-brown tracking-wide truncate">{item.product.name}</p>
                                  <p className="font-mono text-[10px] text-brand-taupe mt-0.5">
                                    {item.quantity} x {formatNPR(unitPrice)}
                                  </p>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
