-- ReliefAdda — Turso / libSQL schema
-- Run: turso db shell <db-name> < schema.sql   (or paste in Turso dashboard SQL console)
CREATE TABLE IF NOT EXISTS products (
  id TEXT PRIMARY KEY, slug TEXT UNIQUE NOT NULL, name TEXT NOT NULL,
  category TEXT NOT NULL, motif TEXT NOT NULL DEFAULT 'panel',
  price INTEGER NOT NULL, mrp INTEGER NOT NULL,
  rating REAL NOT NULL DEFAULT 4.8, sales INTEGER NOT NULL DEFAULT 0,
  description TEXT NOT NULL, formats TEXT NOT NULL DEFAULT '[]', -- JSON array
  depth_mm INTEGER NOT NULL DEFAULT 12, size TEXT NOT NULL, best_for TEXT NOT NULL,
  hue INTEGER NOT NULL DEFAULT 28, cover_url TEXT, file_key TEXT,
  active INTEGER NOT NULL DEFAULT 1, created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS packs (
  id TEXT PRIMARY KEY, slug TEXT UNIQUE NOT NULL, name TEXT NOT NULL,
  price INTEGER NOT NULL, mrp INTEGER NOT NULL, design_count INTEGER NOT NULL,
  blurb TEXT NOT NULL, includes TEXT NOT NULL DEFAULT '[]', -- JSON array
  popular INTEGER NOT NULL DEFAULT 0, file_key TEXT,
  active INTEGER NOT NULL DEFAULT 1, created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS customers (
  id TEXT PRIMARY KEY, name TEXT, phone TEXT UNIQUE, email TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS orders (
  id TEXT PRIMARY KEY, customer_id TEXT REFERENCES customers(id),
  customer_name TEXT, phone TEXT, email TEXT,
  total INTEGER NOT NULL, currency TEXT NOT NULL DEFAULT 'INR',
  status TEXT NOT NULL DEFAULT 'pending_payment', -- pending_payment|paid|delivered|cancelled|refunded
  payment_provider TEXT, payment_id TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')), paid_at TEXT
);
CREATE TABLE IF NOT EXISTS order_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  order_id TEXT NOT NULL REFERENCES orders(id),
  product_id TEXT NOT NULL, name TEXT NOT NULL,
  price INTEGER NOT NULL, qty INTEGER NOT NULL DEFAULT 1
);
CREATE TABLE IF NOT EXISTS downloads (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  order_id TEXT NOT NULL REFERENCES orders(id),
  product_id TEXT NOT NULL, token TEXT UNIQUE NOT NULL,
  file_key TEXT NOT NULL, expires_at TEXT, download_count INTEGER NOT NULL DEFAULT 0,
  max_downloads INTEGER NOT NULL DEFAULT 5,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_products_category ON products(category);
CREATE INDEX IF NOT EXISTS idx_orders_phone ON orders(phone);
CREATE INDEX IF NOT EXISTS idx_downloads_token ON downloads(token);
