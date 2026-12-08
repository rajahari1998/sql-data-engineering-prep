export const ROADMAP_TOPICS = [
  {
    id: 1,
    title: 'RDBMS, Schemas, Data Types & Keys',
    shortTitle: 'RDBMS, Types & Keys',
    status: 'done',
    stepLabel: 'Completed (5/5)',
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
    status: 'in_progress',
    stepLabel: 'Step 1: Intro',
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
    syntaxCards: [],
    examples: [],
    practice: [],
  },
  {
    id: 3,
    title: 'Sorting, Limiting & Unique Values',
    shortTitle: 'ORDER BY, LIMIT, DISTINCT',
    status: 'upcoming',
    stepLabel: 'Upcoming',
    summary: 'Ordering outputs deterministically, slicing rows with LIMIT/OFFSET, and deduplicating outputs.',
    subtopics: [
      '3.1 ORDER BY (ASC/DESC, multi-column, aliases, NULLS FIRST/LAST)',
      '3.2 LIMIT & OFFSET (deterministic pagination)',
      '3.3 DISTINCT (single vs multi-column, NULL behavior)',
    ],
  },
  {
    id: 4,
    title: 'Aggregations & Grouping',
    shortTitle: 'GROUP BY & HAVING',
    status: 'upcoming',
    stepLabel: 'Upcoming',
    summary: 'Summarizing metrics with COUNT, SUM, AVG, MIN, MAX and filtering groups with HAVING.',
    subtopics: [
      '4.1 COUNT(*), COUNT(col), COUNT(DISTINCT), SUM, AVG, MIN, MAX',
      '4.2 GROUP BY (single & multi-column grouping rules)',
      '4.3 HAVING vs WHERE (post-group vs pre-group filtering)',
    ],
  },
  {
    id: 5,
    title: 'Conditional Logic, NULL Defaults & Type Casting',
    shortTitle: 'CASE, COALESCE & CAST',
    status: 'upcoming',
    stepLabel: 'Upcoming',
    summary: 'Bucketing values, pivoting rows to metric columns, safe defaults, and type casting.',
    subtopics: [
      '5.1 CASE WHEN ... THEN ... ELSE ... END',
      '5.2 Conditional Aggregation & SQL Pivoting',
      '5.3 COALESCE() & NULLIF() (divide-by-zero protection)',
      '5.4 CAST(x AS type) & safe conversions',
    ],
  },
  {
    id: 6,
    title: 'String & Numeric Functions',
    shortTitle: 'Strings & Numerics',
    status: 'upcoming',
    stepLabel: 'Upcoming',
    summary: 'Standardizing messy raw text and handling rounding & integer-division traps.',
    subtopics: [
      '6.1 TRIM, LOWER/UPPER, LENGTH, SUBSTRING, REPLACE, CONCAT, SPLIT_PART',
      '6.2 ROUND, CEIL/FLOOR, ABS, MOD & integer division traps',
    ],
  },
  {
    id: 7,
    title: 'Date & Timestamp Functions',
    shortTitle: 'Dates & Timestamps',
    status: 'upcoming',
    stepLabel: 'Upcoming',
    summary: 'Truncating, extracting, and computing differences on dates/timestamps for daily partitions.',
    subtopics: [
      '7.1 CURRENT_DATE / NOW & date literals',
      '7.2 EXTRACT / DATE_PART & DATE_TRUNC',
      '7.3 DATE_ADD / DATEDIFF & timezone awareness',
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
