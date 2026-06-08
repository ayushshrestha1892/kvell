import express from "express";
import path from "path";
import dotenv from "dotenv";
import fs from "fs";
import * as url from "url";

// Load environment variables
dotenv.config();

// Define ESM / CJS module path helpers
const _filename = typeof __filename !== "undefined" ? __filename : url.fileURLToPath(import.meta.url);
const _dirname = typeof __dirname !== "undefined" ? __dirname : path.dirname(_filename);

import {
  getCategories,
  addCategory,
  updateCategory,
  deleteCategory,
  getProducts,
  addProduct,
  updateProduct,
  deleteProduct,
  addOrder,
  getOrders
} from "./server/db";

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Middleware to parse JSON payloads
  app.use(express.json());

  // 1. Categories Endpoints
  app.get("/api/categories", async (req, res) => {
    try {
      const categories = await getCategories();
      res.json(categories);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Failed to retrieve categories." });
    }
  });

  app.post("/api/categories", async (req, res) => {
    const { name, slug, description } = req.body;
    if (!name || !slug) {
      return res.status(400).json({ error: "Name and Slug are required to create a category." });
    }
    try {
      const newCategory = await addCategory(name, slug, description || "");
      res.status(201).json(newCategory);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Failed to create category." });
    }
  });

  app.put("/api/categories/:id", async (req, res) => {
    const id = parseInt(req.params.id, 10);
    const { name, slug, description } = req.body;
    if (isNaN(id) || !name || !slug) {
      return res.status(400).json({ error: "Valid ID, Name, and Slug are required." });
    }
    try {
      const updated = await updateCategory(id, name, slug, description || "");
      if (!updated) {
        return res.status(404).json({ error: "Category not found." });
      }
      res.json(updated);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Failed to update category." });
    }
  });

  app.delete("/api/categories/:id", async (req, res) => {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
      return res.status(400).json({ error: "Valid business category ID required." });
    }
    try {
      const success = await deleteCategory(id);
      if (!success) {
        return res.status(404).json({ error: "Category not found, or not modifiable." });
      }
      res.json({ message: "Category and associated items deleted successfully." });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Failed to delete category." });
    }
  });

  // 2. Products Endpoints
  app.get("/api/products", async (req, res) => {
    try {
      const categoryIdStr = req.query.category_id;
      let categoryId: number | undefined = undefined;
      if (categoryIdStr) {
        categoryId = parseInt(categoryIdStr as string, 10);
        if (isNaN(categoryId)) {
          return res.status(400).json({ error: "Invalid category_id query parameter." });
        }
      }
      const products = await getProducts(categoryId);
      res.json(products);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Failed to retrieve products." });
    }
  });

  app.post("/api/products", async (req, res) => {
    const { name, description, category_id, base_price, discount_amount, image_url, is_featured } = req.body;
    if (!name || isNaN(category_id) || isNaN(base_price)) {
      return res.status(400).json({ error: "Name, numeric category_id, and base_price are required." });
    }
    try {
      const newProduct = await addProduct({
        name,
        description: description || "",
        category_id: parseInt(category_id, 10),
        base_price: parseFloat(base_price),
        discount_amount: parseFloat(discount_amount || 0),
        image_url: image_url || "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?q=80&w=600&auto=format&fit=crop",
        is_featured: !!is_featured
      });
      res.status(201).json(newProduct);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Failed to add product." });
    }
  });

  app.put("/api/products/:id", async (req, res) => {
    const id = parseInt(req.params.id, 10);
    const { name, description, category_id, base_price, discount_amount, image_url, is_featured } = req.body;
    if (isNaN(id) || !name || isNaN(category_id) || isNaN(base_price)) {
      return res.status(400).json({ error: "Valid ID, Name, category_id and base_price are required." });
    }
    try {
      const updated = await updateProduct(id, {
        name,
        description: description || "",
        category_id: parseInt(category_id, 10),
        base_price: parseFloat(base_price),
        discount_amount: parseFloat(discount_amount || 0),
        image_url: image_url || "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?q=80&w=600&auto=format&fit=crop",
        is_featured: !!is_featured
      });
      if (!updated) {
        return res.status(404).json({ error: "Product not found." });
      }
      res.json(updated);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Failed to update product." });
    }
  });

  app.delete("/api/products/:id", async (req, res) => {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
      return res.status(400).json({ error: "Valid product ID is required." });
    }
    try {
      const success = await deleteProduct(id);
      if (!success) {
        return res.status(404).json({ error: "Product not found." });
      }
      res.json({ message: "Product deleted successfully from inventory." });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Failed to delete product." });
    }
  });

  // 3. Orders / Purchases Logging (Mocking checkout workflow)
  app.post("/api/orders", async (req, res) => {
    const { items, total, customerName, customerEmail } = req.body;
    if (!items || !total || !customerName || !customerEmail) {
      return res.status(400).json({ error: "Complete order details, including checkout information, are required." });
    }
    try {
      const newOrder = await addOrder({
        items,
        total: parseFloat(total),
        customerName,
        customerEmail,
        createdAt: new Date().toISOString()
      });
      // Requirement 1 specifies Order triggers a console log with the data
      console.log("Kvell Boutique New Order Placed:", JSON.stringify(newOrder, null, 2));
      res.status(201).json(newOrder);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Failed to capture purchase order." });
    }
  });

  app.get("/api/orders", async (req, res) => {
    try {
      const orders = await getOrders();
      res.json(orders);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Failed to retrieve order logs." });
    }
  });

  // 4. Integrating Vite dev middleware or Static asset hosting
  const distPath = path.join(process.cwd(), "dist");
  const isProd = process.env.NODE_ENV === "production" || path.basename(_filename) === "server.cjs";

  function serveStatic(appInstance: typeof app, defaultPath: string) {
    let finalDistPath = defaultPath;
    if (!fs.existsSync(path.join(finalDistPath, "index.html"))) {
      if (fs.existsSync(path.join(_dirname, "index.html"))) {
        finalDistPath = _dirname;
      } else if (fs.existsSync(path.join(_dirname, "..", "dist", "index.html"))) {
        finalDistPath = path.join(_dirname, "..", "dist");
      }
    }
    console.log(`[Kvell Server] serving static production assets from: ${finalDistPath}`);
    appInstance.use(express.static(finalDistPath));
    appInstance.get("*", (req, res) => {
      res.sendFile(path.join(finalDistPath, "index.html"));
    });
  }

  if (!isProd) {
    try {
      const { createServer: createViteServer } = await import("vite");
      const vite = await createViteServer({
        server: { middlewareMode: true },
        appType: "spa"
      });
      app.use(vite.middlewares);
      console.log("[Kvell Server] running in development mode with Vite middleware.");
    } catch (e) {
      console.error("Vite failed to load in development, falling back to static production assets: ", e);
      serveStatic(app, distPath);
    }
  } else {
    serveStatic(app, distPath);
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Kvell Server] running elegant full-stack e-commerce engine on port ${PORT}`);
  });
}

startServer();
