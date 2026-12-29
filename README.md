# DE SQL Studio — SQL for Data Engineering (21-Topic Roadmap)

An interactive, beginner-friendly SQL learning studio and visual step-by-step query execution debugger built for **Data Engineering (DE)** interviews and **PySpark / Databricks SQL** preparation.

- **Live Website (GitHub Pages):** https://rajahari1998.github.io/sql-data-engineering-prep/
- **Master Study & Interview Notes:** [sql_de_interview_notes.md](./sql_de_interview_notes.md)

---

## Features
- **Step-by-Step Query Visualizer:** Powered by in-browser SQLite (`sql.js`) — breaks queries down in logical SQL execution order (`FROM` / `JOIN` → `WHERE` → `GROUP BY` → `HAVING` → `SELECT` → `ORDER BY` → `LIMIT` → `Final Output`) with kept-vs-dropped row highlights and group buckets.
- **Shared Mini DE Warehouse (`de_retail_warehouse`):** Compact tables (`customers`, `products`, `orders`, `raw_events`) designed to make `NULL`s, duplicates, keys, joins, and window functions easy to trace visually.
- **Adaptable UI:** Beginner vs DE Interview mode toggle, Light / Dark themes, resizable panes, collapsible topics sidebar, and distraction-free Focus Reader mode.

---

## 21-Topic Course Progress

| # | Topic | Status |
|---|---|---|
| 1 | RDBMS, Schemas, Data Types & Keys | Completed (5/5 Practice) |
| 2 | Basic Querying, Filtering & `NULL` Logic | Completed (10/10 Practice) |
| 3 | Sorting, Limiting & Unique Values | Completed (8/8 Practice) |
| 4 | Aggregations & Grouping | Completed (8/8 Practice) |
| 5 | Conditional Logic, NULL Defaults & Type Casting | Completed (8/8 Practice) |
| 6 | String & Numeric Functions | Completed (8/8 Practice) |
| 7 | Date & Timestamp Functions | Completed (8/8 Practice) |
| 8 | Core Relational Joins | Upcoming |
| 9 | Advanced Joins & Cardinality | Upcoming |
| 10 | Subqueries & `EXISTS` | Upcoming |
| 11 | Common Table Expressions (`CTEs`) | Upcoming |
| 12 | Set Operations | Upcoming |
| 13 | Window Functions — Partitions & Ranking | Upcoming |
| 14 | Window Functions — Offsets, Aggregates & Frames | Upcoming |
| 15 | Core DE Interview Patterns | Upcoming |
| 16 | DDL, DML & Transactions | Upcoming |
| 17 | Views, Materialized Views & Temp Tables | Upcoming |
| 18 | Data Modeling & Warehousing | Upcoming |
| 19 | Incremental Loads, Upserts (`MERGE`), SCD & Data Quality | Upcoming |
| 20 | Semi-Structured Data & Databricks / Spark SQL | Upcoming |
| 21 | SQL Execution Order, Indexing & Query Optimization | Upcoming |

---

## Run Locally
```bash
npm install
npm run dev
```
