import React from 'react';
import { Database, KeyRound } from 'lucide-react';
import { MINI_DE_DATABASE } from '../data/database.js';

export default function SchemaExplorer() {
  return (
    <div>
      <div className="card" style={{ marginBottom: 16 }}>
        <div className="card-header">
          <h2 className="card-title">
            <Database size={16} />
            Shared Mini Data Engineering Warehouse ({MINI_DE_DATABASE.name})
          </h2>
          <span className="badge badge-primary">4 Tables · 27 Rows</span>
        </div>
        <p className="lesson-text">{MINI_DE_DATABASE.description}</p>
      </div>

      <div className="schema-grid">
        {MINI_DE_DATABASE.tables.map((table) => (
          <div className="card" key={table.name} style={{ marginTop: 0 }}>
            <div className="card-header">
              <div>
                <h3 className="card-title">
                  <code>{table.name}</code>
                </h3>
                <span style={{ fontSize: 12, color: 'var(--text-faint)' }}>{table.role}</span>
              </div>
              <span className="badge">{table.rows.length} rows</span>
            </div>

            <p className="lesson-text" style={{ marginBottom: 10 }}>
              {table.description}
            </p>

            <div className="col-schema-list">
              {table.columns.map((col) => (
                <span className="col-chip" key={col.name}>
                  <strong>{col.name}</strong>
                  <span className="col-type">{col.type}</span>
                  {col.key && (
                    <span className="key-tag">
                      <KeyRound size={9} style={{ marginRight: 2, verticalAlign: 'middle' }} />
                      {col.key}
                    </span>
                  )}
                  {col.nullable && <span className="col-type">NULLABLE</span>}
                </span>
              ))}
            </div>

            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    {table.columns.map((col) => (
                      <th key={col.name}>{col.name}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {table.rows.map((row, idx) => (
                    <tr key={idx}>
                      {table.columns.map((col) => {
                        const val = row[col.name];
                        return (
                          <td key={col.name}>
                            {val === null || val === undefined ? (
                              <span className="null-pill">NULL</span>
                            ) : (
                              String(val)
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
