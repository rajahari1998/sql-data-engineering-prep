import React, { useState } from 'react';
import { KeyRound, Link2, Table2, ShieldCheck, Layers, HelpCircle } from 'lucide-react';
import { MINI_DE_DATABASE } from '../data/database.js';

const DATA_TYPES = [
  {
    type: 'INT / BIGINT',
    meaning: 'Whole numbers (no decimals)',
    valid: '1, 1004, -5',
    rejected: "'abc' or 12.5",
    deNote: 'Use for IDs, quantities, and counts. Use BIGINT for large event IDs so they never overflow.',
  },
  {
    type: 'DECIMAL(10,2)',
    meaning: 'Exact fixed-point numbers',
    valid: '200.00, 45.50',
    rejected: "'$200' (currency text)",
    deNote: 'Always use DECIMAL (never FLOAT) for money/revenue to avoid rounding drift.',
  },
  {
    type: 'VARCHAR(n) / TEXT',
    meaning: 'Variable-length text strings',
    valid: "'Bengaluru', 'COMPLETED'",
    rejected: 'Unquoted text in SQL',
    deNote: 'Avoid storing numbers or dates as text — sorting "200" vs "45" alphabetically gives wrong order.',
  },
  {
    type: 'BOOLEAN',
    meaning: 'True / False flag',
    valid: 'TRUE, FALSE (1 / 0 in SQLite)',
    rejected: "'maybe'",
    deNote: 'Commonly used for flags like is_active, is_deleted, or is_current in SCD Type 2.',
  },
  {
    type: 'DATE / TIMESTAMP',
    meaning: 'Calendar date or date + time',
    valid: "'2025-02-01' / '2025-02-20 09:05:00'",
    rejected: "'31-02-2025' (invalid date)",
    deNote: 'ISO format YYYY-MM-DD sorts chronologically and enables partition pruning in warehouses.',
  },
];

const CONSTRAINTS = [
  {
    name: 'PRIMARY KEY (PK)',
    rule: 'Unique + NOT NULL',
    example: 'customers.customer_id',
    why: 'Uniquely identifies every row in a table. Prevents duplicate entity records.',
  },
  {
    name: 'FOREIGN KEY (FK)',
    rule: 'Must match a PK in parent table (or be NULL if allowed)',
    example: 'orders.customer_id -> customers.customer_id',
    why: 'Prevents orphan orders for non-existent customers (Referential Integrity).',
  },
  {
    name: 'UNIQUE',
    rule: 'No duplicate non-NULL values',
    example: 'customers.email',
    why: 'Ensures two accounts cannot register with the same email address.',
  },
  {
    name: 'NOT NULL',
    rule: 'Rejects missing (NULL) values',
    example: 'orders.amount NOT NULL',
    why: 'Protects critical pipeline columns from silent missing values.',
  },
];

export default function Topic1Visual() {
  const customers = MINI_DE_DATABASE.tables.find((t) => t.name === 'customers');
  const orders = MINI_DE_DATABASE.tables.find((t) => t.name === 'orders');

  const [mode, setMode] = useState('anatomy'); // 'anatomy' | 'types' | 'keys' | 'commands'
  const [anatomyFocus, setAnatomyFocus] = useState('row'); // 'row' | 'column' | 'null'
  const [selectedCustomerId, setSelectedCustomerId] = useState(1);

  const selectedCustomer = customers.rows.find((c) => c.customer_id === selectedCustomerId);
  const matchingOrders = orders.rows.filter((o) => o.customer_id === selectedCustomerId);

  return (
    <div className="card">
      <div className="card-header">
        <h3 className="card-title">
          <Table2 size={15} /> Interactive RDBMS Visual Guide
        </h3>
        <span className="badge badge-primary">Topic 1 Concepts</span>
      </div>

      {/* Sub-navigation tabs */}
      <div className="pill-toggle" style={{ marginBottom: 14, flexWrap: 'wrap', display: 'flex', gap: 2 }}>
        <button
          type="button"
          className={mode === 'anatomy' ? 'active' : ''}
          onClick={() => setMode('anatomy')}
        >
          1. Table & NULLs
        </button>
        <button
          type="button"
          className={mode === 'types' ? 'active' : ''}
          onClick={() => setMode('types')}
        >
          2. Data Types & Rules
        </button>
        <button
          type="button"
          className={mode === 'keys' ? 'active' : ''}
          onClick={() => setMode('keys')}
        >
          3. Keys (PK ↔ FK)
        </button>
        <button
          type="button"
          className={mode === 'commands' ? 'active' : ''}
          onClick={() => setMode('commands')}
        >
          4. DDL / DML / DQL
        </button>
      </div>

      {/* TAB 1: TABLE ANATOMY & NULL */}
      {mode === 'anatomy' && (
        <div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 10 }}>
            <button
              type="button"
              className={`btn ${anatomyFocus === 'row' ? 'btn-primary' : ''}`}
              style={{ fontSize: 12, padding: '4px 10px' }}
              onClick={() => setAnatomyFocus('row')}
            >
              Highlight 1 Row (Record)
            </button>
            <button
              type="button"
              className={`btn ${anatomyFocus === 'column' ? 'btn-primary' : ''}`}
              style={{ fontSize: 12, padding: '4px 10px' }}
              onClick={() => setAnatomyFocus('column')}
            >
              Highlight 1 Column (Field)
            </button>
            <button
              type="button"
              className={`btn ${anatomyFocus === 'null' ? 'btn-primary' : ''}`}
              style={{ fontSize: 12, padding: '4px 10px' }}
              onClick={() => setAnatomyFocus('null')}
            >
              <HelpCircle size={12} /> Inspect NULL Cell
            </button>
          </div>

          <div className="step-explainer" style={{ marginBottom: 12 }}>
            {anatomyFocus === 'row' && (
              <>
                <div className="step-explainer-title">Row (Record / Tuple) — Horizontal</div>
                <p className="step-explainer-text">
                  Row #3 represents <strong>one complete customer</strong> (<code>Liam Carter</code>).
                  Every table stores one entity per row, identified by its Primary Key (<code>customer_id = 3</code>).
                </p>
              </>
            )}
            {anatomyFocus === 'column' && (
              <>
                <div className="step-explainer-title">Column (Field / Attribute) — Vertical</div>
                <p className="step-explainer-text">
                  The <code>city</code> column holds <strong>one attribute across all customers</strong>.
                  Every cell in this column must follow the column’s declared type (<code>VARCHAR(60)</code>) or be <code>NULL</code>.
                </p>
              </>
            )}
            {anatomyFocus === 'null' && (
              <>
                <div className="step-explainer-title">What NULL Means (Not 0, Not Empty Text)</div>
                <p className="step-explainer-text">
                  Liam Carter’s <code>city</code> is <code>NULL</code> — meaning the city is <strong>missing or unknown</strong>.
                  In SQL & PySpark, <code>NULL</code> is NOT equal to <code>0</code> and NOT equal to <code>''</code> (blank string).
                </p>
              </>
            )}
          </div>

          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>customer_id</th>
                  <th>full_name</th>
                  <th style={anatomyFocus === 'column' ? { background: 'var(--primary-soft)', color: 'var(--primary)' } : {}}>
                    city (VARCHAR)
                  </th>
                  <th>tier</th>
                </tr>
              </thead>
              <tbody>
                {customers.rows.slice(0, 4).map((c) => {
                  const highlightRow = anatomyFocus === 'row' && c.customer_id === 3;
                  const highlightCol = anatomyFocus === 'column';
                  const highlightNull = anatomyFocus === 'null' && c.city === null;
                  return (
                    <tr key={c.customer_id} className={highlightRow ? 'row-kept' : ''}>
                      <td>{c.customer_id}</td>
                      <td>{c.full_name}</td>
                      <td
                        style={
                          highlightNull
                            ? { background: 'var(--dropped-bg)', outline: '1px solid var(--dropped-border)' }
                            : highlightCol
                            ? { background: 'var(--primary-soft)' }
                            : {}
                        }
                      >
                        {c.city ? c.city : <span className="null-pill">NULL</span>}
                      </td>
                      <td>{c.tier}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: DATA TYPES & CONSTRAINTS */}
      {mode === 'types' && (
        <div>
          <div className="lesson-label" style={{ marginBottom: 6 }}>
            Common SQL Data Types (And Why Types Matter in DE)
          </div>
          <div className="table-wrap" style={{ marginBottom: 14 }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Type</th>
                  <th>Valid Example</th>
                  <th>Rejected</th>
                  <th>DE Pipeline Tip</th>
                </tr>
              </thead>
              <tbody>
                {DATA_TYPES.map((dt) => (
                  <tr key={dt.type}>
                    <td>
                      <code>{dt.type}</code>
                    </td>
                    <td>{dt.valid}</td>
                    <td style={{ color: 'var(--dropped-text)' }}>{dt.rejected}</td>
                    <td style={{ whiteSpace: 'normal', minWidth: 200 }}>{dt.deNote}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="lesson-label" style={{ marginBottom: 6 }}>
            <ShieldCheck size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
            Table Integrity Constraints
          </div>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Constraint</th>
                  <th>Rule</th>
                  <th>Example</th>
                  <th>Purpose</th>
                </tr>
              </thead>
              <tbody>
                {CONSTRAINTS.map((c) => (
                  <tr key={c.name}>
                    <td>
                      <strong>{c.name}</strong>
                    </td>
                    <td style={{ whiteSpace: 'normal' }}>{c.rule}</td>
                    <td>
                      <code>{c.example}</code>
                    </td>
                    <td style={{ whiteSpace: 'normal', minWidth: 180 }}>{c.why}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: KEYS (PK <-> FK) */}
      {mode === 'keys' && (
        <div>
          <div className="step-explainer" style={{ marginBottom: 12 }}>
            <div className="step-explainer-title">
              <Link2 size={14} style={{ verticalAlign: 'middle', marginRight: 6 }} />
              Selected Customer #{selectedCustomerId}: {selectedCustomer?.full_name}
            </div>
            <p className="step-explainer-text">
              <code>customers.customer_id = {selectedCustomerId}</code> is a{' '}
              <strong>Primary Key (PK)</strong> (unique, never repeated). In <code>orders</code>,{' '}
              <code>customer_id = {selectedCustomerId}</code> is a{' '}
              <strong>Foreign Key (FK)</strong> — it can repeat across multiple orders (1:N relationship)
              and matches {matchingOrders.length} order(s). Click any row below to trace!
            </p>
          </div>

          <div style={{ marginBottom: 14 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
              <strong>
                Parent Table: <code>customers</code>
              </strong>
              <span className="badge">PK: customer_id</span>
            </div>
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>customer_id (PK)</th>
                    <th>full_name</th>
                    <th>city</th>
                    <th>tier</th>
                  </tr>
                </thead>
                <tbody>
                  {customers.rows.map((c) => (
                    <tr
                      key={c.customer_id}
                      className={c.customer_id === selectedCustomerId ? 'row-kept' : ''}
                      style={{ cursor: 'pointer' }}
                      onClick={() => setSelectedCustomerId(c.customer_id)}
                    >
                      <td>
                        <strong>{c.customer_id}</strong>
                      </td>
                      <td>{c.full_name}</td>
                      <td>{c.city ? c.city : <span className="null-pill">NULL</span>}</td>
                      <td>{c.tier}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
              <strong>
                Child Table: <code>orders</code>
              </strong>
              <span className="badge">PK: order_id · FK: customer_id</span>
            </div>
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>order_id (PK)</th>
                    <th>customer_id (FK)</th>
                    <th>order_date</th>
                    <th>amount</th>
                    <th>status</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.rows.map((o) => (
                    <tr
                      key={o.order_id}
                      className={o.customer_id === selectedCustomerId ? 'row-kept' : ''}
                      style={{ cursor: 'pointer' }}
                      onClick={() => setSelectedCustomerId(o.customer_id)}
                    >
                      <td>{o.order_id}</td>
                      <td>
                        <strong>{o.customer_id}</strong>
                      </td>
                      <td>{o.order_date}</td>
                      <td>${o.amount.toFixed(2)}</td>
                      <td>{o.status ? o.status : <span className="null-pill">NULL</span>}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: DDL / DML / DQL */}
      {mode === 'commands' && (
        <div>
          <div className="step-explainer" style={{ marginBottom: 12 }}>
            <div className="step-explainer-title">
              <Layers size={14} style={{ verticalAlign: 'middle', marginRight: 6 }} />
              The 3 Main SQL Command Families
            </div>
            <p className="step-explainer-text">
              Every SQL command you write falls into one of three clear buckets: building structure
              (<strong>DDL</strong>), changing rows (<strong>DML</strong>), or reading data (<strong>DQL</strong>).
            </p>
          </div>

          <div className="buckets-grid" style={{ gridTemplateColumns: '1fr' }}>
            <div className="bucket-card" style={{ background: 'var(--surface-subtle)', borderColor: 'var(--border)' }}>
              <div className="bucket-header" style={{ color: 'var(--primary)' }}>
                <span>1. DDL — Data Definition Language (Table Structure)</span>
                <span className="badge">Schema Level</span>
              </div>
              <p className="lesson-text">
                Creates, modifies, or deletes the <strong>container</strong> (tables, columns, types, keys).
              </p>
              <div className="sql-snippet-bar">
                <code>CREATE TABLE · ALTER TABLE · DROP TABLE · TRUNCATE</code>
              </div>
            </div>

            <div className="bucket-card" style={{ background: 'var(--surface-subtle)', borderColor: 'var(--border)' }}>
              <div className="bucket-header" style={{ color: 'var(--kept-text)' }}>
                <span>2. DML — Data Manipulation Language (Row Data)</span>
                <span className="badge">Row Level</span>
              </div>
              <p className="lesson-text">
                Adds, updates, or deletes the <strong>rows</strong> inside an existing table.
              </p>
              <div className="sql-snippet-bar">
                <code>INSERT · UPDATE · DELETE · MERGE (Upsert)</code>
              </div>
            </div>

            <div className="bucket-card" style={{ background: 'var(--surface-subtle)', borderColor: 'var(--border)' }}>
              <div className="bucket-header" style={{ color: 'var(--text)' }}>
                <span>3. DQL — Data Query Language (Reading & Analytics)</span>
                <span className="badge">Read-Only</span>
              </div>
              <p className="lesson-text">
                Reads, filters, joins, and aggregates data without changing the stored table. (We start here in Topic 2!)
              </p>
              <div className="sql-snippet-bar">
                <code>SELECT ... FROM ... WHERE ...</code>
              </div>
            </div>
          </div>

          <div className="callout">
            <strong>Why RDBMS splits tables instead of using 1 big sheet:</strong> If Aarav Mehta moves
            from Bengaluru to Pune, we update <strong>1 row</strong> in <code>customers</code> rather
            than updating 10,000 order rows — eliminating inconsistencies and wasted storage.
          </div>
        </div>
      )}
    </div>
  );
}
