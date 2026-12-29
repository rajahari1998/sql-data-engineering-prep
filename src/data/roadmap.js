export const ROADMAP_TOPICS = [
  {
    id: 1,
    title: 'RDBMS, Schemas, Data Types & Keys',
    shortTitle: 'RDBMS, Types & Keys',
    status: 'done',
    stepLabel: 'Completed (5/5)',
    cheatSheet: 'cheatsheets/topic-01-rdbms-schemas-types-keys.html',
    summary:
      'Relational table structure, SQL data types, Primary/Foreign keys, NULL concept, and the DDL/DML/DQL map.',
    subtopics: [
      '1.1 Relational Structure (Databases, Schemas, Tables, Rows, Columns)',
      '1.2 SQL Data Types (INT, DECIMAL, VARCHAR, BOOLEAN, DATE, TIMESTAMP)',
      '1.3 Keys & Constraints (PRIMARY KEY, FOREIGN KEY, UNIQUE, NOT NULL, CHECK)',
      '1.4 The NULL Concept (Unknown/Missing vs 0 vs empty string)',
      '1.5 SQL Command Families (DDL vs DML vs DQL) & Modeling Intuition',
    ],
    intro: {
      whatIsIt:
        'An RDBMS (Relational Database Management System — like PostgreSQL, MySQL, Snowflake, or Databricks SQL) stores structured data in tables made of rows (records) and typed columns (fields). Columns enforce strict data types and constraints like Primary Keys and Foreign Keys, and SQL is the language used to define and query them.',
      purpose:
        'Instead of storing everything in one messy spreadsheet where numbers become text and customer details duplicate across thousands of rows, an RDBMS guarantees clean types, prevents duplicate/orphan records, and links tables reliably via keys.',
      deUsage: [
        'Inspecting upstream source schemas (column types, Primary/Foreign keys, and nullable fields) before writing ETL/ELT pipelines.',
        'Designing Bronze / Silver / Gold warehouse tables so numeric sums, dates, and joins never break on bad types.',
        'Working with PySpark DataFrames and Databricks Delta tables — spark.sql(...) uses the exact same relational schemas, keys, and NULL semantics.',
      ],
      beginnerAnalogy:
        'Think of an RDBMS like an organized set of Excel sheets with strict rules: the Orders sheet stores customer_id instead of repeating a customer’s full address on every row, and refuses text inside a price column.',
      interviewTip:
        'In DE interviews, always check which columns are Primary Keys, Foreign Keys, or nullable first — unexpected NULLs and missing key uniqueness are the #1 cause of broken joins and double-counted revenue.',
    },
    visualMode: 'rdbms-explorer',
    syntaxCards: [
      {
        title: 'Table Definition Syntax (Data Types & Constraints)',
        syntax: `CREATE TABLE table_name (
  id_col       INT PRIMARY KEY,
  required_col VARCHAR(100) NOT NULL,
  unique_col   VARCHAR(120) UNIQUE NOT NULL,
  optional_col VARCHAR(60),             -- NULL allowed by default
  price_col    DECIMAL(10, 2) NOT NULL,
  is_active    BOOLEAN DEFAULT TRUE,
  created_dt   DATE NOT NULL,
  parent_id    INT,
  FOREIGN KEY (parent_id) REFERENCES parent_table(id_col)
);`,
        note: 'Constraints protect data quality at write time before bad rows ever reach downstream pipelines.',
      },
    ],
    examples: [
      {
        title: 'Example 1 — Dimension Table Schema (customers)',
        description:
          'Enforces unique customer IDs (PK), unique emails, mandatory names/tiers, and allows NULL for missing city.',
        visualizable: false,
        sql: `CREATE TABLE customers (
  customer_id INT PRIMARY KEY,
  full_name   VARCHAR(100) NOT NULL,
  email       VARCHAR(120) UNIQUE NOT NULL,
  city        VARCHAR(60),
  tier        VARCHAR(20) NOT NULL,
  signup_date DATE NOT NULL
);`,
      },
      {
        title: 'Example 2 — Fact Table Schema with Foreign Keys (orders)',
        description:
          'Links orders to customers & products via FOREIGN KEYs and uses DECIMAL(10,2) for exact financial amounts.',
        visualizable: false,
        sql: `CREATE TABLE orders (
  order_id    INT PRIMARY KEY,
  customer_id INT NOT NULL,
  product_id  INT NOT NULL,
  order_date  DATE NOT NULL,
  quantity    INT NOT NULL,
  amount      DECIMAL(10, 2) NOT NULL,
  status      VARCHAR(20),
  FOREIGN KEY (customer_id) REFERENCES customers(customer_id),
  FOREIGN KEY (product_id)  REFERENCES products(product_id)
);`,
      },
    ],
    practice: [
      {
        title: 'Design the products Catalog Table',
        difficulty: 'Beginner',
        prompt:
          'Define products with unique non-null product_id, required product_name (100), required category (40), exact unit_price DECIMAL(10,2), and is_active defaulting to TRUE.',
        optimizedSql: `CREATE TABLE products (
  product_id   INT PRIMARY KEY,
  product_name VARCHAR(100) NOT NULL,
  category     VARCHAR(40) NOT NULL,
  unit_price   DECIMAL(10, 2) NOT NULL,
  is_active    BOOLEAN NOT NULL DEFAULT TRUE
);`,
      },
      {
        title: 'Design the warehouses Dimension Table',
        difficulty: 'Beginner',
        prompt:
          'Define warehouses with unique non-null warehouse_id, unique non-null warehouse_code (12), required region (50), nullable manager_email (120), and required TIMESTAMP created_at.',
        optimizedSql: `CREATE TABLE warehouses (
  warehouse_id   INT PRIMARY KEY,
  warehouse_code VARCHAR(12) UNIQUE NOT NULL,
  region         VARCHAR(50) NOT NULL,
  manager_email  VARCHAR(120),
  created_at     TIMESTAMP NOT NULL
);`,
      },
      {
        title: 'Fix Broken payments Schema (DE Bug Fix)',
        difficulty: 'Beginner',
        prompt:
          'Fix 4 bugs in payments: INT PK payment_id, mandatory FK order_id -> orders(order_id), exact DECIMAL(10,2) paid_amount, DATE payment_date, and NOT NULL currency defaulting to USD.',
        optimizedSql: `CREATE TABLE payments (
  payment_id   INT PRIMARY KEY,
  order_id     INT NOT NULL,
  paid_amount  DECIMAL(10, 2) NOT NULL,
  payment_date DATE NOT NULL,
  currency     CHAR(3) NOT NULL DEFAULT 'USD',
  FOREIGN KEY (order_id) REFERENCES orders(order_id)
);`,
      },
      {
        title: 'Bronze Ingestion Staging Table (raw_click_events)',
        difficulty: 'Intermediate',
        prompt:
          'Create raw_click_events allowing duplicate BIGINT event_ids, mandatory TIMESTAMP event_ts, optional non-negative duration_sec, and NOT NULL source_system defaulting to web.',
        optimizedSql: `CREATE TABLE raw_click_events (
  event_id      BIGINT NOT NULL,
  customer_id   INT NOT NULL,
  event_type    VARCHAR(50) NOT NULL,
  event_ts      TIMESTAMP NOT NULL,
  duration_sec  INT CHECK (duration_sec >= 0),
  source_system VARCHAR(30) NOT NULL DEFAULT 'web'
);`,
      },
      {
        title: 'Self-Referencing FK & Value Guardrails (customers)',
        difficulty: 'Hard',
        prompt:
          'Create customers with PK customer_id, unique email, nullable city, tier IN (Free, Pro, Enterprise) defaulting to Free, and nullable referred_by referencing customers(customer_id) with self-referral blocked.',
        optimizedSql: `CREATE TABLE customers (
  customer_id INT PRIMARY KEY,
  full_name   VARCHAR(100) NOT NULL,
  email       VARCHAR(120) UNIQUE NOT NULL,
  city        VARCHAR(60),
  tier        VARCHAR(20) NOT NULL DEFAULT 'Free' CHECK (tier IN ('Free', 'Pro', 'Enterprise')),
  referred_by INT,
  signup_date DATE NOT NULL,
  CHECK (referred_by <> customer_id),
  FOREIGN KEY (referred_by) REFERENCES customers(customer_id)
);`,
      },
    ],
  },
  {
    id: 2,
    title: 'Basic Querying, Filtering & NULL Logic',
    shortTitle: 'SELECT, WHERE & NULLs',
    status: 'done',
    stepLabel: 'Completed (10/10)',
    cheatSheet: 'cheatsheets/topic-02-basic-querying-filtering-null.html',
    summary: 'Choosing columns, filtering rows with comparison & logical operators, and handling SQL NULLs safely.',
    subtopics: [
      '2.1 SELECT, FROM, AS aliases & basic arithmetic',
      '2.2 WHERE comparisons (=, !=, <, <=, >, >=)',
      '2.3 AND, OR, NOT, (), IN, BETWEEN, LIKE / ILIKE',
      '2.4 Three-Valued Logic (IS NULL, IS NOT NULL, = NULL trap)',
    ],
    intro: {
      whatIsIt:
        'SELECT, FROM, and WHERE form SQL’s core query foundation: FROM picks the source table, WHERE filters rows by comparison/logical conditions or NULL checks (IS NULL / IS NOT NULL), and SELECT chooses or renames the columns to output.',
      purpose:
        'Production warehouse tables hold millions of rows and messy states (cancelled orders, test accounts, missing NULL fields). SELECT + WHERE lets you isolate only the clean columns and matching rows needed downstream.',
      deUsage: [
        'Filtering raw Bronze records (e.g., keeping valid completed orders) before building Silver tables.',
        'Writing data-quality checks to isolate broken records (e.g., missing emails or negative amounts).',
        'Maps directly to PySpark .select(...) and .filter(...) / .where(...) DataFrame calls in Databricks.',
      ],
      beginnerAnalogy:
        'Imagine opening a spreadsheet of 1,000 orders, hiding columns you do not need (SELECT), and clicking a column filter to keep only Completed orders above $100 (WHERE).',
      interviewTip:
        'SQL uses 3-valued logic (TRUE, FALSE, UNKNOWN). Comparing col = NULL or col != NULL returns UNKNOWN — never TRUE — so WHERE silently drops NULL rows unless you explicitly write IS NULL or IS NOT NULL.',
    },
    syntaxCards: [
      {
        title: 'SELECT, FROM, WHERE & NULL Syntax',
        syntax: `SELECT col1, col2 AS alias_name, col3 / col4 AS unit_val
FROM table_name
WHERE col1 >= 100
  AND (col2 = 'A' OR col2 IS NULL)
  AND col3 IN ('Pro', 'Enterprise')
  AND col4 BETWEEN '2025-01-01' AND '2025-01-31'
  AND col5 LIKE '%@domain.com';`,
        note: 'AND binds tighter than OR (always use parentheses around OR). Never use = NULL or != NULL — always use IS NULL / IS NOT NULL.',
      },
      {
        title: 'TIMESTAMP Ranges & LIKE Wildcards',
        syntax: `WHERE event_ts >= '2025-02-20 09:00:00'
  AND event_ts <  '2025-02-20 11:00:00'   -- half-open [start, end)
  AND col LIKE 'abc%'                    -- % = 0+ chars
  AND col LIKE '____ %';                 -- _ = exactly 1 char`,
        note: 'Use >= start AND < end for timestamps (avoids BETWEEN midnight bugs). Both NULL LIKE and NULL NOT LIKE return UNKNOWN.',
      },
    ],
    examples: [
      {
        title: 'Example 1 — Clean Completed High-Value Orders (orders)',
        description:
          'Filters completed orders >= $100 and computes unit_revenue. Notice how CANCELLED, PENDING, and NULL status rows are filtered out at the WHERE step.',
        sql: `SELECT order_id, customer_id, amount, quantity, amount / quantity AS unit_revenue
FROM orders
WHERE status = 'COMPLETED'
  AND amount >= 100;`,
      },
      {
        title: 'Example 2 — Paid-Tier Audit with IS NULL, IN, LIKE & ()',
        description:
          'Finds Pro/Enterprise customers missing a city (IS NULL) or matching an enterprise email domain.',
        sql: `SELECT customer_id, full_name, email, city, tier
FROM customers
WHERE tier IN ('Pro', 'Enterprise')
  AND (city IS NULL OR email LIKE '%@cloudco.io');`,
      },
    ],
    practice: [
      {
        title: 'Active Compute Products (LeetCode Style)',
        difficulty: 'Beginner',
        prompt:
          'Return product_id, product_name, and unit_price for currently active products in the Compute category.',
        optimizedSql: `SELECT
    product_id,
    product_name,
    unit_price
FROM products
WHERE category = 'Compute'
  AND is_active = TRUE;`,
      },
      {
        title: 'Flag Large Orders (LeetCode Big Countries Pattern)',
        difficulty: 'Beginner',
        prompt:
          'Return order_id, order_date, and amount for orders with quantity >= 2 or amount >= 200.00.',
        optimizedSql: `SELECT
    order_id,
    order_date,
    amount
FROM orders
WHERE quantity >= 2
   OR amount >= 200.00;`,
      },
      {
        title: 'Customers Not Referred by ID 1 (NULL Trap)',
        difficulty: 'Beginner–Medium',
        prompt:
          'Return customer_id and full_name for customers not referred by customer 1, ensuring NULL referred_by rows are included.',
        optimizedSql: `SELECT
    customer_id,
    full_name
FROM customers
WHERE (referred_by <> 1 OR referred_by IS NULL);`,
      },
      {
        title: 'Paid-Tier January Signups with Known City',
        difficulty: 'Medium',
        prompt:
          'Return customer_id, full_name AS account_name, city, tier AS plan_tier, signup_date for Pro/Enterprise customers in Jan 2025 with non-null city.',
        optimizedSql: `SELECT
    customer_id,
    full_name AS account_name,
    city,
    tier AS plan_tier,
    signup_date
FROM customers
WHERE tier IN ('Pro', 'Enterprise')
  AND signup_date BETWEEN '2025-01-01' AND '2025-01-31'
  AND city IS NOT NULL;`,
      },
      {
        title: 'Unresolved Orders & Unit Price Audit',
        difficulty: 'Medium',
        prompt:
          'Return order_id, customer_id, amount, status, and amount / quantity AS unit_price_paid for all orders not COMPLETED (including NULL status).',
        optimizedSql: `SELECT
    order_id,
    customer_id,
    amount,
    status,
    amount / quantity AS unit_price_paid
FROM orders
WHERE (status <> 'COMPLETED' OR status IS NULL);`,
      },
      {
        title: 'Bronze Clickstream Anomaly Audit (TIMESTAMP + LIKE)',
        difficulty: 'Medium–Hard',
        prompt:
          'Find non-web raw_events from [09:00, 11:00) on 2025-02-20 whose event_type has leading/trailing space or equals CHECKOUT.',
        optimizedSql: `SELECT
    event_id,
    customer_id,
    event_type,
    event_ts,
    source_system
FROM raw_events
WHERE source_system <> 'web'
  AND event_ts >= '2025-02-20 09:00:00'
  AND event_ts <  '2025-02-20 11:00:00'
  AND (
        event_type LIKE ' %'
     OR event_type LIKE '% '
     OR event_type = 'CHECKOUT'
  );`,
      },
      {
        title: 'Bonus Drill 1: Non-.io Emails & 4-Letter First Names (LIKE % and _)',
        difficulty: 'Medium',
        prompt:
          'Return customer_id, full_name, email for customers whose email does not end in .io and whose first name has exactly 4 letters.',
        optimizedSql: `SELECT
    customer_id,
    full_name,
    email
FROM customers
WHERE email NOT LIKE '%.io'
  AND full_name LIKE '____ %';`,
      },
      {
        title: 'Bonus Drill 2: Half-Open TIMESTAMP Batch Window + LIKE',
        difficulty: 'Medium',
        prompt:
          'Pull event_id, event_type, event_ts from raw_events in [2025-02-20 09:10:00, 2025-02-20 10:15:00) where event_type starts with CHECK or ends with in.',
        optimizedSql: `SELECT
    event_id,
    event_type,
    event_ts
FROM raw_events
WHERE event_ts >= '2025-02-20 09:10:00'
  AND event_ts <  '2025-02-20 10:15:00'
  AND (
        event_type LIKE 'CHECK%'
     OR event_type LIKE '%in'
  );`,
      },
      {
        title: 'Targeted Order Audit (Precedence + NULL Trap)',
        difficulty: 'Hard',
        prompt:
          'Return order_id, customer_id, amount, status for customers IN (1, 2, 3) where amount >= 200.00 or status is not COMPLETED (including NULL).',
        optimizedSql: `SELECT
    order_id,
    customer_id,
    amount,
    status
FROM orders
WHERE customer_id IN (1, 2, 3)
  AND (
        amount >= 200.00
     OR status <> 'COMPLETED'
     OR status IS NULL
  );`,
      },
      {
        title: 'DE Data Contract Quarantine Query',
        difficulty: 'Hard',
        prompt:
          'Quarantine orders breaking any of 4 rules: NULL status, CANCELLED with amount > 100, order_date < 2025-02-05 with quantity > 1, or non-positive amount/quantity.',
        optimizedSql: `SELECT
    order_id,
    customer_id,
    order_date,
    quantity,
    amount,
    status
FROM orders
WHERE status IS NULL
   OR (status = 'CANCELLED' AND amount > 100.00)
   OR (order_date < '2025-02-05' AND quantity > 1)
   OR amount <= 0
   OR quantity <= 0;`,
      },
    ],
  },
  {
    id: 3,
    title: 'Sorting, Limiting & Unique Values',
    shortTitle: 'ORDER BY, LIMIT, DISTINCT',
    status: 'done',
    stepLabel: 'Completed (8/8)',
    cheatSheet: 'cheatsheets/topic-03-sorting-limiting-distinct.html',
    summary: 'Ordering outputs deterministically, slicing rows with LIMIT/OFFSET, and deduplicating outputs.',
    subtopics: [
      '3.1 ORDER BY (ASC/DESC, multi-column, aliases, NULLS FIRST/LAST)',
      '3.2 LIMIT & OFFSET (deterministic pagination)',
      '3.3 DISTINCT (single vs multi-column, NULL behavior)',
    ],
    intro: {
      whatIsIt:
        'ORDER BY, LIMIT/OFFSET, and DISTINCT control the order, size, and uniqueness of your query output: ORDER BY sorts rows, LIMIT/OFFSET keeps only a slice of rows, and DISTINCT removes duplicate output rows.',
      purpose:
        'Tables in a database or data lake have no guaranteed row order on disk, and raw feeds frequently contain repeated values. These clauses make pipeline checks deterministic, paginated, and duplicate-free.',
      deUsage: [
        'Sampling latest or top-value records during pipeline debugging (ORDER BY event_ts DESC LIMIT 10).',
        'Profiling unique categories, statuses, or source systems with SELECT DISTINCT.',
        'Maps directly to PySpark .orderBy() / .sort(), .limit(), and .distinct() / .dropDuplicates() in Databricks.',
      ],
      beginnerAnalogy:
        'Imagine sorting a stack of receipts by highest price first (ORDER BY), picking only the top 3 receipts (LIMIT 3), or listing each unique store name once without repeats (DISTINCT).',
      interviewTip:
        'In DE interviews, never write LIMIT without ORDER BY (otherwise results are random!), and remember that DISTINCT treats multiple NULLs as one single distinct value — not separate rows.',
    },
    syntaxCards: [
      {
        title: 'ORDER BY, LIMIT/OFFSET & DISTINCT Syntax',
        syntax: `SELECT DISTINCT col1, col2 AS alias_name
FROM table_name
WHERE condition
ORDER BY alias_name DESC NULLS LAST, col1 ASC
LIMIT 5 OFFSET 0;`,
        note: 'Execution order: FROM -> WHERE -> SELECT (DISTINCT) -> ORDER BY -> LIMIT. Always pair LIMIT with ORDER BY + a tie-breaker so results are deterministic.',
      },
    ],
    examples: [
      {
        title: 'Example 1 — Top 3 Highest Completed Orders (orders)',
        description:
          'Sorts completed orders by alias order_amount DESC, breaks ties by order_date ASC, and slices the top 3 rows.',
        sql: `SELECT
    order_id,
    customer_id,
    order_date,
    amount AS order_amount
FROM orders
WHERE status = 'COMPLETED'
ORDER BY order_amount DESC, order_date ASC
LIMIT 3;`,
      },
      {
        title: 'Example 2 — Unique Customer & Source Pairs (raw_events)',
        description:
          'Uses multi-column SELECT DISTINCT to collapse duplicate raw events and profile unique (customer_id, source_system) pairs.',
        sql: `SELECT DISTINCT
    customer_id,
    source_system
FROM raw_events
ORDER BY customer_id ASC, source_system ASC;`,
      },
    ],
    practice: [
      {
        title: 'Unique Ordering Customers (Article Views I Pattern)',
        difficulty: 'Beginner',
        prompt:
          'Return every unique customer_id that appears in orders, sorted ascending.',
        optimizedSql: `SELECT DISTINCT customer_id
FROM orders
ORDER BY customer_id ASC;`,
      },
      {
        title: '3 Most Recent Customers with Tie-Breaker',
        difficulty: 'Beginner',
        prompt:
          'Return customer_id, full_name, and signup_date for the 3 newest customers, breaking ties by customer_id ASC.',
        optimizedSql: `SELECT
    customer_id,
    full_name,
    signup_date
FROM customers
ORDER BY signup_date DESC, customer_id ASC
LIMIT 3;`,
      },
      {
        title: 'Paginated Active Product Catalog (Page 2)',
        difficulty: 'Beginner–Medium',
        prompt:
          'Fetch Page 2 (2 items/page) of active products ordered by unit_price DESC, product_id ASC.',
        optimizedSql: `SELECT
    product_id,
    product_name,
    unit_price
FROM products
WHERE is_active = TRUE
ORDER BY unit_price DESC, product_id ASC
LIMIT 2 OFFSET 2;`,
      },
      {
        title: 'Unique Completed Customer-Product Pairs',
        difficulty: 'Medium',
        prompt:
          'Return every distinct (customer_id, product_id) pair from COMPLETED orders sorted by customer_id ASC, product_id ASC.',
        optimizedSql: `SELECT DISTINCT
    customer_id,
    product_id
FROM orders
WHERE status = 'COMPLETED'
ORDER BY customer_id ASC, product_id ASC;`,
      },
      {
        title: 'Customer Directory with Explicit NULLS LAST',
        difficulty: 'Medium',
        prompt:
          'Return customer_id, full_name, city, tier for Pro/Enterprise customers sorted by city ASC with NULLs last, tie-breaking by customer_id ASC.',
        optimizedSql: `SELECT
    customer_id,
    full_name,
    city,
    tier
FROM customers
WHERE tier IN ('Pro', 'Enterprise')
ORDER BY city ASC NULLS LAST, customer_id ASC;`,
      },
      {
        title: 'Top 2 Non-Cancelled Unit-Price Orders',
        difficulty: 'Medium–Hard',
        prompt:
          'Return order_id, status, amount, quantity, amount / quantity AS unit_price for top 2 non-cancelled orders (keeping NULL status), sorted by unit_price DESC, order_id ASC.',
        optimizedSql: `SELECT
    order_id,
    status,
    amount,
    quantity,
    amount / quantity AS unit_price
FROM orders
WHERE (status <> 'CANCELLED' OR status IS NULL)
ORDER BY unit_price DESC, order_id ASC
LIMIT 2;`,
      },
      {
        title: '2nd-Highest Distinct Completed Order Amount',
        difficulty: 'Hard',
        prompt:
          'Find the 2nd-highest distinct order amount among COMPLETED orders, aliased as second_highest_amount.',
        optimizedSql: `SELECT DISTINCT
    amount AS second_highest_amount
FROM orders
WHERE status = 'COMPLETED'
ORDER BY amount DESC
LIMIT 1 OFFSET 1;`,
      },
      {
        title: 'Deduplicated Micro-Batch Event Feed',
        difficulty: 'Hard',
        prompt:
          'Pull distinct non-web raw_events in [2025-02-20 09:00:00, 2025-02-20 11:00:00) sorted by event_ts DESC, event_id ASC.',
        optimizedSql: `SELECT DISTINCT
    event_id,
    customer_id,
    event_type,
    event_ts,
    source_system
FROM raw_events
WHERE source_system <> 'web'
  AND event_ts >= '2025-02-20 09:00:00'
  AND event_ts <  '2025-02-20 11:00:00'
ORDER BY event_ts DESC, event_id ASC;`,
      },
    ],
  },
  {
    id: 4,
    title: 'Aggregations & Grouping',
    shortTitle: 'GROUP BY & HAVING',
    status: 'done',
    stepLabel: 'Completed (8/8)',
    cheatSheet: 'cheatsheets/topic-04-aggregations-grouping.html',
    summary: 'Summarizing metrics with COUNT, SUM, AVG, MIN, MAX and filtering groups with HAVING.',
    subtopics: [
      '4.1 COUNT(*), COUNT(col), COUNT(DISTINCT), SUM, AVG, MIN, MAX',
      '4.2 GROUP BY (single & multi-column grouping rules)',
      '4.3 HAVING vs WHERE (post-group vs pre-group filtering)',
    ],
    intro: {
      whatIsIt:
        'SQL Aggregations (COUNT, SUM, AVG, MIN, MAX) compress multiple rows into summary metrics, GROUP BY organizes rows into category buckets so each bucket produces one summary row, and HAVING filters out entire group buckets after aggregation.',
      purpose:
        'Raw logs and order tables hold millions of granular rows, whereas Gold warehouse tables and dashboards need rollups — like total revenue per customer, daily order counts, or average spend per tier — while avoiding silent NULL miscounts in COUNT and AVG.',
      deUsage: [
        'Building Gold summary tables (daily_revenue_by_category, orders_per_customer).',
        'Running pipeline data-quality reconciliation (COUNT(*) vs COUNT(DISTINCT order_id) to catch duplicate loads).',
        'Maps directly to PySpark .groupBy(...).agg(count(...), sum(...)) in Databricks.',
      ],
      beginnerAnalogy:
        'Imagine sorting receipts into separate piles by customer (GROUP BY), adding up the total cash in each pile (SUM), and keeping only piles totaling over $200 (HAVING).',
      interviewTip:
        'COUNT(*) counts every row including NULLs, while COUNT(col) and AVG(col) skip NULLs! Also, never put a row-level filter inside HAVING if it belongs in WHERE — filtering rows in WHERE before grouping is much faster.',
    },
    syntaxCards: [
      {
        title: 'Aggregations, GROUP BY & HAVING Syntax',
        syntax: `SELECT
    group_col,
    COUNT(*)               AS total_rows,
    COUNT(nullable_col)    AS non_null_rows,
    COUNT(DISTINCT id_col) AS unique_ids,
    SUM(metric_col)        AS total_val,
    AVG(metric_col)        AS avg_val
FROM table_name
WHERE row_filter          -- Runs BEFORE grouping
GROUP BY group_col
HAVING SUM(metric_col) > 300 -- Runs AFTER grouping
ORDER BY total_val DESC;`,
        note: 'COUNT(*) includes NULLs; COUNT(col) & AVG(col) skip NULLs! Every non-aggregated SELECT column must appear in GROUP BY.',
      },
    ],
    examples: [
      {
        title: 'Example 1 — High-Revenue Completed Customers (orders)',
        description:
          'Filters COMPLETED rows in WHERE, groups into per-customer buckets, and drops buckets <= $330 in HAVING.',
        sql: `SELECT
    customer_id,
    COUNT(*) AS total_orders,
    SUM(amount) AS total_revenue,
    AVG(amount) AS avg_order_value
FROM orders
WHERE status = 'COMPLETED'
GROUP BY customer_id
HAVING SUM(amount) > 330.00
ORDER BY total_revenue DESC;`,
      },
      {
        title: 'Example 2 — Bronze Event Reconciliation (raw_events)',
        description:
          'Compares COUNT(*) vs COUNT(DISTINCT event_id) per source_system to spot duplicate ingestion streams on mobile.',
        sql: `SELECT
    source_system,
    COUNT(*) AS raw_event_rows,
    COUNT(DISTINCT event_id) AS unique_events,
    MIN(event_ts) AS first_seen_ts,
    MAX(event_ts) AS last_seen_ts
FROM raw_events
GROUP BY source_system
ORDER BY raw_event_rows DESC;`,
      },
    ],
    practice: [
      {
        title: 'Customer Order Count & Total Amount',
        difficulty: 'Beginner',
        prompt:
          'Return customer_id, order_count, and total_amount for every customer across all orders regardless of status.',
        optimizedSql: `SELECT
    customer_id,
    COUNT(*)    AS order_count,
    SUM(amount) AS total_amount
FROM orders
GROUP BY customer_id
ORDER BY customer_id ASC;`,
      },
      {
        title: 'Duplicate Event Detection (GROUP BY + HAVING)',
        difficulty: 'Beginner',
        prompt:
          'Find every event_id in raw_events appearing more than once, along with row_count.',
        optimizedSql: `SELECT
    event_id,
    COUNT(*) AS row_count
FROM raw_events
GROUP BY event_id
HAVING COUNT(*) > 1
ORDER BY row_count DESC, event_id ASC;`,
      },
      {
        title: 'City Completeness Audit (COUNT(*) vs COUNT(col))',
        difficulty: 'Beginner–Medium',
        prompt:
          'For each tier in customers, return total_customers and customers_with_city (non-null city count), sorted by tier ASC.',
        optimizedSql: `SELECT
    tier,
    COUNT(*)    AS total_customers,
    COUNT(city) AS customers_with_city
FROM customers
GROUP BY tier
ORDER BY tier ASC;`,
      },
      {
        title: 'Top Purchasing Customer by Units (LeetCode Pattern)',
        difficulty: 'Medium',
        prompt:
          'Find the single customer_id with the highest total quantity across COMPLETED orders, breaking ties by customer_id ASC.',
        optimizedSql: `SELECT
    customer_id,
    SUM(quantity) AS total_units
FROM orders
WHERE status = 'COMPLETED'
GROUP BY customer_id
ORDER BY total_units DESC, customer_id ASC
LIMIT 1;`,
      },
      {
        title: 'February Order Summary by Product & Status',
        difficulty: 'Medium',
        prompt:
          'For February 2025 orders, return product_id, status, order_count, and total_amount grouped by (product_id, status), sorted by product_id ASC, status ASC NULLS LAST.',
        optimizedSql: `SELECT
    product_id,
    status,
    COUNT(*)    AS order_count,
    SUM(amount) AS total_amount
FROM orders
WHERE order_date >= '2025-02-01'
  AND order_date <  '2025-03-01'
GROUP BY product_id, status
ORDER BY product_id ASC, status ASC NULLS LAST;`,
      },
      {
        title: 'Multi-Product Loyal Customers (COUNT(DISTINCT) + HAVING)',
        difficulty: 'Medium–Hard',
        prompt:
          'Among COMPLETED orders, find customer_ids with >= 2 distinct products, returning customer_id, distinct_products, total_spent sorted DESC.',
        optimizedSql: `SELECT
    customer_id,
    COUNT(DISTINCT product_id) AS distinct_products,
    SUM(amount)                AS total_spent
FROM orders
WHERE status = 'COMPLETED'
GROUP BY customer_id
HAVING COUNT(DISTINCT product_id) >= 2
ORDER BY total_spent DESC, customer_id ASC;`,
      },
      {
        title: 'High-Demand Non-Cancelled Products (NULL Trap + HAVING)',
        difficulty: 'Hard',
        prompt:
          'Among non-cancelled orders (keeping NULL status), return product_id, order_count, avg_amount for products with >= 2 orders and AVG(amount) >= 100.00.',
        optimizedSql: `SELECT
    product_id,
    COUNT(*)    AS order_count,
    AVG(amount) AS avg_amount
FROM orders
WHERE (status <> 'CANCELLED' OR status IS NULL)
GROUP BY product_id
HAVING COUNT(*) >= 2
   AND AVG(amount) >= 100.00
ORDER BY avg_amount DESC, product_id ASC;`,
      },
      {
        title: 'Clean Telemetry Engagement Rollup',
        difficulty: 'Hard',
        prompt:
          'From raw_events in [09:00, 12:00) on 2025-02-20 excluding leading/trailing space event_types, group by customer_id with >= 2 clean events.',
        optimizedSql: `SELECT
    customer_id,
    COUNT(*)                      AS clean_events,
    COUNT(DISTINCT source_system) AS distinct_sources,
    MAX(event_ts)                 AS last_event_ts
FROM raw_events
WHERE event_ts >= '2025-02-20 09:00:00'
  AND event_ts <  '2025-02-20 12:00:00'
  AND event_type NOT LIKE ' %'
  AND event_type NOT LIKE '% '
GROUP BY customer_id
HAVING COUNT(*) >= 2
ORDER BY clean_events DESC, customer_id ASC;`,
      },
    ],
  },
  {
    id: 5,
    title: 'Conditional Logic, NULL Defaults & Type Casting',
    shortTitle: 'CASE, COALESCE & CAST',
    status: 'done',
    stepLabel: 'Completed (8/8)',
    cheatSheet: 'cheatsheets/topic-05-conditional-null-casting.html',
    summary: 'Bucketing values, pivoting rows to metric columns, safe defaults, and type casting.',
    subtopics: [
      '5.1 CASE WHEN ... THEN ... ELSE ... END',
      '5.2 Conditional Aggregation & SQL Pivoting',
      '5.3 COALESCE() & NULLIF() (divide-by-zero protection)',
      '5.4 CAST(x AS type) & safe conversions',
    ],
    intro: {
      whatIsIt:
        'CASE WHEN works like if/elif/else inside SQL queries, COALESCE replaces NULLs with safe fallback values, NULLIF prevents divide-by-zero errors, and CAST converts values from one data type to another.',
      purpose:
        'Raw data arrives messy — missing NULL fields, text-formatted numbers/dates, zero denominators, and row values that stakeholders want pivoted into side-by-side KPI columns in a single pass.',
      deUsage: [
        'Cleaning Bronze -> Silver schemas with CAST(raw_val AS DECIMAL(10,2)), COALESCE(city, \'Unknown\'), and NULLIF(denom, 0).',
        'Computing conditional KPIs in Gold (SUM(CASE WHEN status = \'COMPLETED\' THEN amount ELSE 0 END)).',
        'Maps directly to PySpark when(...).otherwise(...), coalesce(...), and .cast(...) in Databricks.',
      ],
      beginnerAnalogy:
        'Think of CASE WHEN as labeling packages Small / Medium / Large by weight, COALESCE as stamping "Unknown" on blank address lines, and CAST as converting text "120" into a real calculator number 120.',
      interviewTip:
        'Always include ELSE 0 (or be aware NULL is returned when ELSE is omitted!), guard every division with NULLIF(denominator, 0), and master conditional aggregation — it shows up in over half of DataLemur/StrataScratch medium SQL interviews.',
    },
    syntaxCards: [
      {
        title: 'CASE WHEN, COALESCE, NULLIF & CAST Syntax',
        syntax: `SELECT
    CASE
        WHEN cond_1 THEN 'Label A'
        WHEN cond_2 THEN 'Label B'
        ELSE 'Other' -- Omitting ELSE returns NULL
    END AS segment,
    SUM(CASE WHEN status = 'COMPLETED' THEN amount ELSE 0 END) AS completed_rev,
    COALESCE(nullable_col, 'Unknown')                          AS clean_col,
    numerator / NULLIF(denominator, 0)                         AS safe_ratio,
    CAST(col AS DECIMAL(10, 2))                                AS casted_val
FROM table_name;`,
        note: 'CASE stops at the first TRUE branch. Always guard divisions with NULLIF(denom, 0) and avoid integer division via CAST(... AS REAL) or 100.0 *.',
      },
    ],
    examples: [
      {
        title: 'Example 1 — Clean Customer Segments & COALESCE (customers)',
        description:
          'Replaces NULL cities with Unknown via COALESCE, maps tiers to business segments via CASE WHEN, and casts IDs to TEXT.',
        sql: `SELECT
    customer_id,
    full_name,
    COALESCE(city, 'Unknown') AS clean_city,
    CASE
        WHEN tier = 'Enterprise' THEN 'VIP'
        WHEN tier = 'Pro'        THEN 'Paid'
        ELSE 'Standard'
    END AS segment,
    CAST(customer_id AS TEXT) AS customer_key_str
FROM customers
ORDER BY customer_id ASC;`,
      },
      {
        title: 'Example 2 — Single-Pass Pivoted Revenue & Completion % (orders)',
        description:
          'Pivots order statuses into side-by-side KPI columns and guards completion_pct against divide-by-zero with NULLIF.',
        sql: `SELECT
    customer_id,
    SUM(CASE WHEN status = 'COMPLETED' THEN amount ELSE 0 END)               AS completed_revenue,
    SUM(CASE WHEN status <> 'COMPLETED' OR status IS NULL THEN 1 ELSE 0 END) AS non_completed_orders,
    100.0 * SUM(CASE WHEN status = 'COMPLETED' THEN 1 ELSE 0 END)
        / NULLIF(COUNT(*), 0)                                                AS completion_pct
FROM orders
GROUP BY customer_id
ORDER BY completed_revenue DESC, customer_id ASC;`,
      },
    ],
    practice: [
      {
        title: 'Order Size Bucketing (CASE WHEN)',
        difficulty: 'Beginner',
        prompt:
          'Tag every order as Large (>= 200), Medium (100 to <200), or Small (< 100) sorted by order_id ASC.',
        optimizedSql: `SELECT
    order_id,
    amount,
    CASE
        WHEN amount >= 200.00 THEN 'Large'
        WHEN amount >= 100.00 THEN 'Medium'
        ELSE 'Small'
    END AS order_size
FROM orders
ORDER BY order_id ASC;`,
      },
      {
        title: 'Standardize Order Statuses (COALESCE + CASE)',
        difficulty: 'Beginner',
        prompt:
          'Return order_id, clean_status (NULL -> UNCONFIRMED), and is_finalized (Yes for COMPLETED/CANCELLED, No otherwise), sorted by order_id ASC.',
        optimizedSql: `SELECT
    order_id,
    COALESCE(status, 'UNCONFIRMED') AS clean_status,
    CASE
        WHEN status IN ('COMPLETED', 'CANCELLED') THEN 'Yes'
        ELSE 'No'
    END AS is_finalized
FROM orders
ORDER BY order_id ASC;`,
      },
      {
        title: 'Conditional Pivot of Order Counts',
        difficulty: 'Beginner–Medium',
        prompt:
          'Pivot orders by customer_id into completed_orders, cancelled_orders, and other_orders (including NULL), sorted by customer_id ASC.',
        optimizedSql: `SELECT
    customer_id,
    SUM(CASE WHEN status = 'COMPLETED' THEN 1 ELSE 0 END)                 AS completed_orders,
    SUM(CASE WHEN status = 'CANCELLED' THEN 1 ELSE 0 END)                 AS cancelled_orders,
    SUM(CASE WHEN status IN ('COMPLETED', 'CANCELLED') THEN 0 ELSE 1 END) AS other_orders
FROM orders
GROUP BY customer_id
ORDER BY customer_id ASC;`,
      },
      {
        title: 'Web vs Non-Web Channel Events (DataLemur Viewership)',
        difficulty: 'Medium',
        prompt:
          'Return a single-row summary of clean raw_events (no leading/trailing space) comparing web_events vs non_web_events (mobile/api).',
        optimizedSql: `SELECT
    SUM(CASE WHEN source_system = 'web' THEN 1 ELSE 0 END)              AS web_events,
    SUM(CASE WHEN source_system IN ('mobile', 'api') THEN 1 ELSE 0 END) AS non_web_events
FROM raw_events
WHERE event_type NOT LIKE ' %'
  AND event_type NOT LIKE '% ';`,
      },
      {
        title: 'Product Completion Rate % (NULLIF + Float Division)',
        difficulty: 'Medium',
        prompt:
          'For each product_id in orders, compute total_orders, completed_orders, and completion_rate_pct protected from integer division and divide-by-zero.',
        optimizedSql: `SELECT
    product_id,
    COUNT(*)                                              AS total_orders,
    SUM(CASE WHEN status = 'COMPLETED' THEN 1 ELSE 0 END) AS completed_orders,
    100.0 * SUM(CASE WHEN status = 'COMPLETED' THEN 1 ELSE 0 END)
        / NULLIF(COUNT(*), 0)                             AS completion_rate_pct
FROM orders
GROUP BY product_id
ORDER BY completion_rate_pct DESC, product_id ASC;`,
      },
      {
        title: 'Grouping by CASE Price Tiers',
        difficulty: 'Medium–Hard',
        prompt:
          'Bucket COMPLETED orders into High (>=200) vs Standard (<200) using CASE inside both SELECT and GROUP BY, sorted by total_revenue DESC.',
        optimizedSql: `SELECT
    CASE
        WHEN amount >= 200.00 THEN 'High (>=200)'
        ELSE 'Standard (<200)'
    END         AS price_tier,
    COUNT(*)    AS order_count,
    SUM(amount) AS total_revenue
FROM orders
WHERE status = 'COMPLETED'
GROUP BY
    CASE
        WHEN amount >= 200.00 THEN 'High (>=200)'
        ELSE 'Standard (<200)'
    END
ORDER BY total_revenue DESC;`,
      },
      {
        title: 'Recognized vs At-Risk Revenue Alert (HAVING + NULL)',
        difficulty: 'Hard',
        prompt:
          'Group orders by customer_id computing recognized_revenue, at_risk_revenue, and non_completed_count; keep customers with recognized_revenue > 330 or at_risk_revenue > 150.',
        optimizedSql: `SELECT
    customer_id,
    SUM(CASE WHEN status = 'COMPLETED' THEN amount ELSE 0 END) AS recognized_revenue,
    SUM(CASE WHEN status = 'COMPLETED' THEN 0 ELSE amount END) AS at_risk_revenue,
    SUM(CASE WHEN status = 'COMPLETED' THEN 0 ELSE 1 END)      AS non_completed_count
FROM orders
GROUP BY customer_id
HAVING SUM(CASE WHEN status = 'COMPLETED' THEN amount ELSE 0 END) > 330.00
    OR SUM(CASE WHEN status = 'COMPLETED' THEN 0 ELSE amount END) > 150.00
ORDER BY recognized_revenue DESC, customer_id ASC;`,
      },
      {
        title: 'Silver Contract Audit Summary (CASE Priority + GROUP BY)',
        difficulty: 'Hard',
        prompt:
          'Classify every row in orders by priority (Missing Status -> High-Value Cancelled -> Early Bulk Order -> Clean) and aggregate row_count & total_amount.',
        optimizedSql: `SELECT
    CASE
        WHEN status IS NULL THEN 'Missing Status'
        WHEN status = 'CANCELLED' AND amount > 100.00 THEN 'High-Value Cancelled'
        WHEN order_date < '2025-02-05' AND quantity > 1 THEN 'Early Bulk Order'
        ELSE 'Clean'
    END         AS audit_status,
    COUNT(*)    AS row_count,
    SUM(amount) AS total_amount
FROM orders
GROUP BY
    CASE
        WHEN status IS NULL THEN 'Missing Status'
        WHEN status = 'CANCELLED' AND amount > 100.00 THEN 'High-Value Cancelled'
        WHEN order_date < '2025-02-05' AND quantity > 1 THEN 'Early Bulk Order'
        ELSE 'Clean'
    END
ORDER BY row_count DESC, audit_status ASC;`,
      },
    ],
  },
  {
    id: 6,
    title: 'String & Numeric Functions',
    shortTitle: 'Strings & Numerics',
    status: 'done',
    stepLabel: 'Completed (8/8)',
    cheatSheet: 'cheatsheets/topic-06-string-numeric-functions.html',
    summary: 'Standardizing messy raw text and handling rounding & integer-division traps.',
    subtopics: [
      '6.1 TRIM, LOWER/UPPER, LENGTH, SUBSTRING, REPLACE, CONCAT, SPLIT_PART',
      '6.2 ROUND, CEIL/FLOOR, ABS, MOD & integer division traps',
    ],
    intro: {
      whatIsIt:
        'String and Numeric functions clean, parse, and adjust text and numbers row-by-row: TRIM removes extra spaces, LOWER/UPPER standardize casing, SUBSTRING/REPLACE/CONCAT reshape strings, and ROUND/CEIL/FLOOR/ABS/MOD handle exact numerical math.',
      purpose:
        'Raw upstream feeds often arrive with inconsistent spaces (" page_view " vs "CHECKOUT"), mixed casing, emails needing domain parsing, and long decimal ratios like 33.333333 that must be rounded cleanly for Gold reports.',
      deUsage: [
        'Standardizing dirty Bronze text (LOWER(TRIM(event_type))) so GROUP BY and JOINs do not split identical entities.',
        'Formatting Gold KPI ratios (ROUND(..., 2)) and extracting email domains or codes.',
        'Maps directly to PySpark functions trim(), lower(), upper(), substring(), split(), round(), ceil(), floor(), and abs().',
      ],
      beginnerAnalogy:
        'Think of String functions like spell-checking and trimming messy handwritten labels before filing them, and Numeric functions like rounding a $33.333... calculator result to clean cents ($33.33).',
      interviewTip:
        'Always TRIM and LOWER/UPPER text before grouping or joining dirty ingestion columns, and remember that any string function on NULL returns NULL (not an empty string!).',
    },
    syntaxCards: [
      {
        title: 'String & Numeric Functions Syntax',
        syntax: `SELECT
    LOWER(TRIM(col))              AS clean_text,
    UPPER(col)                    AS upper_text,
    LENGTH(col)                   AS char_len,
    SUBSTR(col, 1, 4)             AS prefix_4,      -- 1-based indexing in SQL!
    REPLACE(col, '_', '-')        AS replaced_text,
    a || ' - ' || b               AS joined_text,   -- or CONCAT(a, ' - ', b)
    ROUND(100.0 * x / NULLIF(y, 0), 2) AS pct_2dp,
    ABS(val), CEIL(val), FLOOR(val), val % 2
FROM table_name;`,
        note: 'SQL SUBSTR/SUBSTRING is 1-based (not 0-based like Python). String/numeric functions on NULL return NULL (wrap with COALESCE first when concatenating).',
      },
    ],
    examples: [
      {
        title: 'Example 1 — Bronze Event String Standardization (raw_events)',
        description:
          'Strips whitespace and lowercases messy event_type values (TRIM + LOWER) before grouping so variants unify cleanly.',
        sql: `SELECT
    LOWER(TRIM(event_type))  AS clean_event_type,
    COUNT(*)                 AS raw_rows,
    COUNT(DISTINCT event_id) AS unique_events
FROM raw_events
GROUP BY LOWER(TRIM(event_type))
ORDER BY raw_rows DESC, clean_event_type ASC;`,
      },
      {
        title: 'Example 2 — Rounded Product KPIs & Completion Rate (orders)',
        description:
          'Uses ROUND(..., 2) and ROUND(..., 1) over safe NULLIF float math to format product averages and percentages.',
        sql: `SELECT
    product_id,
    COUNT(*)              AS total_orders,
    ROUND(AVG(amount), 2) AS avg_order_amount,
    ROUND(
        100.0 * SUM(CASE WHEN status = 'COMPLETED' THEN 1 ELSE 0 END)
        / NULLIF(COUNT(*), 0),
        1
    )                     AS completion_rate_pct
FROM orders
GROUP BY product_id
ORDER BY completion_rate_pct DESC, product_id ASC;`,
      },
    ],
    practice: [
      {
        title: 'Clean Event Type Formatting (TRIM + LOWER + LENGTH)',
        difficulty: 'Beginner',
        prompt:
          'Return event_id, trimmed & lowercased clean_event_type, and trimmed char_length for all raw_events sorted by event_id ASC.',
        optimizedSql: `SELECT
    event_id,
    LOWER(TRIM(event_type))  AS clean_event_type,
    LENGTH(TRIM(event_type)) AS char_length
FROM raw_events
ORDER BY event_id ASC;`,
      },
      {
        title: 'Customer Display Labels (UPPER + || + COALESCE)',
        difficulty: 'Beginner',
        prompt:
          'Format customer_label as UPPER(full_name) (city), substituting Unknown when city is NULL, sorted by customer_id ASC.',
        optimizedSql: `SELECT
    customer_id,
    UPPER(full_name) || ' (' || COALESCE(city, 'Unknown') || ')' AS customer_label
FROM customers
ORDER BY customer_id ASC;`,
      },
      {
        title: 'Active Category Pricing & Spread (ROUND)',
        difficulty: 'Beginner–Medium',
        prompt:
          'Among active products, group by category returning active_products, rounded avg_price, and rounded price_spread, sorted by avg_price DESC, category ASC.',
        optimizedSql: `SELECT
    category,
    COUNT(*)                                    AS active_products,
    ROUND(AVG(unit_price), 2)                   AS avg_price,
    ROUND(MAX(unit_price) - MIN(unit_price), 2) AS price_spread
FROM products
WHERE is_active = TRUE
GROUP BY category
ORDER BY avg_price DESC, category ASC;`,
      },
      {
        title: 'Email Parsing (SPLIT_PART / SUBSTR + INSTR)',
        difficulty: 'Medium',
        prompt:
          'Extract username (before @) and email_domain (after @) for Pro/Enterprise customers sorted by customer_id ASC.',
        optimizedSql: `SELECT
    customer_id,
    full_name,
    SUBSTR(email, 1, INSTR(email, '@') - 1) AS username,
    SUBSTR(email, INSTR(email, '@') + 1)    AS email_domain
FROM customers
WHERE tier IN ('Pro', 'Enterprise')
ORDER BY customer_id ASC;`,
      },
      {
        title: 'Product URL Slugs & SKU Codes (REPLACE + SUBSTR + CAST)',
        difficulty: 'Medium',
        prompt:
          'For active products, build lowercase hyphenated product_slug and sku_code (<3-letter UPPER category>-<product_id>), sorted by product_id ASC.',
        optimizedSql: `SELECT
    product_id,
    REPLACE(LOWER(product_name), ' ', '-')                           AS product_slug,
    UPPER(SUBSTR(category, 1, 3)) || '-' || CAST(product_id AS TEXT) AS sku_code
FROM products
WHERE is_active = TRUE
ORDER BY product_id ASC;`,
      },
      {
        title: 'Whitespace Data Quality Scorecard (TRIM + ROUND)',
        difficulty: 'Medium–Hard',
        prompt:
          'Group raw_events by source_system computing total_rows, dirty_whitespace_rows, and clean_pct rounded to 1 decimal place.',
        optimizedSql: `SELECT
    source_system,
    COUNT(*)                                                                  AS total_rows,
    SUM(CASE WHEN event_type <> TRIM(event_type) THEN 1 ELSE 0 END)           AS dirty_whitespace_rows,
    ROUND(
        100.0 * SUM(CASE WHEN event_type = TRIM(event_type) THEN 1 ELSE 0 END)
        / NULLIF(COUNT(*), 0),
        1
    )                                                                         AS clean_pct
FROM raw_events
GROUP BY source_system
ORDER BY clean_pct ASC, source_system ASC;`,
      },
      {
        title: 'Product Benchmark Deviation (ABS + ROUND + NULL Trap)',
        difficulty: 'Hard',
        prompt:
          'Among non-cancelled orders (keeping NULL status), group by product_id with order_count, avg_amount, abs_diff_from_150; keep >=2 orders or avg >= 150.',
        optimizedSql: `SELECT
    product_id,
    COUNT(*)                            AS order_count,
    ROUND(AVG(amount), 2)               AS avg_amount,
    ROUND(ABS(AVG(amount) - 150.00), 2) AS abs_diff_from_150
FROM orders
WHERE (status <> 'CANCELLED' OR status IS NULL)
GROUP BY product_id
HAVING COUNT(*) >= 2
    OR AVG(amount) >= 150.00
ORDER BY abs_diff_from_150 ASC, product_id ASC;`,
      },
      {
        title: 'Modulo Sharding & Revenue Audit (% / MOD + ROUND)',
        difficulty: 'Hard',
        prompt:
          'Split COMPLETED orders into Shard-0 (even order_id) and Shard-1 (odd order_id), returning order_count, total_revenue, and avg_order_value rounded to 2 decimals.',
        optimizedSql: `SELECT
    'Shard-' || CAST(order_id % 2 AS TEXT) AS shard_name,
    COUNT(*)                               AS order_count,
    ROUND(SUM(amount), 2)                  AS total_revenue,
    ROUND(AVG(amount), 2)                  AS avg_order_value
FROM orders
WHERE status = 'COMPLETED'
GROUP BY 'Shard-' || CAST(order_id % 2 AS TEXT)
ORDER BY shard_name ASC;`,
      },
    ],
  },
  {
    id: 7,
    title: 'Date & Timestamp Functions',
    shortTitle: 'Dates & Timestamps',
    status: 'done',
    stepLabel: 'Completed (8/8)',
    cheatSheet: 'cheatsheets/topic-07-date-timestamp-functions.html',
    summary: 'Truncating, extracting, and computing differences on dates/timestamps for daily partitions.',
    subtopics: [
      '7.1 CURRENT_DATE / NOW & date literals',
      '7.2 EXTRACT / DATE_PART & DATE_TRUNC',
      '7.3 DATE_ADD / DATEDIFF & timezone awareness',
    ],
    intro: {
      whatIsIt:
        'Date and Timestamp functions inspect, truncate, and calculate differences on time-series data — pulling parts like year/month (EXTRACT), snapping timestamps to day/month boundaries (DATE_TRUNC), and computing intervals between dates (DATEDIFF, DATE_ADD).',
      purpose:
        'Nearly every Data Engineering pipeline is time-based: daily batch loads, Monthly Recurring Revenue (MRR), signup cohorts, SLA durations, and rolling lookback windows all require reliable date arithmetic and timezone consistency.',
      deUsage: [
        'Rolling transactions up to monthly or hourly Gold tables (DATE_TRUNC(\'month\', order_date)).',
        'Computing customer tenure, days-to-first-order (DATEDIFF), and lookback windows (CURRENT_DATE - 7 days).',
        'Maps directly to PySpark functions current_date(), year(), month(), date_trunc(), date_add(), and datediff().',
      ],
      beginnerAnalogy:
        'Think of DATE_TRUNC like stamping "2025-02" on every receipt from February so they sort into one monthly folder, and DATEDIFF like counting how many calendar days passed between signup and first purchase.',
      interviewTip:
        'Store timestamps in UTC in warehouse tables, and avoid wrapping indexed/partitioned date columns in functions inside WHERE (e.g., WHERE YEAR(order_date) = 2025 disables partition pruning — use >= \'2025-01-01\' AND < \'2026-01-01\' instead!).',
    },
    syntaxCards: [
      {
        title: 'Date & Timestamp Syntax (Warehouse Standard vs SQLite Sandbox)',
        syntax: `-- Postgres / Snowflake / Spark SQL:
DATE_TRUNC('month', dt)       -- Snap to month start
EXTRACT(MONTH FROM dt)        -- Extract month number (Spark: MONTH(dt))
DATE_ADD(dt, 7)               -- Add 7 days (Postgres: dt + INTERVAL '7 days')
DATEDIFF(end_dt, start_dt)    -- Days between dates

-- SQLite (DE SQL Studio Sandbox):
STRFTIME('%Y-%m-01', dt)      -- Truncate to month start
CAST(STRFTIME('%m', dt) AS INT)
DATE(dt, '+7 days')
CAST(JULIANDAY(end_dt) - JULIANDAY(start_dt) AS INT)`,
        note: 'Never wrap a date column in functions inside WHERE (e.g. YEAR(dt) = 2025 breaks partition pruning) — always use >= start AND < end.',
      },
    ],
    examples: [
      {
        title: 'Example 1 — Monthly Signup Cohort Rollup (customers)',
        description:
          'Truncates signup_date to month buckets to measure monthly new customers vs paid signups.',
        sql: `SELECT
    STRFTIME('%Y-%m-01', signup_date)               AS signup_month,
    COUNT(*)                                        AS new_customers,
    SUM(CASE WHEN tier <> 'Free' THEN 1 ELSE 0 END) AS paid_signups
FROM customers
GROUP BY STRFTIME('%Y-%m-01', signup_date)
ORDER BY signup_month ASC;`,
      },
      {
        title: 'Example 2 — Refund SLA Deadline & Order Age (orders)',
        description:
          'Adds 7 days for refund_deadline, calculates days_since_order, and filters Feb 2025 with SARGable >= and < bounds.',
        sql: `SELECT
    order_id,
    order_date,
    DATE(order_date, '+7 days')                                  AS refund_deadline,
    CAST(JULIANDAY('2025-02-28') - JULIANDAY(order_date) AS INT) AS days_since_order
FROM orders
WHERE status = 'COMPLETED'
  AND order_date >= '2025-02-01'
  AND order_date <  '2025-03-01'
ORDER BY order_date ASC, order_id ASC;`,
      },
    ],
    practice: [
      {
        title: 'Extract Signup Year & Month (EXTRACT / STRFTIME)',
        difficulty: 'Beginner',
        prompt:
          'Return customer_id, full_name, integer signup_year, and integer signup_month from customers sorted by customer_id ASC.',
        optimizedSql: `SELECT
    customer_id,
    full_name,
    CAST(STRFTIME('%Y', signup_date) AS INT) AS signup_year,
    CAST(STRFTIME('%m', signup_date) AS INT) AS signup_month
FROM customers
ORDER BY customer_id ASC;`,
      },
      {
        title: '14-Day Trial End & Audit Cutoff Diff (DATE + JULIANDAY)',
        difficulty: 'Beginner',
        prompt:
          'Compute trial_end_date (+14 days) and days_until_feb28 from signup_date for all customers, sorted by customer_id ASC.',
        optimizedSql: `SELECT
    customer_id,
    signup_date,
    DATE(signup_date, '+14 days')                                 AS trial_end_date,
    CAST(JULIANDAY('2025-02-28') - JULIANDAY(signup_date) AS INT) AS days_until_feb28
FROM customers
ORDER BY customer_id ASC;`,
      },
      {
        title: 'Hourly Ingestion Traffic Rollup (DATE_TRUNC / STRFTIME)',
        difficulty: 'Beginner–Medium',
        prompt:
          'Truncate event_ts to the hour and return event_hour, raw_rows, and unique_events across raw_events, sorted by event_hour ASC.',
        optimizedSql: `SELECT
    STRFTIME('%Y-%m-%d %H:00:00', event_ts) AS event_hour,
    COUNT(*)                                AS raw_rows,
    COUNT(DISTINCT event_id)                AS unique_events
FROM raw_events
GROUP BY STRFTIME('%Y-%m-%d %H:00:00', event_ts)
ORDER BY event_hour ASC;`,
      },
      {
        title: 'Weekday vs Weekend Revenue (DAYOFWEEK / %w)',
        difficulty: 'Medium',
        prompt:
          'Group COMPLETED orders into Weekend vs Weekday returning day_type, order_count, and total_revenue sorted DESC.',
        optimizedSql: `SELECT
    CASE WHEN STRFTIME('%w', order_date) IN ('0', '6') THEN 'Weekend' ELSE 'Weekday' END AS day_type,
    COUNT(*)              AS order_count,
    ROUND(SUM(amount), 2) AS total_revenue
FROM orders
WHERE status = 'COMPLETED'
GROUP BY CASE WHEN STRFTIME('%w', order_date) IN ('0', '6') THEN 'Weekend' ELSE 'Weekday' END
ORDER BY total_revenue DESC;`,
      },
      {
        title: 'SARGable 10-Day Rolling Audit (DATE + COALESCE)',
        difficulty: 'Medium',
        prompt:
          'Pull non-cancelled orders (NULL -> UNCONFIRMED) in the 10-day window before 2025-02-21 using a SARGable date filter.',
        optimizedSql: `SELECT
    order_id,
    order_date,
    amount,
    COALESCE(status, 'UNCONFIRMED') AS clean_status
FROM orders
WHERE (status <> 'CANCELLED' OR status IS NULL)
  AND order_date >= DATE('2025-02-21', '-10 days')
  AND order_date <  '2025-02-21'
ORDER BY order_date DESC, order_id ASC;`,
      },
      {
        title: 'Monthly Acquisition & Paid Share % (STRFTIME + CASE)',
        difficulty: 'Medium–Hard',
        prompt:
          'Group customers by signup_month returning free_users, paid_users, and paid_share_pct rounded to 1 decimal place.',
        optimizedSql: `SELECT
    STRFTIME('%Y-%m-01', signup_date)                              AS signup_month,
    SUM(CASE WHEN tier = 'Free' THEN 1 ELSE 0 END)                 AS free_users,
    SUM(CASE WHEN tier IN ('Pro', 'Enterprise') THEN 1 ELSE 0 END) AS paid_users,
    ROUND(
        100.0 * SUM(CASE WHEN tier IN ('Pro', 'Enterprise') THEN 1 ELSE 0 END)
        / NULLIF(COUNT(*), 0),
        1
    )                                                              AS paid_share_pct
FROM customers
GROUP BY STRFTIME('%Y-%m-01', signup_date)
ORDER BY signup_month ASC;`,
      },
      {
        title: 'Repeat-Purchase Activity Span (DATEDIFF + HAVING)',
        difficulty: 'Hard',
        prompt:
          'Among non-cancelled orders (keeping NULL status), return customer_id, order_count, first_order_date, last_order_date, and active_span_days where span > 0.',
        optimizedSql: `SELECT
    customer_id,
    COUNT(*)                                                             AS order_count,
    MIN(order_date)                                                      AS first_order_date,
    MAX(order_date)                                                      AS last_order_date,
    CAST(JULIANDAY(MAX(order_date)) - JULIANDAY(MIN(order_date)) AS INT) AS active_span_days
FROM orders
WHERE (status <> 'CANCELLED' OR status IS NULL)
GROUP BY customer_id
HAVING CAST(JULIANDAY(MAX(order_date)) - JULIANDAY(MIN(order_date)) AS INT) > 0
ORDER BY active_span_days DESC, customer_id ASC;`,
      },
      {
        title: 'Hourly Event & Duplicate Audit (STRFTIME + TRIM + LOWER)',
        difficulty: 'Hard',
        prompt:
          'For raw_events in [09:00, 12:00), group by hourly bucket and cleaned event_type returning raw_rows, unique_events, and duplicate_rows.',
        optimizedSql: `SELECT
    STRFTIME('%Y-%m-%d %H:00:00', event_ts) AS event_hour,
    LOWER(TRIM(event_type))                 AS clean_event_type,
    COUNT(*)                                AS raw_rows,
    COUNT(DISTINCT event_id)                AS unique_events,
    COUNT(*) - COUNT(DISTINCT event_id)     AS duplicate_rows
FROM raw_events
WHERE event_ts >= '2025-02-20 09:00:00'
  AND event_ts <  '2025-02-20 12:00:00'
GROUP BY STRFTIME('%Y-%m-%d %H:00:00', event_ts), LOWER(TRIM(event_type))
ORDER BY duplicate_rows DESC, event_hour ASC, clean_event_type ASC;`,
      },
    ],
  },
  {
    id: 8,
    title: 'Core Relational Joins',
    shortTitle: 'INNER, LEFT, RIGHT, FULL',
    status: 'upcoming',
    stepLabel: 'Upcoming',
    summary: 'Combining fact and dimension tables and avoiding the WHERE-undoes-LEFT-JOIN trap.',
    subtopics: [
      '8.1 INNER JOIN & multi-table joins',
      '8.2 LEFT, RIGHT & FULL OUTER JOIN',
      '8.3 ON vs WHERE filter placement trap',
    ],
  },
  {
    id: 9,
    title: 'Advanced Joins & Cardinality',
    shortTitle: 'SELF, CROSS & Anti-Joins',
    status: 'upcoming',
    stepLabel: 'Upcoming',
    summary: 'Hierarchies, calendar grids, anti-joins for missing records, and preventing row explosions.',
    subtopics: [
      '9.1 SELF JOIN (referrals & org hierarchies)',
      '9.2 CROSS JOIN (date/grid generation)',
      '9.3 Anti-Joins (LEFT JOIN ... WHERE right.id IS NULL)',
      '9.4 Cardinality (1:1, 1:N, M:N) & row explosion prevention',
    ],
  },
  {
    id: 10,
    title: 'Subqueries & EXISTS',
    shortTitle: 'Subqueries & EXISTS',
    status: 'upcoming',
    stepLabel: 'Upcoming',
    summary: 'Scalar subqueries, derived tables, correlated checks, and the NOT IN NULL trap.',
    subtopics: [
      '10.1 Scalar subqueries & derived tables in FROM',
      '10.2 IN vs NOT IN (silent NULL trap)',
      '10.3 EXISTS / NOT EXISTS & correlated subqueries',
    ],
  },
  {
    id: 11,
    title: 'Common Table Expressions (CTEs)',
    shortTitle: 'CTEs & WITH RECURSIVE',
    status: 'upcoming',
    stepLabel: 'Upcoming',
    summary: 'Structuring readable Bronze → Silver → Gold pipelines and traversing trees.',
    subtopics: [
      '11.1 Single & chained CTEs (WITH ... AS)',
      '11.2 Recursive CTEs (WITH RECURSIVE hierarchies & date series)',
    ],
  },
  {
    id: 12,
    title: 'Set Operations',
    shortTitle: 'UNION, INTERSECT, EXCEPT',
    status: 'upcoming',
    stepLabel: 'Upcoming',
    summary: 'Stacking datasets and comparing table snapshots for data reconciliation.',
    subtopics: [
      '12.1 Schema alignment rules',
      '12.2 UNION vs UNION ALL (performance in ETL)',
      '12.3 INTERSECT & EXCEPT / MINUS (snapshot diffing)',
    ],
  },
  {
    id: 13,
    title: 'Window Functions — Partitions & Ranking',
    shortTitle: 'Window Ranking',
    status: 'upcoming',
    stepLabel: 'Upcoming',
    summary: 'Computing row-level rankings inside partitions without collapsing rows.',
    subtopics: [
      '13.1 Windows vs GROUP BY',
      '13.2 OVER (PARTITION BY ... ORDER BY ...)',
      '13.3 ROW_NUMBER vs RANK vs DENSE_RANK & NTILE',
    ],
  },
  {
    id: 14,
    title: 'Window Functions — Offsets, Aggregates & Frames',
    shortTitle: 'LAG, LEAD & Frames',
    status: 'upcoming',
    stepLabel: 'Upcoming',
    summary: 'Time-series comparisons, running totals, moving averages, and frame boundaries.',
    subtopics: [
      '14.1 LAG, LEAD, FIRST_VALUE, LAST_VALUE',
      '14.2 Running SUM/AVG/COUNT & percent-of-total',
      '14.3 ROWS BETWEEN vs RANGE BETWEEN frames',
    ],
  },
  {
    id: 15,
    title: 'Core DE Interview Patterns',
    shortTitle: 'DE Interview Patterns',
    status: 'upcoming',
    stepLabel: 'Upcoming',
    summary: 'Classic Data Engineering coding challenges combining Topics 1–14.',
    subtopics: [
      '15.1 CDC & Event Deduplication',
      '15.2 Top-N-Per-Group with ties',
      '15.3 Clickstream Sessionization',
      '15.4 Gaps & Islands + Cohort Retention',
    ],
  },
  {
    id: 16,
    title: 'DDL, DML & Transactions',
    shortTitle: 'DDL, DML & ACID',
    status: 'upcoming',
    stepLabel: 'Upcoming',
    summary: 'Creating/modifying tables, mutating rows safely, and transactional guarantees.',
    subtopics: [
      '16.1 CREATE, ALTER, DROP, TRUNCATE',
      '16.2 INSERT, UPDATE, DELETE (DELETE vs TRUNCATE vs DROP)',
      '16.3 ACID Transactions (BEGIN, COMMIT, ROLLBACK)',
    ],
  },
  {
    id: 17,
    title: 'Views, Materialized Views & Temp Tables',
    shortTitle: 'Views & Temp Tables',
    status: 'upcoming',
    stepLabel: 'Upcoming',
    summary: 'Choosing the right abstraction for staging, sharing, and caching metrics.',
    subtopics: [
      '17.1 Standard Views vs Materialized Views',
      '17.2 Temp Tables vs CTEs in ETL pipelines',
    ],
  },
  {
    id: 18,
    title: 'Data Modeling & Warehousing',
    shortTitle: 'Normalization & Star Schema',
    status: 'upcoming',
    stepLabel: 'Upcoming',
    summary: 'OLTP Normalization (1NF–3NF) vs OLAP Dimensional Modeling (Star/Snowflake).',
    subtopics: [
      '18.1 1NF, 2NF, 3NF Normalization',
      '18.2 Star vs Snowflake Schema',
      '18.3 Fact vs Dimension Tables, Grain & Surrogate Keys',
    ],
  },
  {
    id: 19,
    title: 'Incremental Loads, Upserts (MERGE), SCD & Data Quality',
    shortTitle: 'MERGE, SCD & Quality',
    status: 'upcoming',
    stepLabel: 'Upcoming',
    summary: 'Idempotent pipelines, MERGE upserts, tracking history (SCD Type 1/2/3), and SQL tests.',
    subtopics: [
      '19.1 Watermarks, CDC & Idempotent Re-runs',
      '19.2 MERGE / Upsert Patterns',
      '19.3 SCD Type 1, Type 2 (eff_start/eff_end/is_current) & Type 3',
      '19.4 SQL Data Quality Assertions',
    ],
  },
  {
    id: 20,
    title: 'Semi-Structured Data & Databricks / Spark SQL',
    shortTitle: 'JSON & Spark/Delta SQL',
    status: 'upcoming',
    stepLabel: 'Upcoming',
    summary: 'Querying JSON/Arrays and translating SQL into Spark/Databricks Delta Lake workflows.',
    subtopics: [
      '20.1 JSON & Array Functions (EXPLODE, UNNEST, FROM_JSON)',
      '20.2 spark.sql(...) & Temp Views',
      '20.3 Delta Lake Time Travel, OPTIMIZE & VACUUM',
    ],
  },
  {
    id: 21,
    title: 'SQL Execution Order, Indexing & Query Optimization',
    shortTitle: 'Optimization & EXPLAIN',
    status: 'upcoming',
    stepLabel: 'Upcoming',
    summary: 'Logical execution order, B-Trees, partition pruning, EXPLAIN plans, and join strategies.',
    subtopics: [
      '21.1 Logical SQL Execution Order',
      '21.2 B-Tree Indexes, Partitioning & Partition Pruning',
      '21.3 EXPLAIN / EXPLAIN ANALYZE & Join Strategies (Broadcast/Hash/Merge)',
    ],
  },
];
