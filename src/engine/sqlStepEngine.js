import initSqlJs from 'sql.js';
import { buildSeedSQL } from '../data/database.js';

let sqlPromise = null;

export async function getSqlModule() {
  if (!sqlPromise) {
    sqlPromise = initSqlJs({
      locateFile: (file) => `./${file}`,
    }).catch((err) => {
      sqlPromise = null;
      throw err;
    });
  }
  return sqlPromise;
}

export async function createSeededDatabase() {
  const SQL = await getSqlModule();
  const db = new SQL.Database();
  db.run(buildSeedSQL());
  return db;
}

function execToRows(db, sql) {
  const results = db.exec(sql);
  if (!results || results.length === 0) {
    return { columns: [], rows: [] };
  }
  const { columns, values } = results[0];
  const rows = values.map((vals) => {
    const obj = {};
    columns.forEach((col, i) => {
      obj[col] = vals[i];
    });
    return obj;
  });
  return { columns, rows };
}

/**
 * Splits multiple SQL statements separated by semicolons outside quotes/parens.
 */
function splitStatements(sqlText) {
  const statements = [];
  let inSingle = false;
  let inDouble = false;
  let start = 0;

  for (let i = 0; i < sqlText.length; i++) {
    const ch = sqlText[i];
    const prev = i > 0 ? sqlText[i - 1] : '';
    if (ch === "'" && !inDouble && prev !== '\\') inSingle = !inSingle;
    else if (ch === '"' && !inSingle && prev !== '\\') inDouble = !inDouble;
    else if (ch === ';' && !inSingle && !inDouble) {
      const stmt = sqlText.slice(start, i).trim();
      if (stmt) statements.push(stmt);
      start = i + 1;
    }
  }
  const tail = sqlText.slice(start).trim();
  if (tail) statements.push(tail);
  return statements;
}

/**
 * Splits a SQL query into top-level clauses while respecting parentheses and quotes.
 */
function parseTopLevelSelect(sql) {
  const cleaned = sql.trim().replace(/;+\s*$/, '');
  if (!/^select\b/i.test(cleaned)) {
    return null;
  }

  const keywords = [
    'SELECT',
    'FROM',
    'WHERE',
    'GROUP BY',
    'HAVING',
    'ORDER BY',
    'LIMIT',
    'OFFSET',
  ];

  const matches = [];
  let depth = 0;
  let inSingle = false;
  let inDouble = false;

  for (let i = 0; i < cleaned.length; i++) {
    const ch = cleaned[i];
    const prev = i > 0 ? cleaned[i - 1] : '';

    if (ch === "'" && !inDouble && prev !== '\\') {
      inSingle = !inSingle;
      continue;
    }
    if (ch === '"' && !inSingle && prev !== '\\') {
      inDouble = !inDouble;
      continue;
    }
    if (inSingle || inDouble) continue;

    if (ch === '(') {
      depth++;
      continue;
    }
    if (ch === ')') {
      depth = Math.max(0, depth - 1);
      continue;
    }
    if (depth !== 0) continue;

    if (i > 0 && /[a-zA-Z0-9_]/.test(prev)) continue;

    const rest = cleaned.slice(i);
    for (const kw of keywords) {
      const regex = new RegExp(`^${kw.replace(' ', '\\s+')}(?![a-zA-Z0-9_])`, 'i');
      const m = rest.match(regex);
      if (m) {
        matches.push({ keyword: kw, index: i, length: m[0].length });
        break;
      }
    }
  }

  // Check if UNION/INTERSECT/EXCEPT exists at depth 0
  let hasSetOp = false;
  depth = 0;
  inSingle = false;
  inDouble = false;
  for (let i = 0; i < cleaned.length; i++) {
    const ch = cleaned[i];
    if (ch === "'" && !inDouble) inSingle = !inSingle;
    else if (ch === '"' && !inSingle) inDouble = !inDouble;
    else if (!inSingle && !inDouble) {
      if (ch === '(') depth++;
      else if (ch === ')') depth = Math.max(0, depth - 1);
      else if (depth === 0 && /^(UNION|INTERSECT|EXCEPT)\b/i.test(cleaned.slice(i))) {
        hasSetOp = true;
        break;
      }
    }
  }
  if (hasSetOp) return null;

  if (matches.length === 0 || matches[0].keyword !== 'SELECT') {
    return null;
  }

  const clauses = {};
  for (let idx = 0; idx < matches.length; idx++) {
    const cur = matches[idx];
    const next = matches[idx + 1];
    const start = cur.index + cur.length;
    const end = next ? next.index : cleaned.length;
    clauses[cur.keyword] = cleaned.slice(start, end).trim();
  }

  return clauses;
}

function splitTopLevelComma(str) {
  const parts = [];
  let depth = 0;
  let inSingle = false;
  let inDouble = false;
  let start = 0;
  for (let i = 0; i < str.length; i++) {
    const ch = str[i];
    if (ch === "'" && !inDouble) inSingle = !inSingle;
    else if (ch === '"' && !inSingle) inDouble = !inDouble;
    else if (!inSingle && !inDouble) {
      if (ch === '(') depth++;
      else if (ch === ')') depth = Math.max(0, depth - 1);
      else if (ch === ',' && depth === 0) {
        parts.push(str.slice(start, i).trim());
        start = i + 1;
      }
    }
  }
  parts.push(str.slice(start).trim());
  return parts.filter(Boolean);
}

/**
 * Executes a single SQL query or multi-statement custom script and returns
 * step-by-step execution stages ending with a clean Final Output step.
 */
export async function runQueryStepByStep(rawSql) {
  const trimmed = (rawSql || '').trim();
  if (!trimmed) {
    return { ok: false, error: 'Please enter a SQL query first.' };
  }

  let db = null;

  try {
    db = await createSeededDatabase();
    const statements = splitStatements(trimmed);
    const setupStatements = statements.slice(0, -1);
    const targetSql = statements[statements.length - 1];

    // Run any preceding custom DDL/DML statements (e.g. CREATE TABLE / INSERT)
    for (const stmt of setupStatements) {
      db.run(stmt);
    }

    const finalRes = execToRows(db, targetSql);
    const parsed = parseTopLevelSelect(targetSql);

    const steps = [];

    if (setupStatements.length > 0) {
      steps.push({
        id: 'step-setup',
        clause: 'SETUP',
        badge: 'Custom Setup Statements',
        title: `Executed ${setupStatements.length} setup statement(s)`,
        explanation: `Ran your custom DDL/DML statement(s) before tracing the final query.`,
        sqlSnippet: setupStatements.join(';\n') + ';',
        mode: 'table',
        columns: ['statement_status'],
        rows: setupStatements.map((s, idx) => ({
          data: { statement_status: `#${idx + 1}: ${s.slice(0, 60)}${s.length > 60 ? '...' : ''}` },
          status: 'kept',
        })),
        keptCount: setupStatements.length,
        droppedCount: 0,
      });
    }

    if (!parsed || !parsed.FROM) {
      steps.push({
        id: 'step-query',
        clause: 'QUERY',
        badge: 'Execute Query',
        title: 'Run SQL Statement',
        explanation: `Executed your SQL statement directly and produced ${finalRes.rows.length} row(s).`,
        sqlSnippet: targetSql,
        mode: 'table',
        columns: finalRes.columns,
        rows: finalRes.rows.map((r) => ({ data: r, status: 'neutral' })),
        keptCount: finalRes.rows.length,
        droppedCount: 0,
      });

      steps.push({
        id: 'step-output',
        clause: 'OUTPUT',
        badge: 'Final Output',
        title: `Final Query Output (${finalRes.rows.length} row(s))`,
        explanation: `Clean final result set returned by your query.`,
        sqlSnippet: targetSql,
        mode: 'table',
        columns: finalRes.columns,
        rows: finalRes.rows.map((r) => ({ data: r, status: 'neutral' })),
        keptCount: finalRes.rows.length,
        droppedCount: 0,
      });

      return { ok: true, finalResult: finalRes, steps };
    }

    const fromExpr = parsed.FROM;
    const whereExpr = parsed.WHERE;
    const groupExpr = parsed['GROUP BY'];
    const havingExpr = parsed.HAVING;
    const selectRaw = parsed.SELECT;
    const hasDistinct = /^distinct\b/i.test(selectRaw);
    const orderExpr = parsed['ORDER BY'];
    const limitExpr = parsed.LIMIT;
    const offsetExpr = parsed.OFFSET;
    const hasJoin = /\bjoin\b/i.test(fromExpr);

    // STEP: FROM / JOIN
    const fromData = execToRows(db, `SELECT * FROM ${fromExpr}`);
    steps.push({
      id: 'step-from',
      clause: hasJoin ? 'FROM / JOIN' : 'FROM',
      badge: hasJoin ? 'Load & Join Tables' : 'Load Source Table',
      title: hasJoin ? 'Combine tables in FROM / JOIN' : 'Read rows from source table',
      explanation: hasJoin
        ? `SQL starts by reading and matching rows across ${fromExpr}, producing ${fromData.rows.length} combined row(s).`
        : `SQL always starts at FROM — loading all ${fromData.rows.length} row(s) from "${fromExpr}" before any filtering.`,
      sqlSnippet: `FROM ${fromExpr}`,
      mode: 'table',
      columns: fromData.columns,
      rows: fromData.rows.map((r) => ({ data: r, status: 'neutral' })),
      keptCount: fromData.rows.length,
      droppedCount: 0,
    });

    // STEP: WHERE
    let activeWhereSql = '';
    if (whereExpr) {
      activeWhereSql = `WHERE ${whereExpr}`;
      const tagged = execToRows(
        db,
        `SELECT *, CASE WHEN (${whereExpr}) THEN 1 ELSE 0 END AS __kept_flag__ FROM ${fromExpr}`
      );
      const cols = tagged.columns.filter((c) => c !== '__kept_flag__');
      let kept = 0;
      let dropped = 0;
      const annotatedRows = tagged.rows.map((r) => {
        const isKept = r.__kept_flag__ === 1;
        if (isKept) kept++;
        else dropped++;
        const clean = {};
        cols.forEach((c) => {
          clean[c] = r[c];
        });
        return {
          data: clean,
          status: isKept ? 'kept' : 'dropped',
          note: isKept ? 'Matches WHERE' : 'Filtered out',
        };
      });

      steps.push({
        id: 'step-where',
        clause: 'WHERE',
        badge: 'Filter Rows',
        title: `Keep rows matching: ${whereExpr}`,
        explanation: `WHERE checks every row against "${whereExpr}". ${kept} row(s) passed and ${dropped} row(s) were dropped (NULL comparisons never evaluate to TRUE).`,
        sqlSnippet: `WHERE ${whereExpr}`,
        mode: 'table',
        columns: cols,
        rows: annotatedRows,
        keptCount: kept,
        droppedCount: dropped,
      });
    }

    // STEP: GROUP BY
    if (groupExpr) {
      const groupCols = splitTopLevelComma(groupExpr);
      const preGroup = execToRows(db, `SELECT * FROM ${fromExpr} ${activeWhereSql}`);
      const bucketsMap = new Map();

      for (const r of preGroup.rows) {
        const keyParts = groupCols.map((gc) => {
          const cleanName = gc.includes('.') ? gc.split('.').pop() : gc;
          const val = r[cleanName] !== undefined ? r[cleanName] : r[gc];
          return `${cleanName} = ${val === null || val === undefined ? 'NULL' : val}`;
        });
        const bucketKey = keyParts.join(' | ');
        if (!bucketsMap.has(bucketKey)) {
          bucketsMap.set(bucketKey, []);
        }
        bucketsMap.get(bucketKey).push(r);
      }

      const buckets = Array.from(bucketsMap.entries()).map(([label, items]) => ({
        label,
        rows: items,
        status: 'kept',
      }));

      steps.push({
        id: 'step-groupby',
        clause: 'GROUP BY',
        badge: 'Form Group Buckets',
        title: `Group rows by ${groupExpr}`,
        explanation: `GROUP BY collapses ${preGroup.rows.length} row(s) into ${buckets.length} bucket(s) sharing the same ${groupExpr}.`,
        sqlSnippet: `GROUP BY ${groupExpr}`,
        mode: 'groups',
        columns: preGroup.columns,
        buckets,
        keptCount: buckets.length,
        droppedCount: 0,
      });
    }

    // STEP: HAVING
    let activeHavingSql = '';
    if (havingExpr && groupExpr) {
      activeHavingSql = `HAVING ${havingExpr}`;
      const groupCols = splitTopLevelComma(groupExpr);
      const taggedGroups = execToRows(
        db,
        `SELECT ${groupCols.join(', ')}, COUNT(*) AS __row_count__, CASE WHEN (${havingExpr}) THEN 1 ELSE 0 END AS __kept_flag__ FROM ${fromExpr} ${activeWhereSql} GROUP BY ${groupExpr}`
      );
      const displayCols = taggedGroups.columns.filter((c) => c !== '__kept_flag__');
      let kept = 0;
      let dropped = 0;
      const annotated = taggedGroups.rows.map((r) => {
        const isKept = r.__kept_flag__ === 1;
        if (isKept) kept++;
        else dropped++;
        const clean = {};
        displayCols.forEach((c) => {
          clean[c === '__row_count__' ? 'rows_in_group' : c] = r[c];
        });
        return {
          data: clean,
          status: isKept ? 'kept' : 'dropped',
          note: isKept ? 'Group passes HAVING' : 'Group dropped',
        };
      });

      steps.push({
        id: 'step-having',
        clause: 'HAVING',
        badge: 'Filter Groups',
        title: `Keep group buckets matching: ${havingExpr}`,
        explanation: `HAVING runs AFTER GROUP BY to filter whole group buckets. ${kept} group(s) survived and ${dropped} group(s) were removed.`,
        sqlSnippet: `HAVING ${havingExpr}`,
        mode: 'table',
        columns: displayCols.map((c) => (c === '__row_count__' ? 'rows_in_group' : c)),
        rows: annotated,
        keptCount: kept,
        droppedCount: dropped,
      });
    }

    // STEP: SELECT
    const groupSql = groupExpr ? `GROUP BY ${groupExpr}` : '';
    const selectRes = execToRows(
      db,
      `SELECT ${selectRaw} FROM ${fromExpr} ${activeWhereSql} ${groupSql} ${activeHavingSql}`
    );
    steps.push({
      id: 'step-select',
      clause: hasDistinct ? 'SELECT DISTINCT' : 'SELECT',
      badge: hasDistinct ? 'Pick Columns & Deduplicate' : 'Pick & Compute Columns',
      title: hasDistinct
        ? 'Select columns and remove duplicate rows'
        : 'Project final columns & aliases',
      explanation: hasDistinct
        ? `SELECT picks (${selectRes.columns.join(', ')}), then DISTINCT removes duplicate rows, leaving ${selectRes.rows.length} unique row(s).`
        : `SELECT picks only (${selectRes.columns.join(', ')}) and computes expressions/aliases across ${selectRes.rows.length} row(s).`,
      sqlSnippet: `SELECT ${selectRaw}`,
      mode: 'table',
      columns: selectRes.columns,
      rows: selectRes.rows.map((r) => ({ data: r, status: 'kept' })),
      keptCount: selectRes.rows.length,
      droppedCount: 0,
    });

    // STEP: ORDER BY
    if (orderExpr) {
      const orderRes = execToRows(
        db,
        `SELECT ${selectRaw} FROM ${fromExpr} ${activeWhereSql} ${groupSql} ${activeHavingSql} ORDER BY ${orderExpr}`
      );
      steps.push({
        id: 'step-orderby',
        clause: 'ORDER BY',
        badge: 'Sort Rows',
        title: `Sort output by ${orderExpr}`,
        explanation: `ORDER BY sorts the ${orderRes.rows.length} projected row(s) by "${orderExpr}". Because ORDER BY runs after SELECT, aliases work here.`,
        sqlSnippet: `ORDER BY ${orderExpr}`,
        mode: 'table',
        columns: orderRes.columns,
        rows: orderRes.rows.map((r, idx) => ({
          data: r,
          status: 'neutral',
          note: `#${idx + 1}`,
        })),
        keptCount: orderRes.rows.length,
        droppedCount: 0,
      });
    }

    // STEP: LIMIT
    if (limitExpr) {
      const orderSql = orderExpr ? `ORDER BY ${orderExpr}` : '';
      const preLimit = execToRows(
        db,
        `SELECT ${selectRaw} FROM ${fromExpr} ${activeWhereSql} ${groupSql} ${activeHavingSql} ${orderSql}`
      );
      const limitNum = parseInt(limitExpr, 10);
      const offsetNum = offsetExpr ? parseInt(offsetExpr, 10) : 0;

      const annotated = preLimit.rows.map((r, idx) => {
        const inWindow =
          !Number.isNaN(limitNum) && idx >= offsetNum && idx < offsetNum + limitNum;
        return {
          data: r,
          status: inWindow ? 'kept' : 'dropped',
          note: inWindow ? 'Within LIMIT' : 'Sliced off',
        };
      });

      const keptCount = annotated.filter((x) => x.status === 'kept').length;
      steps.push({
        id: 'step-limit',
        clause: 'LIMIT',
        badge: 'Cap Output Rows',
        title: `Return at most ${limitExpr} row(s)`,
        explanation: `LIMIT runs last, keeping ${keptCount} row(s) and slicing off ${annotated.length - keptCount} row(s).`,
        sqlSnippet: `LIMIT ${limitExpr}${offsetExpr ? ` OFFSET ${offsetExpr}` : ''}`,
        mode: 'table',
        columns: preLimit.columns,
        rows: annotated,
        keptCount,
        droppedCount: annotated.length - keptCount,
      });
    }

    // FINAL OUTPUT STEP (Always at the end — clean final returned table)
    steps.push({
      id: 'step-output',
      clause: 'OUTPUT',
      badge: 'Final Output',
      title: `Final Query Output (${finalRes.rows.length} row(s))`,
      explanation: `Execution complete. This is the exact clean table returned by your SQL query.`,
      sqlSnippet: targetSql,
      mode: 'table',
      columns: finalRes.columns,
      rows: finalRes.rows.map((r) => ({ data: r, status: 'neutral' })),
      keptCount: finalRes.rows.length,
      droppedCount: 0,
    });

    return {
      ok: true,
      finalResult: finalRes,
      steps,
    };
  } catch (err) {
    return {
      ok: false,
      error: err?.message || 'SQL execution error.',
    };
  } finally {
    if (db) db.close();
  }
}
