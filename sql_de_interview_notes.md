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






