import React, { useEffect, useState } from 'react';
import {
  Play,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Pause,
  AlertCircle,
  CheckCircle2,
  XCircle,
  Table2,
} from 'lucide-react';
import { runQueryStepByStep } from '../engine/sqlStepEngine.js';

function CellValue({ value }) {
  if (value === null || value === undefined) {
    return <span className="null-pill">NULL</span>;
  }
  return <span>{String(value)}</span>;
}

export default function StepVisualizer({
  initialSql,
  title = 'Step-by-Step Query Visualizer',
  presetQueries = [],
  allowCustomHint = false,
}) {
  const [sql, setSql] = useState(initialSql || '');
  const [result, setResult] = useState(null);
  const [stepIdx, setStepIdx] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(false);
  const [isRunning, setIsRunning] = useState(false);

  useEffect(() => {
    if (initialSql) {
      setSql(initialSql);
      handleRun(initialSql);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialSql]);

  async function handleRun(customSql) {
    const queryToRun = typeof customSql === 'string' ? customSql : sql;
    setIsAutoPlaying(false);
    setIsRunning(true);
    try {
      const res = await runQueryStepByStep(queryToRun);
      setResult(res);
      setStepIdx(0);
    } catch (err) {
      setResult({
        ok: false,
        error: err?.message || 'Unexpected error while running SQL.',
      });
    } finally {
      setIsRunning(false);
    }
  }

  useEffect(() => {
    if (!isAutoPlaying || !result?.ok || !result.steps?.length) return undefined;
    if (stepIdx >= result.steps.length - 1) {
      setIsAutoPlaying(false);
      return undefined;
    }
    const timer = setTimeout(() => {
      setStepIdx((prev) => Math.min(prev + 1, result.steps.length - 1));
    }, 1700);
    return () => clearTimeout(timer);
  }, [isAutoPlaying, stepIdx, result]);

  const steps = result?.ok ? result.steps : [];
  const activeStep = steps[stepIdx] || null;
  const outputStepIdx = steps.findIndex((s) => s.clause === 'OUTPUT');

  return (
    <div className="card">
      <div className="card-header">
        <h3 className="card-title">{title}</h3>
        {activeStep && (
          <span className="badge badge-primary">
            Step {stepIdx + 1} of {steps.length} · {activeStep.clause}
          </span>
        )}
      </div>

      {presetQueries.length > 0 && (
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 10 }}>
          {presetQueries.map((pq) => (
            <button
              key={pq.label}
              type="button"
              className="btn"
              style={{ fontSize: 12, padding: '4px 9px' }}
              onClick={() => {
                setSql(pq.sql);
                handleRun(pq.sql);
              }}
            >
              {pq.label}
            </button>
          ))}
        </div>
      )}

      <div className="sql-editor-box">
        <textarea
          className="sql-input"
          value={sql}
          onChange={(e) => setSql(e.target.value)}
          placeholder="Write any SQL query (or custom CREATE TABLE; INSERT; SELECT; script)..."
          spellCheck={false}
        />
        <div className="editor-actions">
          <span style={{ fontSize: 12, color: 'var(--text-faint)' }}>
            {allowCustomHint
              ? 'Built-in tables: customers, products, orders, raw_events (or write custom CREATE/INSERT + SELECT)'
              : 'Tables: customers, products, orders, raw_events'}
          </span>
          <div style={{ display: 'flex', gap: 6 }}>
            <button
              type="button"
              className="btn"
              onClick={() => setSql('')}
              disabled={!sql || isRunning}
            >
              Clear
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => handleRun()}
              disabled={isRunning}
            >
              <Play size={14} />
              {isRunning ? 'Running...' : 'Run Step-by-Step'}
            </button>
          </div>
        </div>
      </div>

      {result && !result.ok && (
        <div className="error-banner" style={{ marginTop: 12, display: 'flex', gap: 8, alignItems: 'center' }}>
          <AlertCircle size={16} />
          <span>{result.error}</span>
        </div>
      )}

      {result?.ok && activeStep && (
        <div style={{ marginTop: 14 }}>
          {/* Execution Pipeline Strip ending with Final Output */}
          <div className="pipeline-strip" aria-label="Execution order">
            {steps.map((st, idx) => {
              const isOutput = st.clause === 'OUTPUT';
              return (
                <React.Fragment key={st.id}>
                  <button
                    type="button"
                    className={`pipeline-node ${idx === stepIdx ? 'active' : ''} ${
                      isOutput ? 'pipeline-output' : ''
                    }`}
                    onClick={() => {
                      setIsAutoPlaying(false);
                      setStepIdx(idx);
                    }}
                  >
                    {isOutput && <Table2 size={12} />}
                    <span>
                      {isOutput ? 'Final Output' : `${idx + 1}. ${st.clause}`}
                    </span>
                    <span style={{ opacity: 0.75 }}>({st.keptCount})</span>
                  </button>
                  {idx < steps.length - 1 && <span className="pipeline-arrow">→</span>}
                </React.Fragment>
              );
            })}
          </div>

          {/* Step Navigation Controls */}
          <div className="step-controls">
            <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
              <button
                type="button"
                className="btn"
                disabled={stepIdx === 0}
                onClick={() => {
                  setIsAutoPlaying(false);
                  setStepIdx((i) => Math.max(0, i - 1));
                }}
              >
                <ChevronLeft size={14} /> Prev
              </button>
              <button
                type="button"
                className="btn"
                disabled={stepIdx >= steps.length - 1}
                onClick={() => {
                  setIsAutoPlaying(false);
                  setStepIdx((i) => Math.min(steps.length - 1, i + 1));
                }}
              >
                Next <ChevronRight size={14} />
              </button>
            </div>

            <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn"
                onClick={() => {
                  if (stepIdx >= steps.length - 1) setStepIdx(0);
                  setIsAutoPlaying((p) => !p);
                }}
                disabled={steps.length <= 1}
              >
                {isAutoPlaying ? <Pause size={14} /> : <Play size={14} />}
                {isAutoPlaying ? 'Pause' : 'Auto-Play'}
              </button>
              {outputStepIdx >= 0 && stepIdx !== outputStepIdx && (
                <button
                  type="button"
                  className="btn"
                  onClick={() => {
                    setIsAutoPlaying(false);
                    setStepIdx(outputStepIdx);
                  }}
                >
                  <Table2 size={14} /> Output
                </button>
              )}
              <button
                type="button"
                className="btn"
                onClick={() => {
                  setIsAutoPlaying(false);
                  setStepIdx(0);
                }}
              >
                <RotateCcw size={14} /> Reset
              </button>
            </div>
          </div>

          {/* Plain-English Step Explainer */}
          <div className="step-explainer">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
              <h4 className="step-explainer-title">{activeStep.title}</h4>
              <div style={{ display: 'flex', gap: 6 }}>
                <span className="badge badge-kept">
                  <CheckCircle2 size={12} /> {activeStep.keptCount}{' '}
                  {activeStep.clause === 'OUTPUT' ? 'returned' : 'kept'}
                </span>
                {activeStep.droppedCount > 0 && (
                  <span className="badge badge-dropped">
                    <XCircle size={12} /> {activeStep.droppedCount} dropped
                  </span>
                )}
              </div>
            </div>
            <p className="step-explainer-text">{activeStep.explanation}</p>
            <div className="sql-snippet-bar">
              <code>{activeStep.sqlSnippet}</code>
            </div>
          </div>

          {/* Visual Data Stage */}
          {activeStep.mode === 'groups' ? (
            <div className="buckets-grid">
              {activeStep.buckets.map((bucket) => (
                <div className="bucket-card" key={bucket.label}>
                  <div className="bucket-header">
                    <span>{bucket.label}</span>
                    <span>{bucket.rows.length} row(s)</span>
                  </div>
                  {bucket.rows.map((r, rIdx) => (
                    <div className="bucket-row" key={rIdx}>
                      {Object.entries(r)
                        .slice(0, 4)
                        .map(([k, v]) => `${k}: ${v === null ? 'NULL' : v}`)
                        .join(' · ')}
                    </div>
                  ))}
                </div>
              ))}
            </div>
          ) : (
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    {activeStep.rows.some((r) => r.note) && <th>Step Status</th>}
                    {activeStep.columns.map((col) => (
                      <th key={col}>{col}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {activeStep.rows.length === 0 ? (
                    <tr>
                      <td
                        colSpan={Math.max(1, activeStep.columns.length + 1)}
                        style={{ textAlign: 'center', color: 'var(--text-faint)', padding: 16 }}
                      >
                        0 rows at this stage
                      </td>
                    </tr>
                  ) : (
                    activeStep.rows.map((rowObj, rIdx) => (
                      <tr
                        key={rIdx}
                        className={
                          rowObj.status === 'kept'
                            ? 'row-kept'
                            : rowObj.status === 'dropped'
                            ? 'row-dropped'
                            : ''
                        }
                      >
                        {activeStep.rows.some((r) => r.note) && (
                          <td>
                            <span
                              className={`badge ${
                                rowObj.status === 'kept'
                                  ? 'badge-kept'
                                  : rowObj.status === 'dropped'
                                  ? 'badge-dropped'
                                  : ''
                              }`}
                            >
                              {rowObj.note}
                            </span>
                          </td>
                        )}
                        {activeStep.columns.map((col) => (
                          <td key={col}>
                            <CellValue value={rowObj.data[col]} />
                          </td>
                        ))}
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
