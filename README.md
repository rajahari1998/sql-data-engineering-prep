# DE SQL Studio — SQL for Data Engineering (21-Topic Roadmap)

An interactive, beginner-friendly SQL learning studio and visual step-by-step query execution debugger built for **Data Engineering (DE)** interviews and **PySpark / Databricks SQL** preparation.

- **Live Website (GitHub Pages):** https://rajahari1998.github.io/sql-data-engineering-prep/
- **Master Study & Interview Notes:** [sql_de_interview_notes.md](./sql_de_interview_notes.md)

---

## Features
- **Step-by-Step Query Visualizer:** Powered by in-browser SQLite (`sql.js`) — breaks queries down in logical SQL execution order (`FROM` / `JOIN` → `WHERE` → `GROUP BY` → `HAVING` → `SELECT` → `ORDER BY` → `LIMIT` → `Final Output`) with kept-vs-dropped row highlights and group buckets.
- **Shared Mini DE Warehouse (`de_retail_warehouse`):** Compact tables (`customers`, `products`, `orders`, `raw_events`) designed to make `NULL`s, duplicates, keys, joins, and window functions easy to trace visually.
- **Adaptable UI:** Beginner vs DE Interview mode toggle, Light / Dark themes, resizable panes, collapsible topics sidebar, distraction-free Focus Reader mode, and **1-Page A4 Cheat Sheets** linked to each topic.

---

## 21-Topic Course Progress

| # | Topic (Interactive Page) | Status | 1-Page A4 Cheat Sheet |
|---|---|---|---|
| 1 | [RDBMS, Schemas, Data Types & Keys](https://rajahari1998.github.io/sql-data-engineering-prep/?topic=1) | Completed (5/5 Practice) | [Live A4](https://rajahari1998.github.io/sql-data-engineering-prep/cheatsheets/topic-01-rdbms-schemas-types-keys.html) · [File](./public/cheatsheets/topic-01-rdbms-schemas-types-keys.html) |
| 2 | [Basic Querying, Filtering & `NULL` Logic](https://rajahari1998.github.io/sql-data-engineering-prep/?topic=2) | Completed (10/10 Practice) | [Live A4](https://rajahari1998.github.io/sql-data-engineering-prep/cheatsheets/topic-02-basic-querying-filtering-null.html) · [File](./public/cheatsheets/topic-02-basic-querying-filtering-null.html) |
| 3 | [Sorting, Limiting & Unique Values](https://rajahari1998.github.io/sql-data-engineering-prep/?topic=3) | Completed (8/8 Practice) | [Live A4](https://rajahari1998.github.io/sql-data-engineering-prep/cheatsheets/topic-03-sorting-limiting-distinct.html) · [File](./public/cheatsheets/topic-03-sorting-limiting-distinct.html) |
| 4 | [Aggregations & Grouping](https://rajahari1998.github.io/sql-data-engineering-prep/?topic=4) | Completed (8/8 Practice) | [Live A4](https://rajahari1998.github.io/sql-data-engineering-prep/cheatsheets/topic-04-aggregations-grouping.html) · [File](./public/cheatsheets/topic-04-aggregations-grouping.html) |
| 5 | [Conditional Logic, NULL Defaults & Type Casting](https://rajahari1998.github.io/sql-data-engineering-prep/?topic=5) | Completed (8/8 Practice) | [Live A4](https://rajahari1998.github.io/sql-data-engineering-prep/cheatsheets/topic-05-conditional-null-casting.html) · [File](./public/cheatsheets/topic-05-conditional-null-casting.html) |
| 6 | [String & Numeric Functions](https://rajahari1998.github.io/sql-data-engineering-prep/?topic=6) | Completed (8/8 Practice) | [Live A4](https://rajahari1998.github.io/sql-data-engineering-prep/cheatsheets/topic-06-string-numeric-functions.html) · [File](./public/cheatsheets/topic-06-string-numeric-functions.html) |
| 7 | [Date & Timestamp Functions](https://rajahari1998.github.io/sql-data-engineering-prep/?topic=7) | Completed (8/8 Practice) | [Live A4](https://rajahari1998.github.io/sql-data-engineering-prep/cheatsheets/topic-07-date-timestamp-functions.html) · [File](./public/cheatsheets/topic-07-date-timestamp-functions.html) |
| 8 | [Core Relational Joins](https://rajahari1998.github.io/sql-data-engineering-prep/?topic=8) | Upcoming | Upcoming |
| 9 | [Advanced Joins & Cardinality](https://rajahari1998.github.io/sql-data-engineering-prep/?topic=9) | Upcoming | Upcoming |
| 10 | [Subqueries & `EXISTS`](https://rajahari1998.github.io/sql-data-engineering-prep/?topic=10) | Upcoming | Upcoming |
| 11 | [Common Table Expressions (`CTEs`)](https://rajahari1998.github.io/sql-data-engineering-prep/?topic=11) | Upcoming | Upcoming |
| 12 | [Set Operations](https://rajahari1998.github.io/sql-data-engineering-prep/?topic=12) | Upcoming | Upcoming |
| 13 | [Window Functions — Partitions & Ranking](https://rajahari1998.github.io/sql-data-engineering-prep/?topic=13) | Upcoming | Upcoming |
| 14 | [Window Functions — Offsets, Aggregates & Frames](https://rajahari1998.github.io/sql-data-engineering-prep/?topic=14) | Upcoming | Upcoming |
| 15 | [Core DE Interview Patterns](https://rajahari1998.github.io/sql-data-engineering-prep/?topic=15) | Upcoming | Upcoming |
| 16 | [DDL, DML & Transactions](https://rajahari1998.github.io/sql-data-engineering-prep/?topic=16) | Upcoming | Upcoming |
| 17 | [Views, Materialized Views & Temp Tables](https://rajahari1998.github.io/sql-data-engineering-prep/?topic=17) | Upcoming | Upcoming |
| 18 | [Data Modeling & Warehousing](https://rajahari1998.github.io/sql-data-engineering-prep/?topic=18) | Upcoming | Upcoming |
| 19 | [Incremental Loads, Upserts (`MERGE`), SCD & Data Quality](https://rajahari1998.github.io/sql-data-engineering-prep/?topic=19) | Upcoming | Upcoming |
| 20 | [Semi-Structured Data & Databricks / Spark SQL](https://rajahari1998.github.io/sql-data-engineering-prep/?topic=20) | Upcoming | Upcoming |
| 21 | [SQL Execution Order, Indexing & Query Optimization](https://rajahari1998.github.io/sql-data-engineering-prep/?topic=21) | Upcoming | Upcoming |

---

## Run Locally
```bash
npm install
npm run dev
```
