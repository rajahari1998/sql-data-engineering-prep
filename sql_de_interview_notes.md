# SQL for Data Engineering — Master Interview & Learning Notes

> **Target Roles:** Data Engineer (DE), Analytics Engineer, PySpark / Databricks SQL Prerequisite  
> **Course Structure:** Flexible Living Roadmap (21 Topics, Beginner → Advanced) | Bite-sized pacing (Intro → Syntax & 2 DE Examples → 8–10 Cumulative Interview Practice Questions)  
> **Interactive Visualizer:** **DE SQL Studio** (React + Vite + `sql.js`, GitHub Pages ready)

---

## Shared Mini DE Warehouse (`de_retail_warehouse`)

Used consistently across our roadmap and **DE SQL Studio** (extensible anytime we need new schemas):
1. `customers` (6 rows): `customer_id` (PK), `full_name`, `email` (UNIQUE), `city` (nullable), `tier`, `referred_by` (FK → `customers`, nullable), `signup_date`
2. `products` (5 rows): `product_id` (PK), `product_name`, `category`, `unit_price`, `is_active`
3. `orders` (8 rows): `order_id` (PK), `customer_id` (FK), `product_id` (FK), `order_date`, `quantity`, `amount`, `status` (nullable)
4. `raw_events` (7 rows): `event_id`, `customer_id` (FK), `event_type` (messy whitespace/case), `event_ts`, `source_system`

---

## 21-Topic Ordered SQL for Data Engineering Roadmap

1. **RDBMS, Schemas, Data Types & Keys** (`1.1` Relational Structure · `1.2` Data Types · `1.3` PK/FK/UNIQUE/NOT NULL/CHECK · `1.4` `NULL` Concept · `1.5` DDL/DML/DQL Map & Modeling Intuition)
2. **Basic Querying, Filtering & `NULL` Logic** (`SELECT`, `FROM`, `AS`, `WHERE`, `AND`/`OR`/`NOT`, `IN`, `BETWEEN`, `LIKE`, `IS NULL` / `IS NOT NULL`)
3. **Sorting, Limiting & Unique Values** (`ORDER BY`, `ASC`/`DESC`, `NULLS FIRST`/`LAST`, `LIMIT`, `OFFSET`, `DISTINCT`)
4. **Aggregations & Grouping** (`COUNT(*)`, `COUNT(col)`, `COUNT(DISTINCT)`, `SUM`, `AVG`, `MIN`, `MAX`, `GROUP BY`, `HAVING` vs `WHERE`)
5. **Conditional Logic, NULL Defaults & Type Casting** (`CASE WHEN`, Conditional Aggregation / Pivoting, `COALESCE`, `NULLIF`, `CAST`)
6. **String & Numeric Functions** (`TRIM`, `LOWER`/`UPPER`, `SUBSTRING`, `REPLACE`, `CONCAT`, `SPLIT_PART`, `ROUND`, `CEIL`/`FLOOR`, integer division)
7. **Date & Timestamp Functions** (`CURRENT_DATE`/`NOW`, `EXTRACT`/`DATE_PART`, `DATE_TRUNC`, `DATE_ADD`/`DATEDIFF`, timezones)
8. **Core Relational Joins** (`INNER`, `LEFT`, `RIGHT`, `FULL OUTER`, multi-table joins, `ON` vs `WHERE` trap)
9. **Advanced Joins & Cardinality** (`SELF JOIN`, `CROSS JOIN`, Anti-Joins, `1:1`/`1:N`/`M:N` row explosion)
10. **Subqueries & `EXISTS`** (Scalar subqueries, derived tables, `IN` vs `NOT IN` NULL trap, `EXISTS`/`NOT EXISTS`, correlated subqueries)
11. **Common Table Expressions (`CTEs`)** (`WITH`, multi-step Bronze → Silver → Gold pipelines, `WITH RECURSIVE`)
12. **Set Operations** (`UNION`, `UNION ALL`, `INTERSECT`, `EXCEPT` / `MINUS`, snapshot reconciliation)
13. **Window Functions — Partitions & Ranking** (`OVER`, `PARTITION BY`, `ROW_NUMBER`, `RANK`, `DENSE_RANK`, `NTILE`)
14. **Window Functions — Offsets, Aggregates & Frames** (`LAG`, `LEAD`, `FIRST_VALUE`/`LAST_VALUE`, running totals, `ROWS` vs `RANGE`)
15. **Core DE Interview Patterns** (Deduplication, Top-N-Per-Group, Sessionization, Gaps & Islands, Retention)
16. **DDL, DML & Transactions** (`CREATE`, `ALTER`, `DROP`, `TRUNCATE`, `INSERT`, `UPDATE`, `DELETE`, ACID)
17. **Views, Materialized Views & Temp Tables** (Views vs Materialized Views vs Temp Tables vs CTEs)
18. **Data Modeling & Warehousing** (`1NF`/`2NF`/`3NF`, Star vs Snowflake Schema, Fact vs Dimension, Grain, Surrogate Keys)
19. **Incremental Loads, Upserts (`MERGE`), SCD & Data Quality** (Watermarks, Idempotency, `MERGE`, SCD Type 1/2/3, DQ checks)
20. **Semi-Structured Data & Databricks / Spark SQL** (JSON/Arrays, `EXPLODE`/`UNNEST`, `spark.sql(...)`, Delta Lake Time Travel, `OPTIMIZE`/`VACUUM`)
21. **SQL Execution Order, Indexing & Query Optimization** (Logical execution order, B-Tree indexes, Partition Pruning, `EXPLAIN`, Join strategies)

---

## Topic 1: RDBMS, Schemas, Data Types & Keys

> **1-Page A4 Cheat Sheet:** [Topic 1 Cheat Sheet](./public/cheatsheets/topic-01-rdbms-schemas-types-keys.html) · [Live Studio Page](https://rajahari1998.github.io/sql-data-engineering-prep/?topic=1)

### Subtopics
- **1.1** Relational Structure (Databases, Schemas, Tables, Rows, Columns)
- **1.2** SQL Data Types (`INT`, `DECIMAL`, `VARCHAR`, `BOOLEAN`, `DATE`, `TIMESTAMP`)
- **1.3** Keys & Constraints (`PRIMARY KEY`, `FOREIGN KEY`, `UNIQUE`, `NOT NULL`, `CHECK`)
- **1.4** The `NULL` Concept (Unknown/Missing vs `0` vs `''`)
- **1.5** SQL Command Families (`DDL` vs `DML` vs `DQL`) & Modeling Intuition

### Step 1: Overview
- **(a) What is this topic?**  
  An **RDBMS** (Relational Database Management System — like PostgreSQL, MySQL, Snowflake, or Databricks SQL) stores structured data in **tables** made of **rows** (records) and typed **columns** (fields). Columns enforce strict data types and integrity rules like **Primary Keys** and **Foreign Keys**, and **SQL** is the standard language used to define and query those tables.
- **(b) What is its purpose?**  
  Instead of dumping all company data into one messy spreadsheet where numbers get stored as text and customer info is duplicated thousands of times, an RDBMS guarantees clean data types, prevents duplicate or orphaned records, and connects related tables reliably through keys.
- **(c) How Data Engineers use it daily:**  
  - Inspecting upstream application database schemas (column types, Primary/Foreign keys, and nullable columns) before building ETL/ELT ingestion pipelines.  
  - Designing Bronze / Silver / Gold warehouse tables so numeric sums, dates, and joins never fail on mismatched types.  
  - Working directly with **PySpark DataFrames** and **Databricks Delta tables** — `spark.sql(...)` builds on the exact same relational table, data-type, key, and `NULL` concepts.

### Step 2: Syntax & 2 Practical DE Examples

#### Core Syntax (Defining a Relational Table & Keys)
```sql
CREATE TABLE table_name (
  id_col      INT PRIMARY KEY,
  required_col VARCHAR(100) NOT NULL,
  unique_col  VARCHAR(120) UNIQUE NOT NULL,
  optional_col VARCHAR(60),              -- NULL allowed by default
  price_col   DECIMAL(10, 2) NOT NULL,
  is_active   BOOLEAN DEFAULT TRUE,
  created_dt  DATE NOT NULL,
  parent_id   INT,
  FOREIGN KEY (parent_id) REFERENCES parent_table(id_col)
);
```

#### Example 1 — Dimension Table (`customers`) with `PK`, `UNIQUE`, `NOT NULL`, and Nullable `city`
```sql
CREATE TABLE customers (
  customer_id INT PRIMARY KEY,
  full_name   VARCHAR(100) NOT NULL,
  email       VARCHAR(120) UNIQUE NOT NULL,
  city        VARCHAR(60),               -- Nullable: city may be missing at signup
  tier        VARCHAR(20) NOT NULL,
  signup_date DATE NOT NULL
);
```
*DE Purpose:* Enforces one unique row per customer (`customer_id`), prevents duplicate signups (`email`), and explicitly allows missing `city` (`NULL`) instead of fake placeholders like `"N/A"`.

#### Example 2 — Fact Table (`orders`) with Exact Money Type & Foreign Key Integrity
```sql
CREATE TABLE orders (
  order_id    INT PRIMARY KEY,
  customer_id INT NOT NULL,
  product_id  INT NOT NULL,
  order_date  DATE NOT NULL,
  quantity    INT NOT NULL,
  amount      DECIMAL(10, 2) NOT NULL,   -- Exact fixed-point decimal for money
  status      VARCHAR(20),               -- Nullable for unconfirmed/pending ingestion states
  FOREIGN KEY (customer_id) REFERENCES customers(customer_id),
  FOREIGN KEY (product_id)  REFERENCES products(product_id)
);
```
*DE Purpose:* Ensures every incoming order points to a valid existing `customer_id` and `product_id` (referential integrity) and stores `amount` as exact `DECIMAL(10, 2)` instead of `VARCHAR` or `FLOAT`.

### Step 3: Practice Problems & Solutions

#### Q1 (Beginner) — Design the `products` Catalog Table
- **Problem:** Create `products` with unique non-null `product_id`, required `product_name` (`100`), required `category` (`40`), exact `unit_price` (`10, 2`), and `is_active` defaulting to `TRUE`.
- **My Query:**
```sql
CREATE TABLE products (
    product_id INT PRIMARY KEY NOT NULL,
    product_name VARCHAR(100) NOT NULL,
    category VARCHAR(40) NOT NULL,
    unit_price DECIMAL(10,2) NOT NULL,
    is_active BOOLEAN DEFAULT TRUE
);
```
- **Cleaner / Optimized Version:**
```sql
CREATE TABLE products (
    product_id   INT PRIMARY KEY,
    product_name VARCHAR(100) NOT NULL,
    category     VARCHAR(40) NOT NULL,
    unit_price   DECIMAL(10, 2) NOT NULL,
    is_active    BOOLEAN NOT NULL DEFAULT TRUE
);
```
- **Why it is better:** `PRIMARY KEY` already implies `NOT NULL + UNIQUE`, so repeating `NOT NULL` on `product_id` is redundant. Meanwhile, adding `NOT NULL` to `is_active` ensures an upstream job cannot explicitly insert `NULL` (since `DEFAULT TRUE` only triggers when the column is omitted).

#### Q2 (Beginner) — Design the `warehouses` Dimension Table
- **Problem:** Create `warehouses` with unique non-null `warehouse_id`, unique required `warehouse_code` (`12`), required `region` (`50`), nullable `manager_email` (`120`), and required date+time `created_at`.
- **My Query:**
```sql
CREATE TABLE warehouses (
    warehouse_id INT PRIMARY KEY NOT NULL,
    warehouse_code VARCHAR(12) UNIQUE NOT NULL,
    region VARCHAR(50) NOT NULL,
    manager_email VARCHAR(120),
    created_at DATETIME NOT NULL
);
```
- **Cleaner / Optimized Version:**
```sql
CREATE TABLE warehouses (
    warehouse_id   INT PRIMARY KEY,
    warehouse_code VARCHAR(12) UNIQUE NOT NULL,
    region         VARCHAR(50) NOT NULL,
    manager_email  VARCHAR(120),
    created_at     TIMESTAMP NOT NULL
);
```
- **Why it is better:** Drops the redundant `NOT NULL` on `PRIMARY KEY` and uses `TIMESTAMP` (standard across PostgreSQL, Snowflake, BigQuery, and Databricks/Spark SQL) instead of MySQL-specific `DATETIME`.

#### Q3 (Beginner — Schema Bug Fix) — Fix Broken `payments` DDL
- **Problem:** Fix 4 schema bugs in `payments` (integer PK `payment_id`, mandatory FK `order_id -> orders(order_id)`, exact `DECIMAL(10,2)` `paid_amount`, `DATE` `payment_date`, and non-null `currency` defaulting to `'USD'`).
- **My Query (corrected closing parenthesis placement):**
```sql
CREATE TABLE payments (
    payment_id INT PRIMARY KEY,
    order_id INT NOT NULL,
    paid_amount DECIMAL(10,2) NOT NULL,
    payment_date DATE NOT NULL,
    currency VARCHAR(3) NOT NULL DEFAULT 'USD',
    FOREIGN KEY (order_id) REFERENCES orders(order_id)
);
```
- **Cleaner / Optimized Version:**
```sql
CREATE TABLE payments (
    payment_id   INT PRIMARY KEY,
    order_id     INT NOT NULL,
    paid_amount  DECIMAL(10, 2) NOT NULL,
    payment_date DATE NOT NULL,
    currency     CHAR(3) NOT NULL DEFAULT 'USD',
    FOREIGN KEY (order_id) REFERENCES orders(order_id)
);
```
- **Why it is better:** `FOREIGN KEY` belongs **inside** `CREATE TABLE (...)` after a comma. Using `CHAR(3)` for fixed-length 3-letter ISO currency codes (`'USD'`, `'INR'`) clearly signals fixed width (though `VARCHAR(3)` also works across all engines).

#### Q4 (Intermediate — Bronze Ingestion) — Design `raw_click_events` Staging Table
- **Problem:** Build a Bronze staging table accepting duplicate `event_id`s (`BIGINT` > 2.1B), mandatory `customer_id`, `event_type`, `event_ts` (`TIMESTAMP`), optional non-negative `duration_sec`, and mandatory `source_system` defaulting to `'web'`.
- **My Query:**
```sql
CREATE TABLE raw_click_events (
    event_id BIGINT NOT NULL ,
    customer_id INT NOT NULL,
    event_type VARCHAR(50) NOT NULL,
    event_ts TIMESTAMP NOT NULL,
    duration_sec INT CHECK(duration_sec>=0),
    source_system VARCHAR(30) DEFAULT 'web' NOT NULL
);
```
- **Cleaner / Optimized Version:**
```sql
CREATE TABLE raw_click_events (
    event_id      BIGINT NOT NULL,
    customer_id   INT NOT NULL,
    event_type    VARCHAR(50) NOT NULL,
    event_ts      TIMESTAMP NOT NULL,
    duration_sec  INT CHECK (duration_sec >= 0),
    source_system VARCHAR(30) NOT NULL DEFAULT 'web'
);
```
- **Why it is better:** Places `NOT NULL` before `DEFAULT 'web'` (required in MySQL and cleaner across all SQL engines). Also note how `CHECK (duration_sec >= 0)` lets `NULL` rows pass while blocking negatives (`-1`), and omitting `PRIMARY KEY` on `event_id` lets duplicate CDC/Kafka events land safely for Silver deduplication.

#### Q5 (Hard — Self-Referencing FK & Value Guardrails) — Design `customers` Table
- **Problem:** Build `customers` with PK `customer_id`, required `full_name` (`100`), unique required `email` (`120`), nullable `city` (`60`), `tier` defaulting to `'Free'` restricted to `('Free', 'Pro', 'Enterprise')`, nullable `referred_by` referencing `customers(customer_id)` (and disallowing self-referral), and required `DATE` `signup_date`.
- **My Query:**
```sql
CREATE TABLE customers (
    customer_id INT PRIMARY KEY,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(120) UNIQUE NOT NULL,
    city VARCHAR(60),
    tier VARCHAR(20) NOT NULL DEFAULT 'Free' CHECK (tier IN ('Free', 'Pro', 'Enterprise')),
    referred_by INT CHECK (referred_by <> customer_id),
    signup_date DATE NOT NULL,
    FOREIGN KEY (referred_by) REFERENCES customers(customer_id)
);
```
- **Cleaner / Optimized Version:**
```sql
CREATE TABLE customers (
    customer_id INT PRIMARY KEY,
    full_name   VARCHAR(100) NOT NULL,
    email       VARCHAR(120) UNIQUE NOT NULL,
    city        VARCHAR(60),
    tier        VARCHAR(20) NOT NULL DEFAULT 'Free' CHECK (tier IN ('Free', 'Pro', 'Enterprise')),
    referred_by INT,
    signup_date DATE NOT NULL,
    CHECK (referred_by <> customer_id),
    FOREIGN KEY (referred_by) REFERENCES customers(customer_id)
);
```
- **Why it is better:** Moves the multi-column `CHECK (referred_by <> customer_id)` to a table-level constraint so it runs cleanly on strict ANSI SQL and MySQL (not just Postgres/SQLite). Note also a classic SQL rule: when `referred_by` is `NULL`, `NULL <> customer_id` evaluates to `UNKNOWN`, and `CHECK` permits `UNKNOWN` — so top-level customers with `referred_by = NULL` are still allowed!

---

## Topic 2: Basic Querying, Filtering & `NULL` Logic

> **1-Page A4 Cheat Sheet:** [Topic 2 Cheat Sheet](./public/cheatsheets/topic-02-basic-querying-filtering-null.html) · [Live Studio Page](https://rajahari1998.github.io/sql-data-engineering-prep/?topic=2)

### Subtopics
- **2.1** Reading Columns (`SELECT`, `FROM`, `AS` aliases, basic arithmetic)
- **2.2** Row Filtering (`WHERE`, `=`, `!=`/`<>`, `<`, `<=`, `>`, `>=`)
- **2.3** Logical & Pattern Operators (`AND`, `OR`, `NOT`, `()`, `IN`/`NOT IN`, `BETWEEN`, `LIKE`/`ILIKE`)
- **2.4** Three-Valued Logic (`IS NULL`, `IS NOT NULL`, why `col = NULL` and `col != NULL` silently fail)

### Step 1: Overview
- **(a) What is this topic?**  
  `SELECT`, `FROM`, and `WHERE` form SQL's core **Data Query Language (DQL)** foundation for reading rows from a table, picking or renaming columns, and filtering out unwanted records using comparison operators, logical operators (`AND`/`OR`/`NOT`), pattern matching (`LIKE`), and explicit `NULL` checks (`IS NULL` / `IS NOT NULL`).
- **(b) What is its purpose?**  
  Production tables contain millions of rows and dozens of columns, including noisy test data, cancelled transactions, and missing values (`NULL`s). `SELECT` + `WHERE` lets you extract only the exact slice of valid columns and rows your downstream pipeline or dashboard needs.
- **(c) How Data Engineers use it daily:**  
  - Filtering raw Bronze tables (e.g., keeping only `status = 'COMPLETED'` orders or non-null customer emails) before loading Silver tables.  
  - Writing data quality checks to catch broken ingestion rows (`WHERE email IS NULL` or `WHERE amount <= 0`).  
  - Directly translating to **PySpark** `.select(...)` and `.filter(...)` / `.where(...)` DataFrame operations and **Databricks** `spark.sql(...)` transformations.

### Step 2: Syntax & 2 Practical DE Examples

#### Core Syntax (`SELECT`, `FROM`, `WHERE`, Logical Operators & `NULL`)
```sql
SELECT col1, col2 AS alias_name, col3 / col4 AS computed_col
FROM table_name
WHERE condition_1
  AND (condition_2 OR condition_3)
  AND col4 IN ('val1', 'val2')
  AND col5 BETWEEN '2025-01-01' AND '2025-01-31'
  AND col6 LIKE '%@domain.com'
  AND col7 IS NOT NULL;
```
> **Key Rules:**
> - **Operator Precedence:** `AND` binds tighter than `OR` — always wrap `OR` inside `(...)`.
> - **`LIKE` Wildcards:** `%` matches 0+ characters; `_` matches exactly 1 character.
> - **`NULL` Trap:** Never write `col = NULL` or `col != NULL` (both evaluate to `UNKNOWN`). Always use **`IS NULL`** or **`IS NOT NULL`**.
> - **Negating `!=` / `<>`:** `WHERE status != 'CANCELLED'` also **drops `NULL` rows** unless you explicitly write `OR status IS NULL`.

#### Example 1 — Bronze → Silver Clean High-Value Orders (`orders`)
```sql
SELECT
    order_id,
    customer_id,
    amount,
    quantity,
    amount / quantity AS unit_revenue
FROM orders
WHERE status = 'COMPLETED'
  AND amount >= 100;
```
*DE Purpose:* Extracts valid completed orders >= \$100 and computes `unit_revenue` per unit, dropping `CANCELLED`, `PENDING`, and `NULL` status rows.

#### Example 2 — Data Quality & Target Segment Filter (`customers`)
```sql
SELECT
    customer_id,
    full_name,
    email,
    city,
    tier
FROM customers
WHERE tier IN ('Pro', 'Enterprise')
  AND (city IS NULL OR email LIKE '%@cloudco.io');
```
*DE Purpose:* Combines `IN`, `LIKE`, parentheses around `OR`, and `IS NULL` to isolate paid-tier customers missing a `city` value or belonging to a specific domain.

### Step 3: Practice Problems & Solutions

#### Q1 (Beginner — Pure Topic 2) — Active Compute Products
- **Problem:** Return `product_id`, `product_name`, `unit_price` for active products (`is_active = TRUE`) in the `'Compute'` category.
- **My Query:**
```sql
SELECT product_id, product_name, unit_price
FROM products
WHERE category = 'Compute' AND is_active = TRUE;
```
- **Cleaner / Optimized Version:**
```sql
SELECT
    product_id,
    product_name,
    unit_price
FROM products
WHERE category = 'Compute'
  AND is_active = TRUE;
```
- **Why it is better:** Putting each column and `AND` condition on its own indented line makes multi-filter pipeline SQL easy to review and debug in code reviews. Also, selecting only the 3 needed columns (instead of `SELECT *`) minimizes I/O in columnar warehouses like Snowflake and Databricks.

#### Q2 (Beginner — Pure Topic 2) — Flag Large Orders (`OR` Condition)
- **Problem:** Return `order_id`, `order_date`, `amount` for orders with at least `2` units or amount at least `200.00`.
- **My Query:**
```sql
SELECT 
    order_ID,
    order_date,
    amount
FROM orders
WHERE quantity >= 2 
    OR amount >= 200;
```
- **Cleaner / Optimized Version:**
```sql
SELECT
    order_id,
    order_date,
    amount
FROM orders
WHERE quantity >= 2
   OR amount >= 200.00;
```
- **Why it is better:** Matches exact lowercase `order_id` from the schema (preventing column-casing mismatches in downstream PySpark/BI connectors) and writes `200.00` to match the `DECIMAL(10, 2)` column scale cleanly.

#### Q3 (Beginner–Medium — Cumulative Topics 1 + 2) — Non-Referred / Organic Customers (`NULL` Trap)
- **Problem:** Return `customer_id` and `full_name` for customers **not** referred by customer `1` (including customers with `referred_by = NULL`).
- **My Query:**
```sql
SELECT 
    customer_id,
    full_name
FROM customers
WHERE referred_by <> 1 OR referred_by IS NULL;
```
- **Cleaner / Optimized Version:**
```sql
SELECT
    customer_id,
    full_name
FROM customers
WHERE (referred_by <> 1 OR referred_by IS NULL);
```
- **Why it is better:** Wrapping the `OR` branch in parentheses protects your filter from operator-precedence bugs if another `AND` condition is added later. *(Note: In PostgreSQL/Databricks, `WHERE referred_by IS DISTINCT FROM 1` is an even shorter `NULL`-safe alternative, whereas `<> 1 OR IS NULL` works across 100% of SQL engines.)*

#### Q4 (Medium — Cumulative Topics 1 + 2) — Paid-Tier January Signups with Known City
- **Problem:** Return `customer_id`, `full_name AS account_name`, `city`, `tier AS plan_tier`, `signup_date` for `'Pro'` / `'Enterprise'` customers who signed up in January 2025 (`2025-01-01` to `2025-01-31`) with a non-null `city`.
- **My Query:**
```sql
SELECT 
    customer_id,
    full_name as account_name,
    city,
    tier as plan_tier,
    signup_date
FROM customers
WHERE tier IN ('Pro', 'Enterprise')
    AND (signup_date BETWEEN '2025-01-01' AND '2025-01-31')
    AND city IS NOT NULL;
```
- **Cleaner / Optimized Version:**
```sql
SELECT
    customer_id,
    full_name AS account_name,
    city,
    tier AS plan_tier,
    signup_date
FROM customers
WHERE tier IN ('Pro', 'Enterprise')
  AND signup_date BETWEEN '2025-01-01' AND '2025-01-31'
  AND city IS NOT NULL;
```
- **Why it is better:** Consistent uppercase `AS` and clean alignment without extra parentheses around `BETWEEN`. **DE Interview Tip:** `BETWEEN '2025-01-01' AND '2025-01-31'` is safe for a `DATE` column, but for a `TIMESTAMP` column always use `>= '2025-01-01' AND < '2025-02-01'` so you don't drop events on Jan 31 after `00:00:00`!

#### Q5 (Medium — Cumulative Topics 1 + 2) — Unresolved Orders & Per-Unit Price (`NULL` Negation Trap)
- **Problem:** Return `order_id`, `customer_id`, `amount`, `status`, and `amount / quantity AS unit_price_paid` for every order where `status` is not `'COMPLETED'` (including `NULL` status rows).
- **My Query:**
```sql
SELECT 
    order_id,
    customer_id,
    amount,
    status,
    amount / quantity AS unit_price_paid
FROM orders
WHERE status <> 'COMPLETED' OR status IS NULL;
```
- **Cleaner / Optimized Version:**
```sql
SELECT
    order_id,
    customer_id,
    amount,
    status,
    amount / quantity AS unit_price_paid
FROM orders
WHERE (status <> 'COMPLETED' OR status IS NULL);
```
- **Why it is better:** Wrapping `(status <> 'COMPLETED' OR status IS NULL)` in parentheses guards against operator-precedence bugs if another `AND` condition is added later. Notice `amount` is `DECIMAL(10, 2)` so division preserves decimals (if both operands were integers, Postgres/SQLite would truncate).

#### Q6 (Medium–Hard — Cumulative Topics 1 + 2) — Bronze Clickstream Anomaly Audit (`TIMESTAMP` + `LIKE`)
- **Problem:** Pull `event_id`, `customer_id`, `event_type`, `event_ts`, `source_system` from `raw_events` where `source_system <> 'web'`, `event_ts` is in `[2025-02-20 09:00:00, 2025-02-20 11:00:00)`, and `event_type` has leading/trailing space or equals `'CHECKOUT'`.
- **My Query:**
```sql
SELECT 
    event_id,
    customer_id,
    event_type,
    event_ts,
    source_system
FROM raw_events
WHERE source_system <> 'web' 
    AND (event_ts >= '2025-02-20 09:00:00' AND event_ts < '2025-02-20 11:00:00')
    AND (event_type LIKE ' %' OR event_type LIKE '% ' OR event_type = 'CHECKOUT')
```
- **Cleaner / Optimized Version:**
```sql
SELECT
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
  );
```
- **Why it is better:** Removes unnecessary parentheses around `AND` conditions (while keeping the essential parentheses around the `OR` block!), aligns the half-open timestamp range `[start, end)`, and ends cleanly with `;`.

#### Doubt Note: `TIMESTAMP` Ranges & `LIKE %`
- **Real-world analogy:** A half-open `TIMESTAMP` window (`>= '09:00:00' AND < '11:00:00'`) works like hourly shifts — `10:59:59.999` belongs to the 9–11 batch, while `11:00:00` sharp belongs to the next batch (`>= 11:00 AND < 13:00`). Zero gaps, zero double-counting!
- **Half-open `[start, end)` pattern:** Prefer `ts >= start AND ts < end` over `BETWEEN` for timestamps so sub-second rows (`10:59:59.500`) are never missed.
- **`LIKE` wildcards & `NULL` / case traps:**
  - `%` = 0 or more characters (`'abc%'` starts with `'abc'`, `'%xyz'` ends with `'xyz'`, `'%mid%'` contains `'mid'`, `' %'` starts with space, `'% '` ends with space).
  - `_` = exactly 1 character (`'____ %'` = 4-letter word followed by space).
  - `NULL LIKE '%'` and `NULL NOT LIKE '%'` both return `UNKNOWN` (dropped by `WHERE`).
  - `LIKE` is case-sensitive in Postgres/Spark (`ILIKE` ignores case), whereas SQLite/MySQL `LIKE` is case-insensitive by default.

#### Bonus Drill 1 (`LIKE %` and `_`) — Non-`.io` Customers with 4-Letter First Names
- **Problem:** Return `customer_id`, `full_name`, `email` for customers whose `email` does not end in `.io` and whose first name has exactly 4 letters.
- **My Query & Cleaner Version:**
```sql
SELECT
    customer_id,
    full_name,
    email
FROM customers
WHERE email NOT LIKE '%.io'
  AND full_name LIKE '____ %';
```
- **DE Tip:** If `email` were nullable, `email NOT LIKE '%.io'` would drop `NULL` emails — add `(email NOT LIKE '%.io' OR email IS NULL)` whenever a column is nullable!

#### Bonus Drill 2 (`TIMESTAMP` Half-Open Window + `LIKE`) — Micro-Batch Event Slice
- **Problem:** Pull `event_id`, `event_type`, `event_ts` from `raw_events` in `[2025-02-20 09:10:00, 2025-02-20 10:15:00)` where `event_type` starts with `'CHECK'` or ends with `'in'`.
- **My Query & Cleaner Version:**
```sql
SELECT
    event_id,
    event_type,
    event_ts
FROM raw_events
WHERE event_ts >= '2025-02-20 09:10:00'
  AND event_ts <  '2025-02-20 10:15:00'
  AND (
        event_type LIKE 'CHECK%'
     OR event_type LIKE '%in'
  );
```
- **Why it is better:** Uses `>=` (inclusive start) + `<` (exclusive end) so boundary timestamp `10:15:00` is cleanly deferred to the next batch with zero overlap.

#### Q7 (Hard — Cumulative Topics 1 + 2) — Targeted Order Audit (`IN` + Precedence + `NULL`)
- **Problem:** Return `order_id`, `customer_id`, `amount`, `status` for orders belonging to customers `1`, `2`, or `3` where either `amount >= 200.00` or `status` is not `'COMPLETED'` (including `NULL`).
- **My Query:**
```sql
SELECT
    order_id,
    customer_id,
    amount,
    status
FROM orders
WHERE (customer_id = 1 OR customer_id = 2 OR customer_id = 3)
    AND (
        amount >= 200 
        OR status NOT LIKE 'COMPLETED' 
        OR status IS NULL
    );
```
- **Cleaner / Optimized Version:**
```sql
SELECT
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
  );
```
- **Why it is better:** `IN (1, 2, 3)` replaces the repetitive `OR` chain cleanly (and prevents missing-parentheses bugs), while `status <> 'COMPLETED'` avoids pattern-matching overhead when no wildcards (`%`/`_`) are needed.

#### Q8 (Hard — Cumulative Topics 1 + 2: DE Data Contract Quarantine)
- **Problem:** Pull `order_id`, `customer_id`, `order_date`, `quantity`, `amount`, `status` from `orders` for rows breaking any of 4 Silver contracts: (1) `status IS NULL`, (2) `CANCELLED` with `amount > 100`, (3) `order_date < '2025-02-05'` with `quantity > 1`, or (4) `amount <= 0` or `quantity <= 0`.
- **My Query:**
```sql
SELECT
    order_id,
    customer_id,
    order_date,
    quantity,
    amount,
    status
FROM orders
WHERE status IS NULL
    OR (status = 'CANCELLED' AND amount > 100)
    OR (order_date < '2025-02-05' AND quantity > 1)
    OR (amount <=0 OR quantity <=0 );
```
- **Cleaner / Optimized Version:**
```sql
SELECT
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
   OR quantity <= 0;
```
- **Why it is better:** Flattens the top-level `OR` branches cleanly while keeping the necessary parentheses around each compound `AND` branch, aligns spacing (`<= 0`, `100.00`), and makes each contract rule easy to tag individually later when we learn `CASE WHEN`.

---

## Topic 3: Sorting, Limiting & Unique Values (`ORDER BY`, `LIMIT`, `DISTINCT`)

> **1-Page A4 Cheat Sheet:** [Topic 3 Cheat Sheet](./public/cheatsheets/topic-03-sorting-limiting-distinct.html) · [Live Studio Page](https://rajahari1998.github.io/sql-data-engineering-prep/?topic=3)

### Subtopics
- **3.1** Sorting (`ORDER BY`, `ASC`/`DESC`, multi-column sorting, sorting by aliases, `NULLS FIRST`/`NULLS LAST`)
- **3.2** Limiting & Pagination (`LIMIT`, `OFFSET`, why `LIMIT` without `ORDER BY` is non-deterministic)
- **3.3** Deduplicating Output (`DISTINCT`, single vs multi-column `DISTINCT`, `NULL` behavior)

### Step 1: Overview
- **(a) What is this topic?**  
  `ORDER BY`, `LIMIT`/`OFFSET`, and `DISTINCT` control the **shape, order, and uniqueness** of your query's output: `ORDER BY` sorts rows ascending or descending, `LIMIT`/`OFFSET` slices the top or paginated rows, and `DISTINCT` removes duplicate rows from the final `SELECT` result.
- **(b) What is its purpose?**  
  Database tables have **no guaranteed row order** on disk — reading the same table twice without `ORDER BY` can return rows in different sequences. Meanwhile, raw tables often contain repeated values (like multiple orders from the same customer or duplicate event IDs). These clauses make outputs deterministic, readable, and deduplicated.
- **(c) How Data Engineers use it daily:**  
  - Inspecting the latest or highest-value records in a pipeline (`ORDER BY event_ts DESC LIMIT 10`).  
  - Checking unique dimension values or counting distinct entities during data profiling (`SELECT DISTINCT source_system`).  
  - Directly maps to **PySpark** `.orderBy(...)` / `.sort(...)`, `.limit(...)`, and `.distinct()` / `.dropDuplicates()` in Databricks!

### Step 2: Syntax & 2 Practical DE Examples

#### Core Syntax (`DISTINCT`, `ORDER BY`, `LIMIT`, `OFFSET`)
```sql
SELECT DISTINCT col1, col2 AS alias_name
FROM table_name
WHERE condition
ORDER BY alias_name DESC NULLS LAST, col1 ASC
LIMIT 5 OFFSET 0;
```
> **Key Rules:**
> - **Execution Order So Far:** `FROM` → `WHERE` → `SELECT` (`DISTINCT`) → `ORDER BY` → `LIMIT`/`OFFSET`. Because `ORDER BY` runs *after* `SELECT`, you can sort by `SELECT` aliases (`alias_name`) — unlike `WHERE`!
> - **`ASC` vs `DESC`:** `ASC` (smallest to largest / oldest to newest) is the default if omitted.
> - **`NULL` Sort Order:** Postgres/Spark/Snowflake sort `NULL`s **last** on `ASC` and **first** on `DESC`; SQLite/MySQL sort `NULL`s **first** on `ASC` and **last** on `DESC`. Use **`NULLS FIRST` / `NULLS LAST`** (supported in Postgres, SQLite 3.30+, Snowflake, Spark SQL) to make it explicit!
> - **`LIMIT` Without `ORDER BY`:** Non-deterministic — always pair `LIMIT` with `ORDER BY` (and a tie-breaker like `order_id ASC`).
> - **`DISTINCT` Scope:** Applies to the **entire row combination** of selected columns (`SELECT DISTINCT a, b` deduplicates `(a, b)` pairs), and treats multiple `NULL`s as a **single** distinct value.

#### Example 1 — Top 3 Highest Completed Orders with Tie-Breaker (`orders`)
```sql
SELECT
    order_id,
    customer_id,
    order_date,
    amount AS order_amount
FROM orders
WHERE status = 'COMPLETED'
ORDER BY order_amount DESC, order_date ASC
LIMIT 3;
```
*DE Purpose:* Sorts completed orders by `order_amount` descending (using the `SELECT` alias!) and breaks ties by earliest `order_date`, returning only the top 3 records.

#### Example 2 — Unique `(customer_id, source_system)` Pairs (`raw_events`)
```sql
SELECT DISTINCT
    customer_id,
    source_system
FROM raw_events
ORDER BY customer_id ASC, source_system ASC;
```
*DE Purpose:* Profiles which channels each active customer used while collapsing duplicate raw events (such as duplicate `event_id = 502` on `(2, 'mobile')`).

### Step 3: Practice Problems & Solutions

#### Q1 (Beginner — Pure Topic 3) — Unique Ordering Customers
- **Problem:** Return every unique `customer_id` from `orders`, sorted ascending.
- **My Query & Cleaner Version:**
```sql
SELECT DISTINCT customer_id
FROM orders
ORDER BY customer_id ASC;
```
- **Why it is optimal:** Writing `ASC` explicitly makes sort direction unmistakable during code reviews, and selecting only `customer_id` minimizes the shuffle/hash-deduplication cost in distributed engines like Spark SQL.

#### Q2 (Beginner — Pure Topic 3) — 3 Most Recent Customers (`ORDER BY` + Tie-Breaker + `LIMIT`)
- **Problem:** Return `customer_id`, `full_name`, `signup_date` for the 3 newest customers, breaking same-date ties by smallest `customer_id`.
- **My Query & Cleaner Version:**
```sql
SELECT
    customer_id,
    full_name,
    signup_date
FROM customers
ORDER BY signup_date DESC, customer_id ASC
LIMIT 3;
```
- **Why it is optimal:** Including `customer_id ASC` as a secondary sort key makes `LIMIT 3` 100% deterministic even when two customers share the exact same `signup_date`.

#### Q3 (Beginner–Medium — Cumulative Topics 1–3) — Paginated Active Product Catalog
- **Problem:** Fetch Page 2 (`2` rows per page) of active products (`is_active = TRUE`) ordered by `unit_price DESC, product_id ASC`.
- **My Query & Cleaner Version:**
```sql
SELECT
    product_id,
    product_name,
    unit_price
FROM products
WHERE is_active = TRUE
ORDER BY unit_price DESC, product_id ASC
LIMIT 2 OFFSET 2;
```
- **DE Scaling Tip:** Pagination uses `OFFSET = (page_number - 1) * page_size`. At large scale (millions of rows), deep `OFFSET` scans and discards skipped rows — DE APIs prefer **keyset pagination** (`WHERE unit_price < last_seen_price ... LIMIT 2`).

#### Q4 (Medium — Cumulative Topics 1–3) — Unique Customer-Product Pairs (`DISTINCT`)
- **Problem:** Return every unique `(customer_id, product_id)` pair for `'COMPLETED'` orders, sorted by `customer_id ASC, product_id ASC`.
- **My Query & Cleaner Version:**
```sql
SELECT DISTINCT
    customer_id,
    product_id
FROM orders
WHERE status = 'COMPLETED'
ORDER BY customer_id ASC, product_id ASC;
```
- **Why it is optimal:** `WHERE` filters out non-completed rows *before* `SELECT DISTINCT` deduplicates the `(customer_id, product_id)` pairs, avoiding unnecessary hash/sort work in Spark/warehouses.

#### Q5 (Medium — Cumulative Topics 1–3) — Customer Directory with `NULLS LAST`
- **Problem:** Return `customer_id`, `full_name`, `city`, `tier` for `'Pro'` and `'Enterprise'` customers sorted by `city ASC` with `NULL`s at the bottom, breaking ties by `customer_id ASC`.
- **My Query:**
```sql
SELECT 
    customer_id,
    full_name,
    city,
    tier    
FROM customers
WHERE tier IN ('Pro', 'Enterprise')
ORDER BY city ASC NULLs LAST, customer_id ASC;
```
- **Cleaner / Optimized Version:**
```sql
SELECT
    customer_id,
    full_name,
    city,
    tier
FROM customers
WHERE tier IN ('Pro', 'Enterprise')
ORDER BY city ASC NULLS LAST, customer_id ASC;
```
- **DE Portability Note:** `NULLS LAST` works natively in PostgreSQL, Snowflake, SQLite 3.30+, and Databricks/Spark SQL (`.asc_nulls_last()`). In MySQL (which lacks `NULLS LAST`), use `ORDER BY city IS NULL ASC, city ASC, customer_id ASC`.

#### Q6 (Medium–Hard — Cumulative Topics 1–3) — Top 2 Non-Cancelled Unit-Price Orders
- **Problem:** Return `order_id`, `status`, `amount`, `quantity`, and `amount / quantity AS unit_price` for the top 2 non-cancelled orders (keeping `NULL` status rows), ordered by `unit_price DESC, order_id ASC`.
- **My Query:**
```sql
SELECT 
    order_id,
    status,
    amount,
    quantity,
    amount/quantity AS unit_price    
FROM orders
WHERE status <> 'CANCELLED' OR status IS NULL
ORDER BY unit_price DESC, order_id ASC LIMIT 2;
```
- **Cleaner / Optimized Version:**
```sql
SELECT
    order_id,
    status,
    amount,
    quantity,
    amount / quantity AS unit_price
FROM orders
WHERE (status <> 'CANCELLED' OR status IS NULL)
ORDER BY unit_price DESC, order_id ASC
LIMIT 2;
```
- **Why it is better:** Wraps `(status <> 'CANCELLED' OR status IS NULL)` in parentheses to protect against future `AND` filters, puts `LIMIT 2` on its own line, and highlights that `ORDER BY` can reference the `unit_price` alias because `ORDER BY` executes after `SELECT`.

#### Q7 (Hard — Cumulative Topics 1–3) — 2nd-Highest Distinct Completed Order Amount
- **Problem:** Find the 2nd-highest distinct `amount` among `'COMPLETED'` orders, labeled `second_highest_amount`.
- **My Query:**
```sql
SELECT DISTINCT
     amount AS second_highest_amount 
FROM orders
WHERE status = 'COMPLETED'
ORDER BY amount DESC LIMIT 1 OFFSET 1;
```
- **Cleaner / Optimized Version:**
```sql
SELECT DISTINCT
    amount AS second_highest_amount
FROM orders
WHERE status = 'COMPLETED'
ORDER BY amount DESC
LIMIT 1 OFFSET 1;
```
- **DE Interview Note:** `DISTINCT` ensures tied top values (`400.00`, `400.00`) collapse to one row before `OFFSET 1` skips the top value. *(Follow-up edge case: if fewer than 2 distinct amounts exist, `LIMIT 1 OFFSET 1` returns 0 rows — we'll see how subqueries/windows handle returning `NULL` in Topics 10 & 13.)*

#### Q8 (Hard — Cumulative Topics 1–3) — Deduplicated Micro-Batch Event Feed
- **Problem:** Pull distinct `(event_id, customer_id, event_type, event_ts, source_system)` from `raw_events` for non-web events in `[2025-02-20 09:00:00, 2025-02-20 11:00:00)`, sorted by `event_ts DESC, event_id ASC`.
- **My Query & Cleaner Version:**
```sql
SELECT DISTINCT
    event_id,
    customer_id,
    event_type,
    event_ts,
    source_system
FROM raw_events
WHERE source_system <> 'web'
  AND event_ts >= '2025-02-20 09:00:00'
  AND event_ts <  '2025-02-20 11:00:00'
ORDER BY event_ts DESC, event_id ASC;
```
- **DE Best-Practice Note:** Explicitly naming columns in `SELECT DISTINCT` (instead of `SELECT DISTINCT *`) prevents schema evolution (e.g., adding an `ingested_at` timestamp later) from silently breaking deduplication. Remember `DISTINCT` collapses *identical* rows; when duplicate IDs carry different timestamps, we use `ROW_NUMBER()` (Topics 13–15).

---

## Topic 4: Aggregations & Grouping (`GROUP BY`, `HAVING`)

> **1-Page A4 Cheat Sheet:** [Topic 4 Cheat Sheet](./public/cheatsheets/topic-04-aggregations-grouping.html) · [Live Studio Page](https://rajahari1998.github.io/sql-data-engineering-prep/?topic=4)

### Subtopics
- **4.1** Aggregate Functions (`COUNT(*)`, `COUNT(col)`, `COUNT(DISTINCT col)`, `SUM`, `AVG`, `MIN`, `MAX` — and how each handles `NULL`)
- **4.2** Grouping (`GROUP BY` single & multi-column rules, non-aggregated column rule)
- **4.3** Filtering Groups (`HAVING` vs `WHERE` — pre-group row filter vs post-group bucket filter)

### Step 1: Overview
- **(a) What is this topic?**  
  SQL **Aggregations** (`COUNT`, `SUM`, `AVG`, `MIN`, `MAX`) compress many rows into single summary numbers, **`GROUP BY`** splits rows into category buckets so aggregates are computed once per bucket, and **`HAVING`** filters out entire group buckets after aggregation.
- **(b) What is its purpose?**  
  Raw transaction or event logs contain thousands or billions of individual rows, whereas stakeholders, dashboards, and Gold warehouse tables need **business metrics per group** — such as total revenue per customer, daily order counts, or average spend per tier — while ignoring `NULL` traps in `COUNT` and `AVG`.
- **(c) How Data Engineers use it daily:**  
  - Building **Gold layer summary tables** (e.g., `daily_revenue_by_category`, `orders_per_customer`).  
  - Running pipeline reconciliation & data-quality checks (`COUNT(*)`, `COUNT(DISTINCT order_id)` to verify zero duplicates or missing rows after ingestion).  
  - Maps directly to **PySpark** `.groupBy(...).agg(count(...), sum(...))` and **Databricks** SQL aggregation pipelines!

### Step 2: Syntax & 2 Practical DE Examples

#### Core Syntax (`COUNT`, `SUM`, `AVG`, `MIN`, `MAX`, `GROUP BY`, `HAVING`)
```sql
SELECT
    group_col_1,
    COUNT(*)                AS total_rows,
    COUNT(nullable_col)     AS non_null_rows,
    COUNT(DISTINCT id_col)  AS unique_ids,
    SUM(metric_col)         AS total_val,
    AVG(metric_col)         AS avg_val,
    MIN(metric_col)         AS min_val,
    MAX(metric_col)         AS max_val
FROM table_name
WHERE row_level_condition          -- Runs BEFORE grouping
GROUP BY group_col_1
HAVING SUM(metric_col) > 300       -- Runs AFTER grouping
ORDER BY total_val DESC;
```
> **Key Rules:**
> - **Execution Order:** `FROM` → `WHERE` → `GROUP BY` → `HAVING` → `SELECT` → `ORDER BY` → `LIMIT`.
> - **`COUNT(*)` vs `COUNT(col)` vs `AVG(col)` (`NULL` Trap!):**
>   - `COUNT(*)` counts **every row**, even if all columns are `NULL`.
>   - `COUNT(col)`, `SUM(col)`, `AVG(col)`, `MIN(col)`, `MAX(col)` **ignore `NULL`s**! *(So `AVG(col)` divides only by the non-null count — NOT total row count!)*
> - **The Golden `GROUP BY` Rule:** Every non-aggregated column in `SELECT` **must** appear in `GROUP BY` (otherwise SQL cannot know which row's value to display for the bucket!).
> - **`WHERE` vs `HAVING`:** Filter individual rows in `WHERE` (before grouping — faster and reduces memory), and filter aggregated metrics (`SUM(...) > ...`, `COUNT(*) > 1`) in `HAVING` (after grouping).

#### Example 1 — High-Revenue Completed Customers (`orders`)
```sql
SELECT
    customer_id,
    COUNT(*)    AS total_orders,
    SUM(amount) AS total_revenue,
    AVG(amount) AS avg_order_value
FROM orders
WHERE status = 'COMPLETED'
GROUP BY customer_id
HAVING SUM(amount) > 330.00
ORDER BY total_revenue DESC;
```
*DE Purpose:* Filters out `CANCELLED`/`PENDING`/`NULL` orders *before* grouping in `WHERE`, groups by `customer_id`, drops customer `2` (`$325.00`) in `HAVING`, and keeps top customers `6` (`$400.00`) and `1` (`$335.00`).

#### Example 2 — Bronze Event Reconciliation (`raw_events`)
```sql
SELECT
    source_system,
    COUNT(*)                 AS raw_event_rows,
    COUNT(DISTINCT event_id) AS unique_events,
    MIN(event_ts)            AS first_seen_ts,
    MAX(event_ts)            AS last_seen_ts
FROM raw_events
GROUP BY source_system
ORDER BY raw_event_rows DESC;
```
*DE Purpose:* Compares total ingested rows (`COUNT(*)`) vs distinct IDs (`COUNT(DISTINCT event_id)`) per `source_system`, immediately flagging duplicate events arriving from `mobile` (`3` raw rows vs `2` unique events).

### Step 3: Practice Problems & Solutions

#### Q1 (Beginner — Pure Topic 4) — Customer Order Count & Total Amount
- **Problem:** Return `customer_id`, `order_count`, and `total_amount` across all orders regardless of `status`.
- **My Query:**
```sql
SELECT
     customer_id,
     count(*) AS order_count,
     SUM(amount) AS total_amount
FROM orders
GROUP BY customer_id ;
```
- **Cleaner / Optimized Version:**
```sql
SELECT
    customer_id,
    COUNT(*)    AS order_count,
    SUM(amount) AS total_amount
FROM orders
GROUP BY customer_id
ORDER BY customer_id ASC;
```
- **Why it is better:** Uppercases `COUNT(*)` consistently and adds `ORDER BY customer_id ASC` so the output order is deterministic across database engines and Spark executors.

#### Doubt Note: How `GROUP BY`, `COUNT(*)`, and `SUM()` Work
- **Analogy:** Sorting receipts into separate baskets per customer (`GROUP BY`), then counting slips (`COUNT(*)`) and adding totals (`SUM`) inside each basket.
- **`GROUP BY` vs `DISTINCT`:** `DISTINCT` discards duplicates; `GROUP BY` **packs all matching rows into 1 bucket per unique value** so `COUNT(*)`, `SUM()`, etc. can measure them before collapsing each bucket into 1 row.
- **`GROUP BY` without `HAVING`:** Totally valid (used whenever you want *all* buckets, like Q1). **`HAVING` without `GROUP BY`:** Practically always pair `HAVING` *with* `GROUP BY`.
- **DE `NULL` Rules:** `COUNT(*)` counts every row (even with `NULL`s); `SUM(col)` / `COUNT(col)` / `AVG(col)` skip `NULL`s; if the `GROUP BY` column itself has `NULL`s, all `NULL`s collapse into **one `NULL` bucket**. Every non-aggregated `SELECT` column must appear in `GROUP BY`.

#### Q2 (Beginner — Pure Topic 4) — Duplicate `event_id` Detection (`GROUP BY` + `HAVING`)
- **Problem:** Find every `event_id` in `raw_events` appearing more than once, along with `row_count`.
- **My Query (corrected alias `row_count` + `;`):**
```sql
SELECT
     event_id,
     COUNT(*) AS row_count
FROM raw_events
GROUP BY event_id
HAVING COUNT(*) > 1;
```
- **Cleaner / Optimized Version:**
```sql
SELECT
    event_id,
    COUNT(*) AS row_count
FROM raw_events
GROUP BY event_id
HAVING COUNT(*) > 1
ORDER BY row_count DESC, event_id ASC;
```
- **Why it is better:** Adds deterministic ordering (`ORDER BY row_count DESC, event_id ASC`) so the worst duplicate spikes appear right at the top of Data Quality alert reports. Note also why `HAVING COUNT(*) > 1` uses `COUNT(*)` instead of the `row_count` alias: `HAVING` executes **before** `SELECT`, so `row_count` does not exist yet when `HAVING` runs!

#### Q3 (Beginner–Medium — Cumulative Topics 1–4) — `city` Completeness Audit (`COUNT(*)` vs `COUNT(col)`)
- **Problem:** For each `tier` in `customers`, return `total_customers` (`COUNT(*)`) and `customers_with_city` (`COUNT(city)`), sorted by `tier ASC`.
- **My Query & Optimal Version:**
```sql
SELECT
    tier,
    COUNT(*)    AS total_customers,
    COUNT(city) AS customers_with_city
FROM customers
GROUP BY tier
ORDER BY tier ASC;
```
- **DE Interview Insight:** `COUNT(*)` counts every row in the bucket, while `COUNT(city)` skips `NULL`s — allowing single-pass Data Quality completeness audits without dropping rows in `WHERE`.

#### Q4 (Medium — Cumulative Topics 1–4) — Top Purchasing Customer by Total Units
- **Problem:** Find the single `customer_id` with the highest `SUM(quantity)` across `'COMPLETED'` orders (tie-break `customer_id ASC`).
- **My Query:**
```sql
SELECT
     customer_id,
     SUM(quantity) AS total_units
FROM orders
WHERE status = 'COMPLETED'
GROUP BY customer_id
ORDER BY total_units DESC, customer_id ASC LIMIT 1;
```
- **Cleaner / Optimized Version:**
```sql
SELECT
    customer_id,
    SUM(quantity) AS total_units
FROM orders
WHERE status = 'COMPLETED'
GROUP BY customer_id
ORDER BY total_units DESC, customer_id ASC
LIMIT 1;
```
- **Why it is better:** Puts `LIMIT 1` on its own line for readability. *(DE Follow-up Note: `LIMIT 1` returns one winner; when interviews ask for **all** tied winners, we'll use `RANK()` / `DENSE_RANK()` in Topic 13.)*

#### Strategy Note: The 4-Question "SQL Cracking Formula"
1. **Where does the data live?** → `FROM`
2. **Which individual rows get dropped BEFORE counting?** → `WHERE`
3. **What goes on each "Lego cup" (look for *"per..."* / *"by..."* / *"for each..."*)?** → `GROUP BY`
4. **What goes on each cup's output (`SELECT`) + filter cups (`HAVING`) + sort (`ORDER BY`)?**

#### Q5 (Medium — Cumulative Topics 1–4) — February Summary by Product & Status
- **Problem:** For February 2025 orders, group by `(product_id, status)` returning `order_count` and `total_amount`, sorted by `product_id ASC, status ASC NULLS LAST`.
- **My Query:**
```sql
SELECT
     product_id,
     status,
     COUNT(*) AS order_count,
     SUM(amount) AS total_amount
FROM orders
WHERE order_date >= '2025-02-01' AND order_date <= '2025-02-28'
GROUP BY product_id, status
ORDER BY product_id ASC, status ASC NULLS LAST;
```
- **Cleaner / Optimized Version:**
```sql
SELECT
    product_id,
    status,
    COUNT(*)    AS order_count,
    SUM(amount) AS total_amount
FROM orders
WHERE order_date >= '2025-02-01'
  AND order_date <  '2025-03-01'
GROUP BY product_id, status
ORDER BY product_id ASC, status ASC NULLS LAST;
```
- **Why it is better:** Using `< '2025-03-01'` (instead of `<= '2025-02-28'`) automatically handles leap years (Feb 29) and works even if `order_date` is later upgraded to a `TIMESTAMP`. Also notice `(20, NULL)` appears cleanly at the bottom of `product_id = 20` thanks to `NULLS LAST`!

#### Q6 (Medium–Hard — Cumulative Topics 1–4) — Multi-Product Loyal Customers (`COUNT(DISTINCT)` + `HAVING`)
- **Problem:** Among `'COMPLETED'` orders, find `customer_id`s who purchased at least `2` distinct `product_id`s, returning `customer_id`, `distinct_products`, and `total_spent`, sorted by `total_spent DESC`.
- **My Query (corrected `product_id` spelling):**
```sql
SELECT
     customer_id,
     COUNT(DISTINCT product_id) AS distinct_products,
     SUM(amount) AS total_spent
FROM orders
WHERE status = 'COMPLETED'
GROUP BY customer_id
HAVING COUNT(DISTINCT product_id) >= 2
ORDER BY total_spent DESC;
```
- **Cleaner / Optimized Version:**
```sql
SELECT
    customer_id,
    COUNT(DISTINCT product_id) AS distinct_products,
    SUM(amount)                AS total_spent
FROM orders
WHERE status = 'COMPLETED'
GROUP BY customer_id
HAVING COUNT(DISTINCT product_id) >= 2
ORDER BY total_spent DESC, customer_id ASC;
```
- **Why it is better:** Adds `customer_id ASC` as a deterministic tie-breaker if two customers ever tie on `total_spent`. Repeating `COUNT(DISTINCT product_id)` inside `HAVING` (instead of the `distinct_products` alias) works in 100% of SQL warehouses including PostgreSQL and Snowflake.

#### Q7 (Hard — Cumulative Topics 1–4) — High-Demand Non-Cancelled Products (`NULL` Trap + Multi-`HAVING`)
- **Problem:** Among non-cancelled orders (keeping `NULL` status rows), group by `product_id`, keeping products with `COUNT(*) >= 2` AND `AVG(amount) >= 100.00`, sorted by `avg_amount DESC`.
- **My Query:**
```sql
SELECT
     product_id,
     COUNT(*) As order_count,
     AVG(amount) AS avg_amount
FROM orders
WHERE status <> 'CANCELLED' OR status IS NULL
GROUP BY product_id
HAVING COUNT(*) >= 2 AND  AVG(amount) >= 100
ORDER BY avg_amount DESC;
```
- **Cleaner / Optimized Version:**
```sql
SELECT
    product_id,
    COUNT(*)    AS order_count,
    AVG(amount) AS avg_amount
FROM orders
WHERE (status <> 'CANCELLED' OR status IS NULL)
GROUP BY product_id
HAVING COUNT(*) >= 2
   AND AVG(amount) >= 100.00
ORDER BY avg_amount DESC, product_id ASC;
```
- **Why it is better:** Wraps `(status <> 'CANCELLED' OR status IS NULL)` in parentheses for safety, formats `AS` and `AND` cleanly, and adds `product_id ASC` as a deterministic tie-breaker. Notice how excluding `status IS NULL` would have dropped row `1008` (`$45.00`), falsely raising product `20`'s average from `$90.00` to `$112.50`!

#### Q8 (Hard — Cumulative Topics 1–4) — Clean Telemetry Engagement Rollup
- **Problem:** From `raw_events` in `[2025-02-20 09:00:00, 2025-02-20 12:00:00)`, drop rows with leading/trailing spaces in `event_type`, group by `customer_id`, keep customers with `>= 2` clean events, and return `customer_id`, `clean_events`, `distinct_sources`, `last_event_ts` sorted by `clean_events DESC, customer_id ASC`.
- **My Query & Optimal Version:**
```sql
SELECT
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
ORDER BY clean_events DESC, customer_id ASC;
```
- **DE Best-Practice Note:** Filtering dirty whitespace rows in `WHERE` *before* `GROUP BY` prevents customer `2` (`502`, `502`, `503`) from falsely passing `HAVING COUNT(*) >= 2`. *(Later in Topic 6, `WHERE event_type = TRIM(event_type)` expresses this check even more concisely.)*

---

## Topic 5: Conditional Logic, NULL Defaults & Type Casting (`CASE WHEN`, `COALESCE`, `NULLIF`, `CAST`)

> **1-Page A4 Cheat Sheet:** [Topic 5 Cheat Sheet](./public/cheatsheets/topic-05-conditional-null-casting.html) · [Live Studio Page](https://rajahari1998.github.io/sql-data-engineering-prep/?topic=5)

### Subtopics
- **5.1** `CASE WHEN ... THEN ... ELSE ... END` (Bucketing, multi-branch logic, `NULL` traps inside `CASE`)
- **5.2** Conditional Aggregation & SQL Pivoting (`SUM(CASE WHEN ... THEN 1 ELSE 0 END)`, row-to-column metrics)
- **5.3** `NULL`-Safe Helpers (`COALESCE()` defaults, `NULLIF()` divide-by-zero protection)
- **5.4** Type Casting (`CAST(x AS type)`, `::` shorthand, dirty-data casting awareness)

### Step 1: Overview
- **(a) What is this topic?**  
  These are SQL's **row-level transformation and safety expressions**: **`CASE WHEN`** acts like `if / elif / else` inside a query to classify or pivot data, **`COALESCE`** swaps `NULL`s for clean default values, **`NULLIF`** prevents division-by-zero crashes, and **`CAST`** converts values from one data type to another (e.g., text `'2025-02-01'` to `DATE`).
- **(b) What is its purpose?**  
  Raw source systems rarely match clean reporting categories: statuses arrive as `NULL`, string numbers arrive as `VARCHAR`, denominators can be `0`, and stakeholders often want side-by-side columns like `completed_revenue` vs `cancelled_revenue` in a single table scan.
- **(c) How Data Engineers use it daily:**  
  - Writing Bronze → Silver cleaning transformations (`CAST(raw_amount AS DECIMAL(10,2))`, `COALESCE(city, 'Unknown')`, `NULLIF(clicks, 0)`).  
  - Building **conditional KPI tables** in Gold (`SUM(CASE WHEN status = 'COMPLETED' THEN amount ELSE 0 END)`) — saving multiple scans/joins!  
  - Maps directly to **PySpark** `when(...).otherwise(...)`, `coalesce(...)`, and `.cast(...)` in Databricks!

### Step 2: Syntax & 2 Practical DE Examples

#### Core Syntax (`CASE WHEN`, `COALESCE`, `NULLIF`, `CAST`)
```sql
SELECT
    -- 1. Conditional Classification
    CASE
        WHEN condition_1 THEN 'Label A'
        WHEN condition_2 THEN 'Label B'
        ELSE 'Other'                    -- Omitting ELSE returns NULL!
    END AS bucket_label,

    -- 2. Conditional Aggregation (SQL Pivoting)
    SUM(CASE WHEN status = 'COMPLETED' THEN amount ELSE 0 END) AS completed_rev,
    COUNT(CASE WHEN status IS NULL THEN 1 END)                 AS null_status_rows,

    -- 3. NULL Defaults & Divide-by-Zero Guard
    COALESCE(nullable_col, 'Unknown')                          AS clean_col,
    numerator / NULLIF(denominator, 0)                         AS safe_ratio,

    -- 4. Type Casting
    CAST(int_col AS DECIMAL(10, 2))                            AS decimal_val
FROM table_name;
```
> **Key Rules:**
> - **Short-Circuit Order in `CASE`:** SQL stops at the **first** `WHEN` that evaluates to `TRUE` — always put stricter conditions first!
> - **Omitted `ELSE` Returns `NULL`:** Useful inside `COUNT(CASE WHEN ... THEN 1 END)` (since `COUNT` skips `NULL`s!), whereas inside `SUM(...)` you should usually write `ELSE 0` so an empty group returns `0` instead of `NULL`.
> - **`COALESCE(a, b, c)`:** Returns the first non-`NULL` argument from left to right.
> - **`NULLIF(a, b)`:** Returns `NULL` if `a = b`, otherwise `a` — so `x / NULLIF(y, 0)` safely evaluates to `NULL` instead of crashing the pipeline on division by zero!
> - **`CAST(x AS type)`:** Converts values cleanly (`CAST(1 AS REAL)` or `1.0 * x` avoids integer-division truncation like `1 / 2 = 0`).

#### Example 1 — Clean Customer Dimension Buckets (`customers`)
```sql
SELECT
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
ORDER BY customer_id ASC;
```
*DE Purpose:* Replaces `NULL` cities (`Liam Carter` → `'Unknown'`), maps plan tiers into clean reporting segments, and demonstrates explicit type casting.

#### Example 2 — Single-Pass Pivoted Revenue & Completion Rate (`orders`)
```sql
SELECT
    customer_id,
    SUM(CASE WHEN status = 'COMPLETED' THEN amount ELSE 0 END)                  AS completed_revenue,
    SUM(CASE WHEN status <> 'COMPLETED' OR status IS NULL THEN 1 ELSE 0 END)    AS non_completed_orders,
    100.0 * SUM(CASE WHEN status = 'COMPLETED' THEN 1 ELSE 0 END)
        / NULLIF(COUNT(*), 0)                                                   AS completion_pct
FROM orders
GROUP BY customer_id
ORDER BY completed_revenue DESC, customer_id ASC;
```
*DE Purpose:* Computes completed revenue, unresolved order counts (including `NULL` status), and safe percentage conversion in **one table scan** using `SUM(CASE WHEN ...)`, `100.0 *` float promotion, and `NULLIF(COUNT(*), 0)`.

#### Deep-Dive Note: Topic 5 `NULL` Handling (`COALESCE`, `NULLIF`, `CASE` Traps)
- **`COALESCE(val, fallback)`:** Replaces `NULL` with a clean default (`COALESCE(status, 'UNCONFIRMED')`). Both arguments must share compatible data types (`COALESCE(amount, 0)` works; `COALESCE(amount, 'N/A')` fails in Postgres/Spark without `CAST`).
- **`NULLIF(a, b)`:** Returns `NULL` when `a = b`, preventing divide-by-zero crashes (`amount / NULLIF(quantity, 0)`).
- **`CASE` `NULL` Trap:** Never write `CASE status WHEN NULL THEN ...` (it silently tests `status = NULL`, which is always `UNKNOWN`!). Always write `CASE WHEN status IS NULL THEN ...`.

### Step 3: Practice Problems & Solutions

#### Q1 (Beginner — Pure Topic 5) — Order Size Bucketing (`CASE WHEN`)
- **Problem:** Tag each order in `orders` as `'Large'` (`>= 200`), `'Medium'` (`100` to `< 200`), or `'Small'` (`< 100`), sorted by `order_id ASC`.
- **My Query:**
```sql
SELECT
     order_id,
     amount,
     CASE
          WHEN amount >= 200 THEN 'Large'
          WHEN amount >= 100 AND amount < 200 THEN 'Medium'
          WHEN amount < 100 THEN 'Small'
     END AS order_size
FROM orders
ORDER BY order_id ASC;
```
- **Cleaner / Optimized Version:**
```sql
SELECT
    order_id,
    amount,
    CASE
        WHEN amount >= 200.00 THEN 'Large'
        WHEN amount >= 100.00 THEN 'Medium'
        ELSE 'Small'
    END AS order_size
FROM orders
ORDER BY order_id ASC;
```
- **Why it is better:** Uses `CASE`'s top-down short-circuiting so `WHEN amount >= 100.00` doesn't need to repeat `AND amount < 200`, and replaces the last `WHEN` with `ELSE 'Small'` so nothing accidentally falls out as `NULL`.

#### Q2 (Beginner — Pure Topic 5) — Standardize Statuses (`COALESCE` + `CASE`)
- **Problem:** Return `order_id`, `clean_status` (`NULL` → `'UNCONFIRMED'`), and `is_finalized` (`'Yes'` for `'COMPLETED'`/`'CANCELLED'`, `'No'` otherwise including `NULL`), sorted by `order_id ASC`.
- **My Query:**
```sql
SELECT
     order_id,
     COALESCE(status, 'UNCONFIRMED') AS clean_status,
     CASE
          WHEN (status = 'COMPLETED' OR status = 'CANCELLED') THEN 'Yes'
          ELSE 'No'
     END AS is_finalized
FROM orders
ORDER BY order_id ASC;
```
- **Cleaner / Optimized Version:**
```sql
SELECT
    order_id,
    COALESCE(status, 'UNCONFIRMED') AS clean_status,
    CASE
        WHEN status IN ('COMPLETED', 'CANCELLED') THEN 'Yes'
        ELSE 'No'
    END AS is_finalized
FROM orders
ORDER BY order_id ASC;
```
- **Why it is better:** `IN ('COMPLETED', 'CANCELLED')` is shorter and easier to extend than repeating `status = ... OR status = ...`. Notice that for `1008` (`NULL`), `NULL IN (...)` evaluates to `UNKNOWN`, so `ELSE 'No'` handles `NULL` safely!

#### Q3 (Beginner–Medium — Cumulative Topics 1–5) — Conditional Pivot of Order Counts
- **Problem:** Pivot `orders` by `customer_id` into `completed_orders`, `cancelled_orders`, and `other_orders` (including `PENDING` and `NULL`), sorted by `customer_id ASC`.
- **My Query (removed stray `)` after `IS NULL`):**
```sql
SELECT
     customer_id,
     SUM(CASE WHEN status = 'COMPLETED' THEN 1 ELSE 0 END) AS completed_orders,
     SUM(CASE WHEN status = 'CANCELLED' THEN 1 ELSE 0 END) AS cancelled_orders,
     SUM(CASE WHEN status NOT IN ('COMPLETED', 'CANCELLED') OR status IS NULL THEN 1 ELSE 0 END) AS other_orders
FROM orders
GROUP BY customer_id
ORDER BY customer_id ASC;
```
- **Cleaner / Optimized Version:**
```sql
SELECT
    customer_id,
    SUM(CASE WHEN status = 'COMPLETED' THEN 1 ELSE 0 END)                  AS completed_orders,
    SUM(CASE WHEN status = 'CANCELLED' THEN 1 ELSE 0 END)                  AS cancelled_orders,
    SUM(CASE WHEN status IN ('COMPLETED', 'CANCELLED') THEN 0 ELSE 1 END)  AS other_orders
FROM orders
GROUP BY customer_id
ORDER BY customer_id ASC;
```
- **Why it is better:** Inverting `other_orders` to `WHEN status IN ('COMPLETED', 'CANCELLED') THEN 0 ELSE 1` handles `'PENDING'` **and** `NULL` in one compact condition without needing `OR status IS NULL`! Also remembers the golden rule: `SUM(CASE ... ELSE 0)` beats `COUNT(CASE ... ELSE 0)` because `COUNT` counts `0` as non-null.

#### Q4 (Medium — Cumulative Topics 1–5) — Web vs Non-Web Channel Events (DataLemur Viewership Pattern)
- **Problem:** Single-row summary of clean `raw_events` (excluding leading/trailing spaces in `event_type`) comparing `web_events` vs `non_web_events` (`mobile`/`api`).
- **My Query (corrected `source_system` spelling):**
```sql
SELECT
     SUM(CASE WHEN source_system = 'web' THEN 1 ELSE 0 END) AS web_events,
     SUM(CASE WHEN source_system <> 'web' THEN 1 ELSE 0 END) AS non_web_events
FROM raw_events
WHERE event_type NOT LIKE '% '
  AND event_type NOT LIKE ' %';
```
- **Cleaner / Optimized Version:**
```sql
SELECT
    SUM(CASE WHEN source_system = 'web' THEN 1 ELSE 0 END)             AS web_events,
    SUM(CASE WHEN source_system IN ('mobile', 'api') THEN 1 ELSE 0 END) AS non_web_events
FROM raw_events
WHERE event_type NOT LIKE ' %'
  AND event_type NOT LIKE '% ';
```
- **Why it is better:** Using `IN ('mobile', 'api')` explicitly targets the intended non-web channels (safer if `NULL` or unknown systems appear later), and notice how omitting `GROUP BY` collapses the whole table into 1 clean summary row!

#### Q5 (Medium — Cumulative Topics 1–5) — Product Completion Rate % (`NULLIF` + Float Division)
- **Problem:** For each `product_id` in `orders`, return `total_orders`, `completed_orders`, and `completion_rate_pct` (`0.0`–`100.0`) protected against integer truncation and divide-by-zero, sorted by `completion_rate_pct DESC, product_id ASC`.
- **My Query:**
```sql
SELECT
     product_id,
     COUNT(*) AS total_orders,
     SUM(CASE WHEN status = 'COMPLETED' THEN 1 ELSE 0 END) AS completed_orders,
     (100.0 * SUM(CASE WHEN status = 'COMPLETED' THEN 1 ELSE 0 END)) / NULLIF(COUNT(*), 0) AS completion_rate_pct 
FROM orders
GROUP BY product_id
ORDER BY completion_rate_pct DESC, product_id ASC;
```
- **Cleaner / Optimized Version:**
```sql
SELECT
    product_id,
    COUNT(*)                                               AS total_orders,
    SUM(CASE WHEN status = 'COMPLETED' THEN 1 ELSE 0 END)  AS completed_orders,
    100.0 * SUM(CASE WHEN status = 'COMPLETED' THEN 1 ELSE 0 END)
        / NULLIF(COUNT(*), 0)                              AS completion_rate_pct
FROM orders
GROUP BY product_id
ORDER BY completion_rate_pct DESC, product_id ASC;
```
- **Key Lessons Logged:** (1) Never reuse a `SELECT` alias inside the same `SELECT` list; (2) `NULLIF(denom, 0)` turns `0` into `NULL` to prevent crashes; (3) `100.0 *` prevents `integer / integer = 0` truncation. *(In Topic 11 CTEs, we'll learn how to avoid repeating the `SUM(CASE ...)` expression!)*

#### Q6 (Medium–Hard — Cumulative Topics 1–5) — Grouping by a `CASE` Bucket Expression
- **Problem:** Bucket `'COMPLETED'` orders into `'High (>=200)'` vs `'Standard (<200)'`, returning `price_tier`, `order_count`, and `total_revenue`, sorted by `total_revenue DESC`.
- **My Query:**
```sql
SELECT
     CASE
          WHEN amount >= 200.00 THEN 'High (>=200)'
          WHEN amount < 200.00 THEN 'Standard (<200)'
     END AS price_tier,
     COUNT(*) AS order_count,
     SUM(amount) AS total_revenue
FROM orders
WHERE status = 'COMPLETED'
GROUP BY 
     CASE
          WHEN amount >= 200.00 THEN 'High (>=200)'
          WHEN amount < 200.00 THEN 'Standard (<200)'
     END
ORDER BY total_revenue DESC;
```
- **Cleaner / Optimized Version:**
```sql
SELECT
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
ORDER BY total_revenue DESC;
```
- **Why it is better:** Using `ELSE 'Standard (<200)'` relies cleanly on `CASE`'s top-down evaluation instead of repeating `amount < 200.00`. Repeating the `CASE ... END` inside `GROUP BY` ensures compatibility with PostgreSQL and Snowflake (until we simplify with CTEs in Topic 11).

#### Q7 (Hard — Cumulative Topics 1–5) — Recognized vs At-Risk Revenue (`HAVING` + `NULL` Trap)
- **Problem:** Group `orders` by `customer_id`, compute `recognized_revenue`, `at_risk_revenue` (non-completed including `NULL`), and `non_completed_count`, keeping customers with `recognized_revenue > 330.00` OR `at_risk_revenue > 150.00`.
- **My Query:**
```sql
SELECT
     customer_id,
     SUM(CASE WHEN status = 'COMPLETED' THEN amount ELSE 0 END) AS recognized_revenue,
     SUM(CASE WHEN status <> 'COMPLETED' OR status IS NULL THEN amount ELSE 0 END) AS at_risk_revenue,     
     SUM(CASE WHEN status = 'COMPLETED' THEN 0 ELSE 1 END) AS non_completed_count
FROM orders
GROUP BY customer_id
HAVING 
     SUM(CASE WHEN status = 'COMPLETED' THEN amount ELSE 0 END) > 330.00 
     OR SUM(CASE WHEN status <> 'COMPLETED' OR status IS NULL THEN amount ELSE 0 END) > 150.00
ORDER BY recognized_revenue DESC, customer_id ASC;
```
- **Cleaner / Optimized Version:**
```sql
SELECT
    customer_id,
    SUM(CASE WHEN status = 'COMPLETED' THEN amount ELSE 0 END) AS recognized_revenue,
    SUM(CASE WHEN status = 'COMPLETED' THEN 0 ELSE amount END) AS at_risk_revenue,
    SUM(CASE WHEN status = 'COMPLETED' THEN 0 ELSE 1 END)      AS non_completed_count
FROM orders
GROUP BY customer_id
HAVING SUM(CASE WHEN status = 'COMPLETED' THEN amount ELSE 0 END) > 330.00
    OR SUM(CASE WHEN status = 'COMPLETED' THEN 0 ELSE amount END) > 150.00
ORDER BY recognized_revenue DESC, customer_id ASC;
```
- **Why it is better:** Using `WHEN status = 'COMPLETED' THEN 0 ELSE amount END` (or `COALESCE(status, 'UNCONFIRMED') <> 'COMPLETED'`) keeps `at_risk_revenue` and `non_completed_count` consistent and eliminates `NULL` omission bugs in both `SELECT` and `HAVING`.

#### Q8 (Hard — Cumulative Topics 1–5) — Silver Audit Summary (`CASE` Priority + `GROUP BY`)
- **Problem:** Classify all `orders` rows by priority (`Missing Status` → `High-Value Cancelled` → `Early Bulk Order` → `Clean`), returning `audit_status`, `row_count`, and `total_amount`, sorted by `row_count DESC, audit_status ASC`.
- **My Query & Optimal Version:**
```sql
SELECT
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
ORDER BY row_count DESC, audit_status ASC;
```
- **DE Best-Practice Note:** Putting `WHEN status IS NULL` first guarantees missing statuses are tagged cleanly before any string/date checks, and repeating the `CASE ... END` inside `GROUP BY` ensures portability across PostgreSQL, Snowflake, and SQLite (until CTEs simplify it in Topic 11).

---

## Topic 6: String & Numeric Functions

> **1-Page A4 Cheat Sheet:** [Topic 6 Cheat Sheet](./public/cheatsheets/topic-06-string-numeric-functions.html) · [Live Studio Page](https://rajahari1998.github.io/sql-data-engineering-prep/?topic=6)

### Subtopics
- **6.1** String Cleaning (`TRIM`/`LTRIM`/`RTRIM`, `LOWER`/`UPPER`, `LENGTH`, `SUBSTRING`/`SUBSTR`, `REPLACE`, `CONCAT`/`||`, `SPLIT_PART`)
- **6.2** Numeric Functions (`ROUND`, `CEIL`/`FLOOR`, `ABS`, `MOD`, and integer-division traps)

### Step 1: Overview
- **(a) What is this topic?**  
  SQL **String & Numeric Functions** clean, standardize, and reshape text and numerical values row-by-row inside queries — stripping stray spaces (`TRIM`), normalizing capitalization (`LOWER`/`UPPER`), extracting substrings or email domains (`SUBSTRING`, `SPLIT_PART`), and rounding or adjusting metrics (`ROUND`, `CEIL`, `FLOOR`, `ABS`).
- **(b) What is its purpose?**  
  Real-world raw data arrives messy: clickstream events come in with extra spaces and mixed casing (`' page_view '` vs `'CHECKOUT'`), emails need domain extraction, and KPI percentages like `33.333333` need clean rounding (`ROUND(..., 2)`) before dashboards or downstream joins ever touch them.
- **(c) How Data Engineers use it daily:**  
  - **Bronze → Silver Standardization:** Cleaning dirty strings (`LOWER(TRIM(event_type))`) so `GROUP BY` and `JOIN`s don't treat `'login'` and `' LOGIN '` as two separate values!  
  - **Financial & Telemetry Math:** Rounding percentages/revenue (`ROUND`), computing modulo buckets (`MOD`), and extracting IDs or domains from URLs/emails.  
  - **PySpark & Databricks Mapping:** Maps directly to `pyspark.sql.functions` (`trim`, `lower`, `upper`, `substring`, `split`, `round`, `ceil`, `floor`, `abs`)!

### Step 2: Syntax & 2 Practical DE Examples

#### Core Syntax (`TRIM`, `LOWER`/`UPPER`, `LENGTH`, `SUBSTR`/`SUBSTRING`, `REPLACE`, `CONCAT`/`||`, `ROUND`, `ABS`, `MOD`)
```sql
SELECT
    -- 1. String Cleaning & Parsing
    LOWER(TRIM(dirty_text))                AS clean_text,
    UPPER(col)                             AS upper_text,
    LENGTH(col)                            AS char_len,
    SUBSTR(col, 1, 4)                      AS first_4_chars,       -- 1-based index!
    REPLACE(col, '_', ' ')                 AS spaced_text,
    first_name || ' (' || tier || ')'      AS label,               -- CONCAT(a, b) in MySQL/Postgres/Spark
    SPLIT_PART(email, '@', 2)              AS domain_pg_spark,     -- Postgres/Snowflake/Spark; SQLite: SUBSTR(email, INSTR(email, '@') + 1)

    -- 2. Numeric Functions
    ROUND(100.0 * num / NULLIF(den, 0), 2) AS rounded_pct,
    CEIL(4.2), FLOOR(4.8), ABS(-15),
    MOD(id, 2)                             AS is_odd_pg_mysql      -- id % 2 in SQLite/Postgres
FROM table_name;
```
> **Key Rules:**
> - **1-Based Indexing in SQL:** Unlike Python (`0`-based), SQL `SUBSTR(str, start, length)` / `SUBSTRING(...)` starts counting characters at **`1`**!
> - **`NULL` Propagation:** Almost every string/numeric function returns **`NULL`** if its input is `NULL` (`LOWER(NULL)` → `NULL`; `city || ' India'` → `NULL` when `city` is `NULL`!). Wrap nullable strings with `COALESCE(city, 'Unknown')` before concatenating!
> - **`ROUND` & Integer Division:** Always multiply by `100.0` or `CAST` to `DECIMAL`/`REAL` *inside* `ROUND(...)` — `ROUND(1 / 3, 2)` evaluates `1 / 3 = 0` first and returns `0`!

#### Example 1 — Bronze → Silver Event Standardization (`raw_events`)
```sql
SELECT
    LOWER(TRIM(event_type))  AS clean_event_type,
    COUNT(*)                 AS raw_rows,
    COUNT(DISTINCT event_id) AS unique_events
FROM raw_events
GROUP BY LOWER(TRIM(event_type))
ORDER BY raw_rows DESC, clean_event_type ASC;
```
*DE Purpose:* Strips leading/trailing whitespace (`' page_view '` → `'page_view'`) and normalizes casing (`'CHECKOUT'` → `'checkout'`) before grouping so downstream metrics don't fragment across dirty string variants.

#### Example 2 — Rounded Product Average & Completion Rate (`orders`)
```sql
SELECT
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
ORDER BY completion_rate_pct DESC, product_id ASC;
```
*DE Purpose:* Formats noisy floating-point averages (`33.3333...` → `33.3`) and order values cleanly to 1 or 2 decimal places for Gold reporting tables.

### Step 3: Practice Problems & Solutions

#### Q1 (Beginner — Pure Topic 6) — Clean Event Type Formatting (`TRIM` + `LOWER` + `LENGTH`)
- **Problem:** Return `event_id`, `clean_event_type` (trimmed & lowercased), and `char_length` (trimmed length) for all rows in `raw_events`, sorted by `event_id ASC`.
- **My Query:**
```sql
SELECT
     event_id,
     LOWER(TRIM(event_type)) AS clean_event_type,
     Length(TRIM(event_type)) AS char_length 
FROM raw_events
ORDER BY event_id ASC;
```
- **Cleaner / Optimized Version:**
```sql
SELECT
    event_id,
    LOWER(TRIM(event_type))  AS clean_event_type,
    LENGTH(TRIM(event_type)) AS char_length
FROM raw_events
ORDER BY event_id ASC;
```
- **Why it is better:** Uppercases `LENGTH` consistently. Calling `LENGTH(TRIM(event_type))` (without redundant `LOWER` inside `LENGTH`) saves an extra string transform per row while correctly stripping stray spaces before counting (`' page_view '` → `9`).

#### Q2 (Beginner — Pure Topic 6) — Customer Display Labels (`UPPER` + `||` + `COALESCE`)
- **Problem:** Format `customer_label` as `<UPPERCASE FULL NAME> (<city>)` with `'Unknown'` for `NULL` cities, sorted by `customer_id ASC`.
- **My Query & Optimal Version:**
```sql
SELECT
    customer_id,
    UPPER(full_name) || ' (' || COALESCE(city, 'Unknown') || ')' AS customer_label
FROM customers
ORDER BY customer_id ASC;
```
- **DE Portability Note:** `||` propagates `NULL` (`'A' || NULL = NULL`), whereas `CONCAT('A', NULL)` turns `NULL` into `''` in Postgres/MySQL/Spark — either way, `COALESCE(city, 'Unknown')` guarantees `'LIAM CARTER (Unknown)'` everywhere!

#### Q3 (Beginner–Medium — Cumulative Topics 1–6) — Active Category Pricing & Spread (`ROUND`)
- **Problem:** Among active products (`is_active = TRUE`), group by `category` returning `active_products`, `avg_price` (2 decimals), and `price_spread` (`MAX - MIN` rounded to 2 decimals), sorted by `avg_price DESC, category ASC`.
- **My Query:**
```sql
SELECT
     category,
     COUNT(*) AS active_products,
     ROUND(AVG(unit_price),2) AS avg_price,
     ROUND((MAX(unit_price) - MIN(unit_price)), 2) AS price_spread
FROM products
WHERE is_active = TRUE
GROUP BY category
ORDER BY avg_price DESC, category ASC;
```
- **Cleaner / Optimized Version:**
```sql
SELECT
    category,
    COUNT(*)                                     AS active_products,
    ROUND(AVG(unit_price), 2)                    AS avg_price,
    ROUND(MAX(unit_price) - MIN(unit_price), 2)  AS price_spread
FROM products
WHERE is_active = TRUE
GROUP BY category
ORDER BY avg_price DESC, category ASC;
```
- **Why it is better:** Removes extra inner parentheses inside `ROUND(...)` and reminds why `WHERE is_active = TRUE` must run *before* grouping (because `COUNT(is_active)` counts `FALSE` / `0` as non-null!).

#### Q4 (Medium — Cumulative Topics 1–6) — Email Parsing (`SPLIT_PART` / `SUBSTR + INSTR`)
- **Problem:** For `'Pro'` and `'Enterprise'` customers, extract `username` (before `@`) and `email_domain` (after `@`), sorted by `customer_id ASC`.
- **My Query (PostgreSQL / Snowflake / Databricks `SPLIT_PART`):**
```sql
SELECT
     customer_id,
     full_name,
     SPLIT_PART(email,'@',1) AS username,
     SPLIT_PART(email,'@',2) AS email_domain
FROM customers
WHERE tier IN ('Pro', 'Enterprise')
ORDER BY customer_id ASC;
```
- **SQLite / Universal `SUBSTR + INSTR` Version:**
```sql
SELECT
    customer_id,
    full_name,
    SUBSTR(email, 1, INSTR(email, '@') - 1) AS username,
    SUBSTR(email, INSTR(email, '@') + 1)    AS email_domain
FROM customers
WHERE tier IN ('Pro', 'Enterprise')
ORDER BY customer_id ASC;
```
- **DE Portability Note:** `SPLIT_PART` is the cleanest choice in PostgreSQL, Snowflake, Redshift, and Databricks (`split_part`). Knowing `SUBSTR` + `INSTR` (`CHARINDEX` in SQL Server) ensures you can parse strings on engines without `SPLIT_PART`!
  - *Visual Box Breakdown (`'aarav@cloudco.io'`):* SQL counts boxes 1-based (`a=1..v=5, @=6, c=7...`). `INSTR(email, '@')` returns `6`. So `SUBSTR(email, 1, 6 - 1)` cuts 5 chars from box 1 (`'aarav'`), and `SUBSTR(email, 6 + 1)` cuts from box 7 to the end (`'cloudco.io'`). If `'@'` is missing, `INSTR` returns `0` (guard with `WHERE email LIKE '%@%'` or `CASE WHEN INSTR(email, '@') > 0 ...`).

#### Q5 (Medium — Cumulative Topics 1–6) — URL Slugs & SKU Codes (`REPLACE` + `SUBSTR` + `||`)
- **Problem:** For active products, return `product_id`, `product_slug` (lowercased with spaces replaced by `'-'`), and `sku_code` (first 3 uppercase letters of `category` + `'-'` + `product_id`), sorted by `product_id ASC`.
- **My Query (corrected `category` spelling):**
```sql
SELECT
     product_id,
     REPLACE(LOWER(product_name), ' ', '-') AS product_slug,
     SUBSTR(UPPER(category), 1, 3) || '-' || product_id AS sku_code
FROM products
WHERE is_active = TRUE
ORDER BY product_id ASC;
```
- **Cleaner / Cross-Warehouse Version:**
```sql
SELECT
    product_id,
    REPLACE(LOWER(product_name), ' ', '-')                       AS product_slug,
    UPPER(SUBSTR(category, 1, 3)) || '-' || CAST(product_id AS TEXT) AS sku_code
FROM products
WHERE is_active = TRUE
ORDER BY product_id ASC;
```
- **Why it is better:** In strict PostgreSQL, `text || integer` throws a type error unless you explicitly `CAST(product_id AS VARCHAR)` / `TEXT` (or use `CONCAT(..., '-', product_id)`). Also slicing `SUBSTR(category, 1, 3)` before `UPPER` only uppercases 3 characters instead of the whole string!

#### Q6 (Medium–Hard — Cumulative Topics 1–6) — Bronze Whitespace Quality Scorecard (`TRIM` + `ROUND`)
- **Problem:** Group `raw_events` by `source_system` without `WHERE`, computing `total_rows`, `dirty_whitespace_rows` (`event_type <> TRIM(event_type)`), and `clean_pct` rounded to `1` decimal place, sorted by `clean_pct ASC, source_system ASC`.
- **My Query (added missing newline before `FROM`):**
```sql
SELECT
     source_system,
     COUNT(*) AS total_rows,
     SUM(CASE WHEN event_type <> TRIM(event_type) THEN 1 ELSE 0 END) AS dirty_whitespace_rows,
     ROUND(100.0 * SUM(CASE WHEN event_type = TRIM(event_type) THEN 1 ELSE 0 END) / NULLIF(COUNT(*), 0), 1) AS clean_pct
FROM raw_events
GROUP BY source_system
ORDER BY clean_pct ASC, source_system ASC;
```
- **Cleaner / Optimal Version:**
```sql
SELECT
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
ORDER BY clean_pct ASC, source_system ASC;
```
- **Why it is better:** Formats the nested `ROUND(...)` division across readable lines and uses `SUM(CASE ...)` cleanly with `NULLIF(COUNT(*), 0)` to guard against division by zero.

#### Q7 (Hard — Cumulative Topics 1–6) — Product Benchmark Deviation (`ABS` + `ROUND` + `NULL` Trap)
- **Problem:** Among non-cancelled orders (keeping `NULL` status), group by `product_id`, computing `order_count`, `avg_amount`, and `abs_diff_from_150`, keeping products with `COUNT(*) >= 2` OR `AVG(amount) >= 150.00`, sorted by `abs_diff_from_150 ASC, product_id ASC`.
- **My Query:**
```sql
SELECT
     product_id,
     COUNT(*) AS order_count,
     ROUND(AVG(amount), 2) AS avg_amount,
     ROUND(ABS(AVG(amount) - 150.00),2) AS abs_diff_from_150 
FROM orders
WHERE status IS NULL OR status IN ('COMPLETED', 'PENDING')
GROUP BY product_id
HAVING COUNT(*) >= 2 OR AVG(amount) >= 150.00
ORDER BY abs_diff_from_150  ASC, product_id  ASC;
```
- **Cleaner / Future-Proof Version:**
```sql
SELECT
    product_id,
    COUNT(*)                             AS order_count,
    ROUND(AVG(amount), 2)                AS avg_amount,
    ROUND(ABS(AVG(amount) - 150.00), 2)  AS abs_diff_from_150
FROM orders
WHERE (status <> 'CANCELLED' OR status IS NULL)
GROUP BY product_id
HAVING COUNT(*) >= 2
    OR AVG(amount) >= 150.00
ORDER BY abs_diff_from_150 ASC, product_id ASC;
```
- **Why it is better:** Using `(status <> 'CANCELLED' OR status IS NULL)` instead of `IN ('COMPLETED', 'PENDING')` ensures future statuses like `'SHIPPED'` or `'REFUND_PENDING'` are not silently dropped!

#### Q8 (Hard — Cumulative Topics 1–6) — Modulo Sharding & Revenue Audit (`%` / `MOD` + `ROUND`)
- **Problem:** Bucket `'COMPLETED'` orders into `'Shard-0'` (even `order_id`) vs `'Shard-1'` (odd `order_id`), returning `shard_name`, `order_count`, `total_revenue`, and `avg_order_value` rounded to `2` decimals, sorted by `shard_name ASC`.
- **My Query:**
```sql
SELECT
     CASE WHEN order_id %2  = 0 THEN 'Shard-0' ELSE 'Shard-1' END AS shard_name,
     COUNT(*) AS order_count,
     ROUND(SUM(amount),2) AS total_revenue,
     ROUND(AVG(amount),2) AS avg_order_value 
FROM orders
WHERE status = 'COMPLETED'
GROUP BY CASE WHEN order_id %2  = 0 THEN 'Shard-0' ELSE 'Shard-1' END
ORDER BY shard_name ASC;
```
- **Cleaner / Scalable Version:**
```sql
SELECT
    'Shard-' || CAST(order_id % 2 AS TEXT) AS shard_name,
    COUNT(*)                               AS order_count,
    ROUND(SUM(amount), 2)                  AS total_revenue,
    ROUND(AVG(amount), 2)                  AS avg_order_value
FROM orders
WHERE status = 'COMPLETED'
GROUP BY 'Shard-' || CAST(order_id % 2 AS TEXT)
ORDER BY shard_name ASC;
```
- **Why it is better:** Dynamically builds `'Shard-0'` / `'Shard-1'` from the modulo remainder (`order_id % 2`) so scaling from 2 shards to 100 shards (`% 100`) needs zero extra `WHEN` branches!

---

## Topic 7: Date & Timestamp Functions

> **1-Page A4 Cheat Sheet:** [Topic 7 Cheat Sheet](./public/cheatsheets/topic-07-date-timestamp-functions.html) · [Live Studio Page](https://rajahari1998.github.io/sql-data-engineering-prep/?topic=7)

### Subtopics
- **7.1** Current Dates & Literals (`CURRENT_DATE`, `CURRENT_TIMESTAMP` / `NOW()`, ISO `YYYY-MM-DD`)
- **7.2** Extracting & Truncating (`EXTRACT` / `DATE_PART`, `DATE_TRUNC` / `STRFTIME`)
- **7.3** Date Math & Timezones (`DATE_ADD` / `DATE_SUB`, `DATEDIFF`, UTC storage vs local display, partition pruning trap)

### Step 1: Overview
- **(a) What is this topic?**  
  SQL **Date & Timestamp Functions** inspect, extract, truncate, and calculate differences across calendar dates and timestamps — grabbing parts like year or month (`EXTRACT`), snapping timestamps down to the start of a day or month (`DATE_TRUNC`), and measuring gaps between two dates (`DATEDIFF` / date arithmetic).
- **(b) What is its purpose?**  
  Almost every Data Engineering pipeline is **time-driven**: daily batch partitions, Monthly Recurring Revenue (MRR), cohort signups, order-to-delivery SLAs, and incremental watermarks all depend on grouping or comparing dates accurately without mixing timezones or breaking partition pruning.
- **(c) How Data Engineers use it daily:**  
  - **Time-Bucket Rollups:** Grouping transactions by month or day (`DATE_TRUNC('month', order_date)`) to build Gold time-series tables.  
  - **Incremental Watermarks & Retention:** Computing `"last 7 days"` windows (`CURRENT_DATE - INTERVAL '7 days'`) and days since signup (`DATEDIFF`).  
  - **PySpark & Databricks Mapping:** Maps directly to `pyspark.sql.functions` (`current_date`, `year`, `month`, `date_trunc`, `date_add`, `datediff`, `to_date`, `to_timestamp`)!

### Step 2: Syntax & 2 Practical DE Examples

#### Core Syntax (Warehouse Standard vs SQLite / SQL Sandbox)
```sql
SELECT
    CURRENT_DATE,
    CURRENT_TIMESTAMP,

    -- 1. Truncate to Month Start (Postgres/Snowflake/Spark vs SQLite)
    DATE_TRUNC('month', order_date)                     -- Postgres/Snowflake/Spark
    STRFTIME('%Y-%m-01', order_date)                    -- SQLite

    -- 2. Extract Part (Year / Month / Day / Hour)
    EXTRACT(MONTH FROM order_date)                      -- Postgres/Snowflake; Spark: MONTH(order_date)
    CAST(STRFTIME('%m', order_date) AS INT)             -- SQLite

    -- 3. Add / Subtract Days
    order_date + INTERVAL '7 days'                      -- Postgres; Spark: DATE_ADD(order_date, 7)
    DATE(order_date, '+7 days')                         -- SQLite

    -- 4. Difference in Days
    DATEDIFF('2025-02-28', order_date)                  -- Spark/MySQL; Postgres: ('2025-02-28'::DATE - order_date)
    CAST(JULIANDAY('2025-02-28') - JULIANDAY(order_date) AS INT) -- SQLite
FROM orders;
```
> **Key Rules:**
> - **Partition Pruning Trap (Huge DE Interview Question!):** Never write `WHERE EXTRACT(YEAR FROM order_date) = 2025` or `WHERE STRFTIME('%Y', order_date) = '2025'` on large tables — wrapping a column in a function disables indexes and partition pruning! Always write **`WHERE order_date >= '2025-01-01' AND order_date < '2026-01-01'`**.
> - **Store UTC, Convert Only at Presentation:** Store `TIMESTAMP` columns in UTC across Bronze/Silver/Gold so daylight-saving shifts never create duplicate or missing hours.
> - **`NULL` Propagation:** Any date function on `NULL` returns `NULL`.

#### Example 1 — Monthly Signup Cohort Rollup (`customers`)
```sql
-- SQLite / DE SQL Studio (Postgres/Snowflake/Spark: DATE_TRUNC('month', signup_date))
SELECT
    STRFTIME('%Y-%m-01', signup_date)               AS signup_month,
    COUNT(*)                                        AS new_customers,
    SUM(CASE WHEN tier <> 'Free' THEN 1 ELSE 0 END) AS paid_signups
FROM customers
GROUP BY STRFTIME('%Y-%m-01', signup_date)
ORDER BY signup_month ASC;
```
*DE Purpose:* Truncates individual signup dates (`2025-01-05`, `2025-01-12`) to month buckets (`2025-01-01`, `2025-02-01`) to track monthly customer acquisition and paid conversion.

#### Example 2 — Refund SLA Deadline & Order Age (`orders`)
```sql
-- SQLite / DE SQL Studio (Spark: DATE_ADD(order_date, 7), DATEDIFF('2025-02-28', order_date))
SELECT
    order_id,
    order_date,
    DATE(order_date, '+7 days')                                   AS refund_deadline,
    CAST(JULIANDAY('2025-02-28') - JULIANDAY(order_date) AS INT)  AS days_since_order
FROM orders
WHERE status = 'COMPLETED'
  AND order_date >= '2025-02-01'
  AND order_date <  '2025-03-01'
ORDER BY order_date ASC, order_id ASC;
```
*DE Purpose:* Computes a 7-day post-order SLA deadline and elapsed days while keeping the `WHERE` date filter **SARGable** (unwrapped `order_date`) so warehouse partition pruning stays active.

#### Input → Output Reference Table (Topic 7 Date Functions)
| Function (SQLite / Warehouse) | Sample Input | Exact Output | What It Does |
|---|---|---|---|
| `STRFTIME('%Y-%m-01', dt)` / `DATE_TRUNC('month', dt)` | `'2025-01-20'` | `'2025-01-01'` | Snaps date to the 1st of its month |
| `CAST(STRFTIME('%m', dt) AS INT)` / `EXTRACT(MONTH FROM dt)` | `'2025-02-14'` | `2` | Pulls out the month number (`1`–`12`) |
| `STRFTIME('%H', ts)` / `EXTRACT(HOUR FROM ts)` | `'2025-02-20 09:05:00'` | `'09'` / `9` | Pulls out the hour (`00`–`23`) |
| `DATE(dt, '+7 days')` / `DATE_ADD(dt, 7)` | `'2025-02-01'` | `'2025-02-08'` | Moves calendar date forward 7 days |
| `CAST(JULIANDAY(b) - JULIANDAY(a) AS INT)` / `DATEDIFF(b, a)` | `b='2025-02-28'`, `a='2025-02-01'` | `27` | Counts whole days between two dates |

### Step 3: Practice Problems & Solutions

#### Q1 (Beginner — Pure Topic 7) — Extract Signup Year & Month
- **Problem:** Return `customer_id`, `full_name`, integer `signup_year`, and integer `signup_month` from `customers`, sorted by `customer_id ASC`.
- **Postgres / Snowflake / Standard SQL Version:**
```sql
SELECT
    customer_id,
    full_name,
    EXTRACT(YEAR FROM signup_date)  AS signup_year,
    EXTRACT(MONTH FROM signup_date) AS signup_month
FROM customers
ORDER BY customer_id ASC;
```
- **SQLite / DE SQL Studio Version:**
```sql
SELECT
    customer_id,
    full_name,
    CAST(STRFTIME('%Y', signup_date) AS INT) AS signup_year,
    CAST(STRFTIME('%m', signup_date) AS INT) AS signup_month
FROM customers
ORDER BY customer_id ASC;
```
- **DE Portability Tip:** Never mix dialect functions (`STRFTIME` + `EXTRACT`) in the same query — pick one engine consistently (Spark SQL also supports `YEAR(signup_date)` and `MONTH(signup_date)`). Also remember `DATE_TRUNC('year', dt)` returns a date (`'2025-01-01'`), whereas `EXTRACT(YEAR FROM dt)` returns the integer `2025`!

#### Q2 (Beginner — Pure Topic 7) — 14-Day Trial End & Days Until Audit Cutoff
- **Problem:** Return `customer_id`, `signup_date`, `trial_end_date` (`+14` days), and `days_until_feb28` (whole days to `'2025-02-28'`), sorted by `customer_id ASC`.
- **Spark / Databricks SQL Version:**
```sql
SELECT
    customer_id,
    signup_date,
    DATE_ADD(signup_date, 14)          AS trial_end_date,
    DATEDIFF('2025-02-28', signup_date) AS days_until_feb28
FROM customers
ORDER BY customer_id ASC;
```
- **SQLite / DE SQL Studio Version:**
```sql
SELECT
    customer_id,
    signup_date,
    DATE(signup_date, '+14 days')                                  AS trial_end_date,
    CAST(JULIANDAY('2025-02-28') - JULIANDAY(signup_date) AS INT)  AS days_until_feb28
FROM customers
ORDER BY customer_id ASC;
```
- **DE Note:** Always include the unit (`'+14 days'`) in SQLite `DATE()`, and note argument order in `DATEDIFF`: Spark/MySQL use `DATEDIFF(end_date, start_date)` for positive differences, while SQL Server uses `DATEDIFF(day, start_date, end_date)`!

#### Q3 (Beginner–Medium — Cumulative Topics 1–7) — Hourly Ingestion Traffic Rollup (`DATE_TRUNC` / `STRFTIME`)
- **Problem:** Truncate `event_ts` to the hour, group `raw_events` by `event_hour`, and return `raw_rows` and `unique_events`, sorted by `event_hour ASC`.
- **My Query (Postgres / Snowflake / Spark SQL — uppercased `COUNT`):**
```sql
SELECT
    DATE_TRUNC('hour', event_ts) AS event_hour,
    COUNT(*)                     AS raw_rows,
    COUNT(DISTINCT event_id)     AS unique_events
FROM raw_events
GROUP BY DATE_TRUNC('hour', event_ts)
ORDER BY event_hour ASC;
```
- **SQLite / DE SQL Studio Version:**
```sql
SELECT
    STRFTIME('%Y-%m-%d %H:00:00', event_ts) AS event_hour,
    COUNT(*)                                AS raw_rows,
    COUNT(DISTINCT event_id)                AS unique_events
FROM raw_events
GROUP BY STRFTIME('%Y-%m-%d %H:00:00', event_ts)
ORDER BY event_hour ASC;
```
- **Why it works well:** Truncating `event_ts` down to the hour bucket *before* grouping lets you spot hourly duplicate spikes (`09:00:00` → `4` raw rows vs `3` unique events) in a single scan.

#### Q4 (Medium — Cumulative Topics 1–7) — Weekday vs Weekend Revenue (`DAYOFWEEK` / `%w`)
- **Problem:** Group `'COMPLETED'` orders into `'Weekend'` (Sat/Sun) vs `'Weekday'` (Mon–Fri), returning `day_type`, `order_count`, and `total_revenue`, sorted by `total_revenue DESC`.
- **My Query (Spark / Databricks SQL — standardized `AS`):**
```sql
SELECT
    CASE WHEN DAYOFWEEK(order_date) IN (1, 7) THEN 'Weekend' ELSE 'Weekday' END AS day_type,
    COUNT(*)              AS order_count,
    ROUND(SUM(amount), 2) AS total_revenue
FROM orders
WHERE status = 'COMPLETED'
GROUP BY CASE WHEN DAYOFWEEK(order_date) IN (1, 7) THEN 'Weekend' ELSE 'Weekday' END
ORDER BY total_revenue DESC;
```
- **SQLite / DE SQL Studio Version:**
```sql
SELECT
    CASE WHEN STRFTIME('%w', order_date) IN ('0', '6') THEN 'Weekend' ELSE 'Weekday' END AS day_type,
    COUNT(*)              AS order_count,
    ROUND(SUM(amount), 2) AS total_revenue
FROM orders
WHERE status = 'COMPLETED'
GROUP BY CASE WHEN STRFTIME('%w', order_date) IN ('0', '6') THEN 'Weekend' ELSE 'Weekday' END
ORDER BY total_revenue DESC;
```
- **DE Dialect Alert:** Watch day numbering across engines: Spark/MySQL `DAYOFWEEK` uses `1` = Sun .. `7` = Sat; Postgres `EXTRACT(DOW)` and SQLite `%w` use `0` = Sun .. `6` = Sat!

#### Q5 (Medium — Cumulative Topics 1–7) — SARGable 10-Day Rolling Audit (`DATE_SUB` + `COALESCE` + `NULL` Trap)
- **Problem:** Pull non-cancelled orders (keeping `NULL` status as `'UNCONFIRMED'`) in `[2025-02-11, 2025-02-21)` using a SARGable `order_date` filter, sorted by `order_date DESC, order_id ASC`.
- **My Query (Spark / Databricks SQL — aligned `AND` lines):**
```sql
SELECT
    order_id,
    order_date,
    amount,
    COALESCE(status, 'UNCONFIRMED') AS clean_status
FROM orders
WHERE (status <> 'CANCELLED' OR status IS NULL)
  AND order_date >= DATE_SUB('2025-02-21', 10)
  AND order_date <  '2025-02-21'
ORDER BY order_date DESC, order_id ASC;
```
- **SQLite / DE SQL Studio Version:**
```sql
SELECT
    order_id,
    order_date,
    amount,
    COALESCE(status, 'UNCONFIRMED') AS clean_status
FROM orders
WHERE (status <> 'CANCELLED' OR status IS NULL)
  AND order_date >= DATE('2025-02-21', '-10 days')
  AND order_date <  '2025-02-21'
ORDER BY order_date DESC, order_id ASC;
```
- **Why SARGable filters matter:** Shifting the constant `'2025-02-21'` instead of wrapping `order_date` in `DATEDIFF(...)` keeps `order_date` unwrapped so indexes and warehouse partition pruning work at full speed!

#### Q6 (Medium–Hard — Cumulative Topics 1–7) — Monthly Customer Acquisition & Paid Share %
- **Problem:** Group `customers` by `signup_month`, computing `free_users`, `paid_users` (`'Pro'`/`'Enterprise'`), and `paid_share_pct` rounded to `1` decimal place, sorted by `signup_month ASC`.
- **My Query:**
```sql
SELECT
     STRFTIME('%Y-%m-01', signup_date) AS signup_month,
     SUM(CASE WHEN tier = 'Free' THEN 1 ELSE 0 END) AS free_users,
     SUM(CASE WHEN tier IN ('Pro', 'Enterprise') THEN 1 ELSE 0 END) AS paid_users,
     ROUND(100.0 * SUM(CASE WHEN tier IN ('Pro', 'Enterprise') THEN 1 ELSE 0 END) / NULLIF(COUNT(*), 0), 1) AS paid_share_pct
FROM customers
GROUP BY STRFTIME('%Y-%m-01', signup_date)
ORDER BY signup_month ASC;
```
- **Cleaner / Warehouse Standard (`DATE_TRUNC`):**
```sql
SELECT
    DATE_TRUNC('month', signup_date)                                       AS signup_month,
    SUM(CASE WHEN tier = 'Free' THEN 1 ELSE 0 END)                         AS free_users,
    SUM(CASE WHEN tier IN ('Pro', 'Enterprise') THEN 1 ELSE 0 END)         AS paid_users,
    ROUND(
        100.0 * SUM(CASE WHEN tier IN ('Pro', 'Enterprise') THEN 1 ELSE 0 END)
        / NULLIF(COUNT(*), 0),
        1
    )                                                                      AS paid_share_pct
FROM customers
GROUP BY DATE_TRUNC('month', signup_date)
ORDER BY signup_month ASC;
```
- **Why it works well:** Combines month truncation, conditional pivoting, float promotion (`100.0 *`), `NULLIF` divide-by-zero protection, and `ROUND(..., 1)` cleanly in a single table scan.

#### Q7 (Hard — Cumulative Topics 1–7) — Repeat-Purchase Activity Span (`DATEDIFF` + `HAVING`)
- **Problem:** Across non-cancelled orders (keeping `NULL` status), group by `customer_id` returning `order_count`, `first_order_date`, `last_order_date`, and `active_span_days`, keeping only customers with `active_span_days > 0`.
- **My Query (Spark / Databricks SQL — wrapped `(status <> 'CANCELLED' OR status IS NULL)`):**
```sql
SELECT
    customer_id,
    COUNT(*)                                   AS order_count,
    MIN(order_date)                            AS first_order_date,
    MAX(order_date)                            AS last_order_date,
    DATEDIFF(MAX(order_date), MIN(order_date)) AS active_span_days
FROM orders
WHERE (status <> 'CANCELLED' OR status IS NULL)
GROUP BY customer_id
HAVING DATEDIFF(MAX(order_date), MIN(order_date)) > 0
ORDER BY active_span_days DESC, customer_id ASC;
```
- **SQLite / DE SQL Studio Version:**
```sql
SELECT
    customer_id,
    COUNT(*)                                                               AS order_count,
    MIN(order_date)                                                        AS first_order_date,
    MAX(order_date)                                                        AS last_order_date,
    CAST(JULIANDAY(MAX(order_date)) - JULIANDAY(MIN(order_date)) AS INT)   AS active_span_days
FROM orders
WHERE (status <> 'CANCELLED' OR status IS NULL)
GROUP BY customer_id
HAVING CAST(JULIANDAY(MAX(order_date)) - JULIANDAY(MIN(order_date)) AS INT) > 0
ORDER BY active_span_days DESC, customer_id ASC;
```
- **DE Interview Insight:** `HAVING DATEDIFF(...) > 0` is stricter than `HAVING COUNT(*) > 1` because it also excludes customers who placed two orders on the *same* day (`0`-day span). Notice also how excluding `CANCELLED` in `WHERE` prevented customer `3` (`1004` + `1008`) from showing a false 13-day span!

#### Q8 (Hard — Cumulative Topics 1–7) — Clean Hourly Event & Duplicate Audit
- **Problem:** For `raw_events` in `[2025-02-20 09:00:00, 2025-02-20 12:00:00)`, truncate `event_ts` to hour, standardize `event_type` (`LOWER(TRIM(...))`), and group by `(event_hour, clean_event_type)` computing `raw_rows`, `unique_events`, and `duplicate_rows`, sorted by `duplicate_rows DESC, event_hour ASC, clean_event_type ASC`.
- **My Query (SQLite / DE SQL Studio):**
```sql
SELECT
     STRFTIME('%Y-%m-%d %H:00:00', event_ts) AS event_hour,
     LOWER(TRIM(event_type)) AS clean_event_type,
     COUNT(*) AS raw_rows,
     COUNT(DISTINCT event_id) AS unique_events,
     COUNT(*) - COUNT(DISTINCT event_id) AS duplicate_rows
FROM raw_events
WHERE event_ts >= '2025-02-20 09:00:00'  AND event_ts < '2025-02-20 12:00:00'
GROUP BY STRFTIME('%Y-%m-%d %H:00:00', event_ts), LOWER(TRIM(event_type))
ORDER BY duplicate_rows DESC, event_hour ASC, clean_event_type ASC;
```
- **Warehouse Standard (`DATE_TRUNC` — Postgres / Snowflake / Spark):**
```sql
SELECT
    DATE_TRUNC('hour', event_ts)        AS event_hour,
    LOWER(TRIM(event_type))             AS clean_event_type,
    COUNT(*)                            AS raw_rows,
    COUNT(DISTINCT event_id)            AS unique_events,
    COUNT(*) - COUNT(DISTINCT event_id) AS duplicate_rows
FROM raw_events
WHERE event_ts >= '2025-02-20 09:00:00'
  AND event_ts <  '2025-02-20 12:00:00'
GROUP BY DATE_TRUNC('hour', event_ts), LOWER(TRIM(event_type))
ORDER BY duplicate_rows DESC, event_hour ASC, clean_event_type ASC;
```
- **Why it is optimal:** Keeps `event_ts` unwrapped inside `WHERE` (partition pruning), cleans strings consistently in both `SELECT` and `GROUP BY`, and surfaces duplicate ingestion spikes at the top without a second table scan.









