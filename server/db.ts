import fs from "fs";
import path from "path";
import mysql from "mysql2/promise";
import { Category, Product, Order } from "../src/types";

const DB_FILE_PATH = path.join(process.cwd(), "data", "db_store.json");

// Default seeding data mimicking schema.sql
const DEFAULT_CATEGORIES: Category[] = [
  { id: 1, name: "Earrings", slug: "earrings", description: "Refined drop, hoop, and stud styles adorned with meticulous detailing." },
  { id: 2, name: "Necklaces", slug: "necklaces", description: "Stunning solid gold chains, gemstone pendants, and collar statement-pieces." },
  { id: 3, name: "Bracelets", slug: "bracelets", description: "Structured bangles, delicate link chains, and cuff designs crafted to gleam." },
  { id: 4, name: "Rings", slug: "rings", description: "Exceptional bands, solitaire rings, and pavé collections of quiet luxury." }
];

const DEFAULT_PRODUCTS: Product[] = [
  {
    id: 1,
    name: "Aurelia Drop Earrings",
    description: "Sculpted in 18k yellow gold, these fluid drop earrings mimic the natural, organic flow of liquid metal. Lightweight yet robustly statement.",
    category_id: 1,
    base_price: 1450.00,
    discount_amount: 150.00,
    image_url: "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?q=80&w=600&auto=format&fit=crop",
    is_featured: true
  },
  {
    id: 2,
    name: "Siren Baroque Pearl Drops",
    description: "Selected with precision, each unique fresh-water baroque pearl is accented by a hand-set diamond cluster atop a gold stem.",
    category_id: 1,
    base_price: 1950.00,
    discount_amount: 0.00,
    image_url: "https://images.unsplash.com/photo-1596944210900-34fa3df31519?q=80&w=600&auto=format&fit=crop",
    is_featured: false
  },
  {
    id: 3,
    name: "Elysian Link Necklace",
    description: "Bold yet elegant. A heavy, hand-polished 18k gold flat curb link necklace that lies beautifully flat against the collarbone.",
    category_id: 2,
    base_price: 4200.00,
    discount_amount: 450.00,
    image_url: "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?q=80&w=600&auto=format&fit=crop",
    is_featured: true
  },
  {
    id: 4,
    name: "Solstice Radiant Pendant",
    description: "A brilliant-cut golden citrine captured within a secure, custom-sculpted bevel setting. Suspended from an ultra-fine 16-inch rope chain.",
    category_id: 2,
    base_price: 2100.00,
    discount_amount: 0.00,
    image_url: "https://images.unsplash.com/photo-1611085583191-a3b1a3a355db?q=80&w=600&auto=format&fit=crop",
    is_featured: false
  },
  {
    id: 5,
    name: "Astral Tapered Cuff",
    description: "A minimal, tapered open bangle that hugs the wrist with exquisite tension. Perfect for stacking or standing proudly as a solo statement.",
    category_id: 3,
    base_price: 2800.00,
    discount_amount: 200.00,
    image_url: "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?q=80&w=600&auto=format&fit=crop",
    is_featured: true
  },
  {
    id: 6,
    name: "Petite Hammered Bangle",
    description: "Dainty interlocking delicate circles with a hand-hammered organic finish. Fastens with our signature bespoke T-bar toggle clasp.",
    category_id: 3,
    base_price: 980.00,
    discount_amount: 0.00,
    image_url: "https://images.unsplash.com/photo-1573408301185-9146fe634ad0?q=80&w=600&auto=format&fit=crop",
    is_featured: false
  },
  {
    id: 7,
    name: "Ascent Ridge Band",
    description: "A structural, chisel-carved band featuring architectural lines. A luxurious weight of pure 18k solid gold.",
    category_id: 4,
    base_price: 1650.00,
    discount_amount: 0.00,
    image_url: "https://images.unsplash.com/photo-1605100804763-247f67b3557e?q=80&w=600&auto=format&fit=crop",
    is_featured: true
  },
  {
    id: 8,
    name: "Adria Baguette Diamond Ring",
    description: "Three conflict-free baguette-cut diamonds arrayed horizontally in a modern bezel on a rounded knife-edge solid platinum band.",
    category_id: 4,
    base_price: 3400.00,
    discount_amount: 300.00,
    image_url: "https://images.unsplash.com/photo-1603561591411-07134e71a2a9?q=80&w=600&auto=format&fit=crop",
    is_featured: false
  }
];

interface FileSchema {
  categories: Category[];
  products: Product[];
  orders: Order[];
}

// Ensure the local JSON file database directory exists and files are initialized.
function initLocalStore(): FileSchema {
  const dir = path.dirname(DB_FILE_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  if (!fs.existsSync(DB_FILE_PATH)) {
    const data: FileSchema = {
      categories: DEFAULT_CATEGORIES,
      products: DEFAULT_PRODUCTS,
      orders: []
    };
    fs.writeFileSync(DB_FILE_PATH, JSON.stringify(data, null, 2), "utf-8");
    return data;
  }

  try {
    const content = fs.readFileSync(DB_FILE_PATH, "utf-8");
    const parsed = JSON.parse(content) as FileSchema;
    // ensure tables are populated
    if (!parsed.categories || parsed.categories.length === 0) parsed.categories = DEFAULT_CATEGORIES;
    if (!parsed.products || parsed.products.length === 0) parsed.products = DEFAULT_PRODUCTS;
    if (!parsed.orders) parsed.orders = [];
    return parsed;
  } catch (err) {
    const data: FileSchema = {
      categories: DEFAULT_CATEGORIES,
      products: DEFAULT_PRODUCTS,
      orders: []
    };
    fs.writeFileSync(DB_FILE_PATH, JSON.stringify(data, null, 2), "utf-8");
    return data;
  }
}

function writeLocalStore(data: FileSchema) {
  try {
    fs.writeFileSync(DB_FILE_PATH, JSON.stringify(data, null, 2), "utf-8");
  } catch (err) {
    console.error("Failed to write to local e-commerce store:", err);
  }
}

// Database helper using environmental config to decide whether to query MySQL
let mysqlPool: mysql.Pool | null = null;

function getMySQLPool(): mysql.Pool | null {
  const useMySQL = process.env.USE_MYSQL === "true";
  if (!useMySQL) return null;

  if (!mysqlPool) {
    try {
      mysqlPool = mysql.createPool({
        host: process.env.DB_HOST || "localhost",
        user: process.env.DB_USER || "root",
        password: process.env.DB_PASSWORD || "",
        database: process.env.DB_NAME || "kvell_db",
        waitForConnections: true,
        connectionLimit: 10,
        queueLimit: 0
      });
      console.log("Connected to MySQL successfully!");
    } catch (err) {
      console.error("MySQL connection pool creation failed, defaulting to Local JSON database. Error:", err);
      mysqlPool = null;
    }
  }
  return mysqlPool;
}

// Category Services
export async function getCategories(): Promise<Category[]> {
  const pool = getMySQLPool();
  if (pool) {
    try {
      const [rows] = await pool.query<mysql.RowDataPacket[]>("SELECT * FROM categories ORDER BY id ASC");
      return rows as Category[];
    } catch (err) {
      console.error("MySQL getCategories failed, falling back to JSON:", err);
    }
  }

  const data = initLocalStore();
  return data.categories;
}

export async function addCategory(name: string, slug: string, description: string): Promise<Category> {
  const pool = getMySQLPool();
  if (pool) {
    try {
      const [result] = await pool.query<mysql.ResultSetHeader>(
        "INSERT INTO categories (name, slug, description) VALUES (?, ?, ?)",
        [name, slug, description]
      );
      return { id: result.insertId, name, slug, description };
    } catch (err) {
      console.error("MySQL addCategory failed, falling back to JSON:", err);
    }
  }

  const data = initLocalStore();
  const nextId = data.categories.length > 0 ? Math.max(...data.categories.map(c => c.id)) + 1 : 1;
  const newCat: Category = { id: nextId, name, slug, description };
  data.categories.push(newCat);
  writeLocalStore(data);
  return newCat;
}

export async function updateCategory(id: number, name: string, slug: string, description: string): Promise<Category | null> {
  const pool = getMySQLPool();
  if (pool) {
    try {
      await pool.query(
        "UPDATE categories SET name = ?, slug = ?, description = ? WHERE id = ?",
        [name, slug, description, id]
      );
      return { id, name, slug, description };
    } catch (err) {
      console.error("MySQL updateCategory failed, falling back to JSON:", err);
    }
  }

  const data = initLocalStore();
  const index = data.categories.findIndex(c => c.id === id);
  if (index === -1) return null;
  const updated: Category = { id, name, slug, description };
  data.categories[index] = updated;
  writeLocalStore(data);
  return updated;
}

export async function deleteCategory(id: number): Promise<boolean> {
  const pool = getMySQLPool();
  if (pool) {
    try {
      // Note: deleting category might be restricted if products exist
      await pool.query("DELETE FROM categories WHERE id = ?", [id]);
      return true;
    } catch (err) {
      console.error("MySQL deleteCategory failed, falling back to JSON:", err);
    }
  }

  const data = initLocalStore();
  const originalLength = data.categories.length;
  data.categories = data.categories.filter(c => c.id !== id);
  // Also delete associated products or set their category to an empty one or delete cascades
  data.products = data.products.filter(p => p.category_id !== id);
  writeLocalStore(data);
  return data.categories.length < originalLength;
}

// Product Services
export async function getProducts(categoryId?: number): Promise<Product[]> {
  const pool = getMySQLPool();
  if (pool) {
    try {
      let query = "SELECT * FROM products";
      const params: any[] = [];
      if (categoryId !== undefined) {
        query += " WHERE category_id = ?";
        params.push(categoryId);
      }
      query += " ORDER BY id DESC";
      const [rows] = await pool.query<mysql.RowDataPacket[]>(query, params);
      return rows as Product[];
    } catch (err) {
      console.error("MySQL getProducts failed, falling back to JSON:", err);
    }
  }

  const data = initLocalStore();
  let result = data.products;
  if (categoryId !== undefined) {
    result = result.filter(p => p.category_id === categoryId);
  }
  return result;
}

export async function getProductById(id: number): Promise<Product | null> {
  const pool = getMySQLPool();
  if (pool) {
    try {
      const [rows] = await pool.query<mysql.RowDataPacket[]>("SELECT * FROM products WHERE id = ?", [id]);
      if (rows.length > 0) return rows[0] as Product;
      return null;
    } catch (err) {
      console.error("MySQL getProductById failed, falling back to JSON:", err);
    }
  }

  const data = initLocalStore();
  const product = data.products.find(p => p.id === id);
  return product || null;
}

export async function addProduct(product: Omit<Product, "id">): Promise<Product> {
  const pool = getMySQLPool();
  if (pool) {
    try {
      const [result] = await pool.query<mysql.ResultSetHeader>(
        "INSERT INTO products (name, description, category_id, base_price, discount_amount, image_url, is_featured) VALUES (?, ?, ?, ?, ?, ?, ?)",
        [
          product.name,
          product.description,
          product.category_id,
          product.base_price,
          product.discount_amount,
          product.image_url,
          product.is_featured ? 1 : 0
        ]
      );
      return { id: result.insertId, ...product };
    } catch (err) {
      console.error("MySQL addProduct failed, falling back to JSON:", err);
    }
  }

  const data = initLocalStore();
  const nextId = data.products.length > 0 ? Math.max(...data.products.map(p => p.id)) + 1 : 1;
  const newProd: Product = { id: nextId, ...product };
  data.products.push(newProd);
  writeLocalStore(data);
  return newProd;
}

export async function updateProduct(id: number, product: Omit<Product, "id">): Promise<Product | null> {
  const pool = getMySQLPool();
  if (pool) {
    try {
      await pool.query(
        "UPDATE products SET name = ?, description = ?, category_id = ?, base_price = ?, discount_amount = ?, image_url = ?, is_featured = ? WHERE id = ?",
        [
          product.name,
          product.description,
          product.category_id,
          product.base_price,
          product.discount_amount,
          product.image_url,
          product.is_featured ? 1 : 0,
          id
        ]
      );
      return { id, ...product };
    } catch (err) {
      console.error("MySQL updateProduct failed, falling back to JSON:", err);
    }
  }

  const data = initLocalStore();
  const index = data.products.findIndex(p => p.id === id);
  if (index === -1) return null;
  const updated: Product = { id, ...product };
  data.products[index] = updated;
  writeLocalStore(data);
  return updated;
}

export async function deleteProduct(id: number): Promise<boolean> {
  const pool = getMySQLPool();
  if (pool) {
    try {
      await pool.query("DELETE FROM products WHERE id = ?", [id]);
      return true;
    } catch (err) {
      console.error("MySQL deleteProduct failed, falling back to JSON:", err);
    }
  }

  const data = initLocalStore();
  const originalLength = data.products.length;
  data.products = data.products.filter(p => p.id !== id);
  writeLocalStore(data);
  return data.products.length < originalLength;
}

// Order Submission Store
export async function addOrder(order: Omit<Order, "id">): Promise<Order> {
  const data = initLocalStore();
  const nextId = "KV-" + Math.floor(100000 + Math.random() * 900000);
  const newOrder: Order = { id: nextId, ...order };
  data.orders.unshift(newOrder); // Add to beginning of list
  writeLocalStore(data);
  return newOrder;
}

export async function getOrders(): Promise<Order[]> {
  const data = initLocalStore();
  return data.orders;
}
