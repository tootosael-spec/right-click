-- Right Click / رايت كليك
-- Cloudflare D1 (SQLite) foundational schema
-- Version: 001
-- Apply only to a NEW D1 database after reviewing the target database.
-- All monetary values are stored as integer halalas (SAR * 100).
-- All stock quantities are stored as integer thousandths (unit * 1000).
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS tenants (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  currency_code TEXT NOT NULL DEFAULT 'SAR' CHECK (currency_code = 'SAR'),
  timezone TEXT NOT NULL DEFAULT 'Asia/Riyadh',
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'suspended')),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS staff_users (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL,
  display_name TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('owner', 'manager', 'cashier', 'inventory')),
  pin_hash TEXT,
  is_active INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1)),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES tenants(id)
);

CREATE TABLE IF NOT EXISTS categories (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL,
  name TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_active INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1)),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE (tenant_id, id),
  UNIQUE (tenant_id, name),
  FOREIGN KEY (tenant_id) REFERENCES tenants(id)
);

-- The single product catalog is the source of truth for POS and the PWA store.
CREATE TABLE IF NOT EXISTS products (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL,
  category_id TEXT,
  name TEXT NOT NULL,
  barcode TEXT,
  description TEXT,
  image_url TEXT,
  unit TEXT NOT NULL DEFAULT 'piece'
    CHECK (unit IN ('piece', 'kg', 'g', 'liter', 'box', 'pack')),
  price_halalas INTEGER NOT NULL DEFAULT 0 CHECK (price_halalas >= 0),
  cost_halalas INTEGER NOT NULL DEFAULT 0 CHECK (cost_halalas >= 0),
  stock_milli INTEGER NOT NULL DEFAULT 0 CHECK (stock_milli >= 0),
  low_stock_milli INTEGER NOT NULL DEFAULT 0 CHECK (low_stock_milli >= 0),
  is_active INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1)),
  is_store_visible INTEGER NOT NULL DEFAULT 1 CHECK (is_store_visible IN (0, 1)),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES tenants(id),
  FOREIGN KEY (tenant_id, category_id) REFERENCES categories(tenant_id, id)
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_products_tenant_barcode
  ON products(tenant_id, barcode) WHERE barcode IS NOT NULL AND barcode <> '';
CREATE INDEX IF NOT EXISTS idx_products_tenant_name ON products(tenant_id, name);
CREATE INDEX IF NOT EXISTS idx_products_store_catalog
  ON products(tenant_id, is_active, is_store_visible, name);

CREATE TABLE IF NOT EXISTS shifts (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL,
  cashier_id TEXT NOT NULL,
  opening_cash_halalas INTEGER NOT NULL DEFAULT 0 CHECK (opening_cash_halalas >= 0),
  closing_cash_halalas INTEGER,
  expected_cash_halalas INTEGER,
  cash_difference_halalas INTEGER,
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'closed')),
  opened_at TEXT NOT NULL DEFAULT (datetime('now')),
  closed_at TEXT,
  UNIQUE (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES tenants(id),
  FOREIGN KEY (tenant_id, cashier_id) REFERENCES staff_users(tenant_id, id)
);
CREATE INDEX IF NOT EXISTS idx_shifts_open ON shifts(tenant_id, status, opened_at);

CREATE TABLE IF NOT EXISTS orders (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL,
  shift_id TEXT,
  order_number INTEGER NOT NULL,
  source TEXT NOT NULL DEFAULT 'pos' CHECK (source IN ('pos', 'store')),
  payment_method TEXT CHECK (payment_method IN ('cash', 'mada', 'other')),
  status TEXT NOT NULL DEFAULT 'completed'
    CHECK (status IN ('pending', 'reserved', 'completed', 'cancelled', 'refunded')),
  subtotal_halalas INTEGER NOT NULL DEFAULT 0 CHECK (subtotal_halalas >= 0),
  discount_halalas INTEGER NOT NULL DEFAULT 0 CHECK (discount_halalas >= 0),
  total_halalas INTEGER NOT NULL DEFAULT 0 CHECK (total_halalas >= 0),
  customer_name TEXT,
  customer_phone TEXT,
  notes TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE (tenant_id, id),
  UNIQUE (tenant_id, order_number),
  FOREIGN KEY (tenant_id) REFERENCES tenants(id),
  FOREIGN KEY (tenant_id, shift_id) REFERENCES shifts(tenant_id, id)
);
CREATE INDEX IF NOT EXISTS idx_orders_tenant_date ON orders(tenant_id, created_at);
CREATE INDEX IF NOT EXISTS idx_orders_shift_status ON orders(tenant_id, shift_id, status);

CREATE TABLE IF NOT EXISTS order_items (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL,
  order_id TEXT NOT NULL,
  product_id TEXT NOT NULL,
  product_name_snapshot TEXT NOT NULL,
  unit_price_halalas INTEGER NOT NULL CHECK (unit_price_halalas >= 0),
  quantity_milli INTEGER NOT NULL CHECK (quantity_milli > 0),
  line_total_halalas INTEGER NOT NULL CHECK (line_total_halalas >= 0),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (tenant_id, order_id) REFERENCES orders(tenant_id, id),
  FOREIGN KEY (tenant_id, product_id) REFERENCES products(tenant_id, id)
);
CREATE INDEX IF NOT EXISTS idx_order_items_order ON order_items(tenant_id, order_id);

CREATE TABLE IF NOT EXISTS inventory_movements (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL,
  product_id TEXT NOT NULL,
  movement_type TEXT NOT NULL CHECK (
    movement_type IN ('opening', 'purchase', 'pos_sale', 'store_sale',
      'reservation', 'reservation_release', 'waste', 'adjustment',
      'customer_return')
  ),
  quantity_delta_milli INTEGER NOT NULL CHECK (quantity_delta_milli <> 0),
  reference_type TEXT,
  reference_id TEXT,
  note TEXT,
  created_by TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (tenant_id, product_id) REFERENCES products(tenant_id, id),
  FOREIGN KEY (tenant_id, created_by) REFERENCES staff_users(tenant_id, id)
);
CREATE INDEX IF NOT EXISTS idx_inventory_product_date
  ON inventory_movements(tenant_id, product_id, created_at);
CREATE INDEX IF NOT EXISTS idx_inventory_reference
  ON inventory_movements(tenant_id, reference_type, reference_id);

-- Store orders can reserve stock. Reservations expire or are released on cancellation.
CREATE TABLE IF NOT EXISTS stock_reservations (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL,
  order_id TEXT NOT NULL,
  product_id TEXT NOT NULL,
  quantity_milli INTEGER NOT NULL CHECK (quantity_milli > 0),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'consumed', 'released', 'expired')),
  expires_at TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (tenant_id, order_id) REFERENCES orders(tenant_id, id),
  FOREIGN KEY (tenant_id, product_id) REFERENCES products(tenant_id, id)
);
CREATE INDEX IF NOT EXISTS idx_reservations_active
  ON stock_reservations(tenant_id, product_id, status, expires_at);

CREATE TABLE IF NOT EXISTS suppliers (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL,
  name TEXT NOT NULL,
  phone TEXT,
  is_active INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1)),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES tenants(id)
);

CREATE TABLE IF NOT EXISTS purchase_receipts (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL,
  supplier_id TEXT,
  reference_number TEXT,
  total_cost_halalas INTEGER NOT NULL DEFAULT 0 CHECK (total_cost_halalas >= 0),
  notes TEXT,
  received_by TEXT,
  received_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (tenant_id, supplier_id) REFERENCES suppliers(tenant_id, id),
  FOREIGN KEY (tenant_id, received_by) REFERENCES staff_users(tenant_id, id)
);

CREATE TABLE IF NOT EXISTS purchase_items (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL,
  receipt_id TEXT NOT NULL,
  product_id TEXT NOT NULL,
  quantity_milli INTEGER NOT NULL CHECK (quantity_milli > 0),
  unit_cost_halalas INTEGER NOT NULL CHECK (unit_cost_halalas >= 0),
  line_total_halalas INTEGER NOT NULL CHECK (line_total_halalas >= 0),
  FOREIGN KEY (tenant_id, receipt_id) REFERENCES purchase_receipts(tenant_id, id),
  FOREIGN KEY (tenant_id, product_id) REFERENCES products(tenant_id, id)
);
CREATE INDEX IF NOT EXISTS idx_purchase_items_receipt
  ON purchase_items(tenant_id, receipt_id);

-- Keep this schema additive. Checkout, purchase receiving, stock reservation,
-- and stock adjustment must update products + ledger rows in one D1 batch/transaction.
