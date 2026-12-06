// Shared Mini Data Engineering Warehouse Database
// Used consistently across all 15 Topics so learners can trace every row visually.

export const MINI_DE_DATABASE = {
  name: 'de_retail_warehouse',
  description:
    'A compact 4-table Data Engineering warehouse (27 total rows) designed to make NULLs, duplicates, joins, grouping, windows, and incremental loads easy to see row-by-row.',
  tables: [
    {
      name: 'customers',
      role: 'Dimension Table (dim_customers)',
      description: 'Registered platform accounts with plan tiers, nullable city, and referral links.',
      columns: [
        { name: 'customer_id', type: 'INT', key: 'PK', nullable: false },
        { name: 'full_name', type: 'VARCHAR(100)', key: null, nullable: false },
        { name: 'email', type: 'VARCHAR(120)', key: 'UNIQUE', nullable: false },
        { name: 'city', type: 'VARCHAR(60)', key: null, nullable: true },
        { name: 'tier', type: 'VARCHAR(20)', key: null, nullable: false },
        { name: 'referred_by', type: 'INT', key: 'FK -> customers', nullable: true },
        { name: 'signup_date', type: 'DATE', key: null, nullable: false },
      ],
      rows: [
        { customer_id: 1, full_name: 'Aarav Mehta', email: 'aarav@cloudco.io', city: 'Bengaluru', tier: 'Enterprise', referred_by: null, signup_date: '2025-01-05' },
        { customer_id: 2, full_name: 'Maya Lin', email: 'maya@dataflow.dev', city: 'Singapore', tier: 'Pro', referred_by: 1, signup_date: '2025-01-12' },
        { customer_id: 3, full_name: 'Liam Carter', email: 'liam@metric.ai', city: null, tier: 'Pro', referred_by: 1, signup_date: '2025-01-20' },
        { customer_id: 4, full_name: 'Sofia Patel', email: 'sofia@stackops.in', city: 'Mumbai', tier: 'Free', referred_by: 2, signup_date: '2025-02-02' },
        { customer_id: 5, full_name: 'Noah Kim', email: 'noah@querylab.org', city: 'Seoul', tier: 'Free', referred_by: null, signup_date: '2025-02-14' },
        { customer_id: 6, full_name: 'Elena Gomez', email: 'elena@lakehouse.co', city: 'Madrid', tier: 'Enterprise', referred_by: 2, signup_date: '2025-02-18' },
      ],
    },
    {
      name: 'products',
      role: 'Dimension Table (dim_products)',
      description: 'Cloud & data platform SKUs sold to customers.',
      columns: [
        { name: 'product_id', type: 'INT', key: 'PK', nullable: false },
        { name: 'product_name', type: 'VARCHAR(100)', key: null, nullable: false },
        { name: 'category', type: 'VARCHAR(40)', key: null, nullable: false },
        { name: 'unit_price', type: 'DECIMAL(10,2)', key: null, nullable: false },
        { name: 'is_active', type: 'BOOLEAN', key: null, nullable: false },
      ],
      rows: [
        { product_id: 10, product_name: 'Spark Cluster Small', category: 'Compute', unit_price: 120.0, is_active: true },
        { product_id: 20, product_name: 'Delta Lake Storage 1TB', category: 'Storage', unit_price: 45.0, is_active: true },
        { product_id: 30, product_name: 'SQL Warehouse Pro', category: 'Analytics', unit_price: 200.0, is_active: true },
        { product_id: 40, product_name: 'Streaming Ingest Add-on', category: 'Compute', unit_price: 85.0, is_active: true },
        { product_id: 50, product_name: 'Legacy Batch Connector', category: 'Analytics', unit_price: 60.0, is_active: false },
      ],
    },
    {
      name: 'orders',
      role: 'Fact Table (fct_orders)',
      description: 'Customer subscription & usage transactions (includes a NULL status and varied states).',
      columns: [
        { name: 'order_id', type: 'INT', key: 'PK', nullable: false },
        { name: 'customer_id', type: 'INT', key: 'FK -> customers', nullable: false },
        { name: 'product_id', type: 'INT', key: 'FK -> products', nullable: false },
        { name: 'order_date', type: 'DATE', key: null, nullable: false },
        { name: 'quantity', type: 'INT', key: null, nullable: false },
        { name: 'amount', type: 'DECIMAL(10,2)', key: null, nullable: false },
        { name: 'status', type: 'VARCHAR(20)', key: null, nullable: true },
      ],
      rows: [
        { order_id: 1001, customer_id: 1, product_id: 30, order_date: '2025-02-01', quantity: 1, amount: 200.0, status: 'COMPLETED' },
        { order_id: 1002, customer_id: 2, product_id: 10, order_date: '2025-02-02', quantity: 2, amount: 240.0, status: 'COMPLETED' },
        { order_id: 1003, customer_id: 1, product_id: 20, order_date: '2025-02-05', quantity: 3, amount: 135.0, status: 'COMPLETED' },
        { order_id: 1004, customer_id: 3, product_id: 10, order_date: '2025-02-07', quantity: 1, amount: 120.0, status: 'CANCELLED' },
        { order_id: 1005, customer_id: 2, product_id: 40, order_date: '2025-02-10', quantity: 1, amount: 85.0, status: 'COMPLETED' },
        { order_id: 1006, customer_id: 4, product_id: 20, order_date: '2025-02-12', quantity: 2, amount: 90.0, status: 'PENDING' },
        { order_id: 1007, customer_id: 6, product_id: 30, order_date: '2025-02-19', quantity: 2, amount: 400.0, status: 'COMPLETED' },
        { order_id: 1008, customer_id: 3, product_id: 20, order_date: '2025-02-20', quantity: 1, amount: 45.0, status: null },
      ],
    },
    {
      name: 'raw_events',
      role: 'Bronze Staging Table (stg_events)',
      description: 'Raw ingestion log with duplicate event_id (502) and messy whitespace/casing for DE cleaning.',
      columns: [
        { name: 'event_id', type: 'INT', key: null, nullable: false },
        { name: 'customer_id', type: 'INT', key: 'FK -> customers', nullable: false },
        { name: 'event_type', type: 'VARCHAR(50)', key: null, nullable: false },
        { name: 'event_ts', type: 'TIMESTAMP', key: null, nullable: false },
        { name: 'source_system', type: 'VARCHAR(30)', key: null, nullable: false },
      ],
      rows: [
        { event_id: 501, customer_id: 1, event_type: 'login', event_ts: '2025-02-20 09:00:00', source_system: 'web' },
        { event_id: 502, customer_id: 2, event_type: ' page_view ', event_ts: '2025-02-20 09:05:00', source_system: 'mobile' },
        { event_id: 502, customer_id: 2, event_type: ' page_view ', event_ts: '2025-02-20 09:05:00', source_system: 'mobile' },
        { event_id: 503, customer_id: 2, event_type: 'CHECKOUT', event_ts: '2025-02-20 09:12:00', source_system: 'mobile' },
        { event_id: 504, customer_id: 3, event_type: 'login', event_ts: '2025-02-20 10:00:00', source_system: 'web' },
        { event_id: 505, customer_id: 6, event_type: 'run_query', event_ts: '2025-02-20 10:15:00', source_system: 'api' },
        { event_id: 506, customer_id: 1, event_type: 'run_query', event_ts: '2025-02-20 11:30:00', source_system: 'api' },
      ],
    },
  ],
};

export function buildSeedSQL() {
  return `
DROP TABLE IF EXISTS raw_events;
DROP TABLE IF EXISTS orders;
DROP TABLE IF EXISTS products;
DROP TABLE IF EXISTS customers;

CREATE TABLE customers (
  customer_id INT PRIMARY KEY,
  full_name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  city TEXT,
  tier TEXT NOT NULL,
  referred_by INT,
  signup_date TEXT NOT NULL
);

CREATE TABLE products (
  product_id INT PRIMARY KEY,
  product_name TEXT NOT NULL,
  category TEXT NOT NULL,
  unit_price REAL NOT NULL,
  is_active INTEGER NOT NULL
);

CREATE TABLE orders (
  order_id INT PRIMARY KEY,
  customer_id INT NOT NULL,
  product_id INT NOT NULL,
  order_date TEXT NOT NULL,
  quantity INT NOT NULL,
  amount REAL NOT NULL,
  status TEXT
);

CREATE TABLE raw_events (
  event_id INT NOT NULL,
  customer_id INT NOT NULL,
  event_type TEXT NOT NULL,
  event_ts TEXT NOT NULL,
  source_system TEXT NOT NULL
);

INSERT INTO customers VALUES
  (1, 'Aarav Mehta', 'aarav@cloudco.io', 'Bengaluru', 'Enterprise', NULL, '2025-01-05'),
  (2, 'Maya Lin', 'maya@dataflow.dev', 'Singapore', 'Pro', 1, '2025-01-12'),
  (3, 'Liam Carter', 'liam@metric.ai', NULL, 'Pro', 1, '2025-01-20'),
  (4, 'Sofia Patel', 'sofia@stackops.in', 'Mumbai', 'Free', 2, '2025-02-02'),
  (5, 'Noah Kim', 'noah@querylab.org', 'Seoul', 'Free', NULL, '2025-02-14'),
  (6, 'Elena Gomez', 'elena@lakehouse.co', 'Madrid', 'Enterprise', 2, '2025-02-18');

INSERT INTO products VALUES
  (10, 'Spark Cluster Small', 'Compute', 120.00, 1),
  (20, 'Delta Lake Storage 1TB', 'Storage', 45.00, 1),
  (30, 'SQL Warehouse Pro', 'Analytics', 200.00, 1),
  (40, 'Streaming Ingest Add-on', 'Compute', 85.00, 1),
  (50, 'Legacy Batch Connector', 'Analytics', 60.00, 0);

INSERT INTO orders VALUES
  (1001, 1, 30, '2025-02-01', 1, 200.00, 'COMPLETED'),
  (1002, 2, 10, '2025-02-02', 2, 240.00, 'COMPLETED'),
  (1003, 1, 20, '2025-02-05', 3, 135.00, 'COMPLETED'),
  (1004, 3, 10, '2025-02-07', 1, 120.00, 'CANCELLED'),
  (1005, 2, 40, '2025-02-10', 1, 85.00, 'COMPLETED'),
  (1006, 4, 20, '2025-02-12', 2, 90.00, 'PENDING'),
  (1007, 6, 30, '2025-02-19', 2, 400.00, 'COMPLETED'),
  (1008, 3, 20, '2025-02-20', 1, 45.00, NULL);

INSERT INTO raw_events VALUES
  (501, 1, 'login', '2025-02-20 09:00:00', 'web'),
  (502, 2, ' page_view ', '2025-02-20 09:05:00', 'mobile'),
  (502, 2, ' page_view ', '2025-02-20 09:05:00', 'mobile'),
  (503, 2, 'CHECKOUT', '2025-02-20 09:12:00', 'mobile'),
  (504, 3, 'login', '2025-02-20 10:00:00', 'web'),
  (505, 6, 'run_query', '2025-02-20 10:15:00', 'api'),
  (506, 1, 'run_query', '2025-02-20 11:30:00', 'api');
`;
}
