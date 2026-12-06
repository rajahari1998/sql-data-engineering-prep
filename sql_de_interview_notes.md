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
