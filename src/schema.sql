-- ==========================================
-- Kvell Fine Jewelry Database Schema (MySQL)
-- ==========================================

CREATE DATABASE IF NOT EXISTS kvell_db;
USE kvell_db;

-- 1. Categories Table
CREATE TABLE IF NOT EXISTS categories (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE,
  slug VARCHAR(100) NOT NULL UNIQUE,
  description TEXT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 2. Products Table
CREATE TABLE IF NOT EXISTS products (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  category_id INT NOT NULL,
  base_price DECIMAL(10, 2) NOT NULL,
  discount_amount DECIMAL(10, 2) DEFAULT 0.00,
  image_url VARCHAR(500) NOT NULL,
  is_featured BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Seed Categories
INSERT INTO categories (id, name, slug, description) VALUES
(1, 'Earrings', 'earrings', 'Refined drop, hoop, and stud styles adorned with meticulous detailing.'),
(2, 'Necklaces', 'necklaces', 'Stunning solid gold chains, gemstone pendants, and collar statement-pieces.'),
(3, 'Bracelets', 'bracelets', 'Structured bangles, delicate link chains, and cuff designs crafted to gleam.'),
(4, 'Rings', 'rings', 'Exceptional bands, solitaire rings, and pavé collections of quiet luxury.')
ON DUPLICATE KEY UPDATE name=name;

-- Seed Products
INSERT INTO products (id, name, description, category_id, base_price, discount_amount, image_url, is_featured) VALUES
(1, 'Aurelia Drop Earrings', 'Sculpted in 18k yellow gold, these fluid drop earrings mimic the natural, organic flow of liquid metal. Lightweight yet robustly statement.', 1, 1450.00, 150.00, 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?q=80&w=600&auto=format&fit=crop', 1),
(2, 'Siren Baroque Pearl Drops', 'Selected with precision, each unique fresh-water baroque pearl is accented by a hand-set diamond cluster atop a gold stem.', 1, 1950.00, 0.00, 'https://images.unsplash.com/photo-1596944210900-34fa3df31519?q=80&w=600&auto=format&fit=crop', 0),
(3, 'Elysian Link Necklace', 'Bold yet elegant. A heavy, hand-polished 18k gold flat curb link necklace that lies beautifully flat against the collarbone.', 2, 4200.00, 450.00, 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?q=80&w=600&auto=format&fit=crop', 1),
(4, 'Solstice Radiant Pendant', 'A brilliant-cut golden citrine captured within a secure, custom-sculpted bevel setting. Suspended from an ultra-fine 16-inch rope chain.', 2, 2100.00, 0.00, 'https://images.unsplash.com/photo-1611085583191-a3b1a3a355db?q=80&w=600&auto=format&fit=crop', 0),
(5, 'Astral Tapered Cuff', 'A minimal, tapered open bangle that hugs the wrist with exquisite tension. Perfect for stacking or standing proudly as a solo statement.', 3, 2800.00, 200.00, 'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?q=80&w=600&auto=format&fit=crop', 1),
(6, 'Petite Hammered Chain Bangle', 'Dainty interlocking delicate circles with a hand-hammered organic finish. Fastens with our signature bespoke T-bar toggle clasp.', 3, 980.00, 0.00, 'https://images.unsplash.com/photo-1573408301185-9146fe634ad0?q=80&w=600&auto=format&fit=crop', 0),
(7, 'Ascent Ridge Band', 'A structural, chisel-carved band featuring architectural lines. A luxurious weight of pure 18k solid gold.', 4, 1650.00, 0.00, 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?q=80&w=600&auto=format&fit=crop', 1),
(8, 'Adria Baguette Diamond Ring', 'Three conflict-free baguette-cut diamonds arrayed horizontally in a modern bezel on a rounded knife-edge solid platinum band.', 4, 3400.00, 300.00, 'https://images.unsplash.com/photo-1603561591411-07134e71a2a9?q=80&w=600&auto=format&fit=crop', 0)
ON DUPLICATE KEY UPDATE name=name;
