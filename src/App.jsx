import React, { useEffect, useRef, useState } from 'react';
import {
  Database,
  BookOpen,
  Terminal,
  Sun,
  Moon,
  Layers,
  PanelLeftClose,
  PanelLeftOpen,
  BookOpenCheck,
  Minimize2,
  ChevronLeft,
  ChevronRight,
  FileText,
} from 'lucide-react';
import CheatSheetButton from './components/CheatSheetButton.jsx';
import { ROADMAP_TOPICS } from './data/roadmap.js';
import LessonPanel from './components/LessonPanel.jsx';
import StepVisualizer from './components/StepVisualizer.jsx';
import SchemaExplorer from './components/SchemaExplorer.jsx';
import Topic1Visual from './components/Topic1Visual.jsx';

const SANDBOX_PRESETS = [
  {
    label: 'Filter + Sort Orders',
    sql: "SELECT order_id, customer_id, amount, status\nFROM orders\nWHERE status = 'COMPLETED'\nORDER BY amount DESC\nLIMIT 3;",
  },
  {
    label: 'Group & Having',
    sql: "SELECT c.tier, COUNT(o.order_id) AS total_orders, SUM(o.amount) AS revenue\nFROM customers c\nJOIN orders o ON c.customer_id = o.customer_id\nWHERE o.status = 'COMPLETED'\nGROUP BY c.tier\nHAVING SUM(o.amount) > 200\nORDER BY revenue DESC;",
  },
  {
    label: 'Custom Table + Query',
    sql: "CREATE TEMP TABLE temp_logs (id INT, env TEXT, latency_ms INT);\nINSERT INTO temp_logs VALUES (1, 'prod', 42), (2, 'dev', 120), (3, 'prod', 18);\nSELECT id, env, latency_ms\nFROM temp_logs\nWHERE env = 'prod'\nORDER BY latency_ms ASC;",
  },
];

function getInitialTopicId() {
  const raw = new URLSearchParams(window.location.search).get('topic');
  const parsed = Number(raw);
  return ROADMAP_TOPICS.some((t) => t.id === parsed) ? parsed : 1;
}

export default function App() {
  const [activeTab, setActiveTab] = useState('learn'); // 'learn' | 'database' | 'sandbox'
  const [activeTopicId, setActiveTopicId] = useState(getInitialTopicId);
  const [audienceMode, setAudienceMode] = useState('beginner'); // 'beginner' | 'interview'
  const [theme, setTheme] = useState('light');
  const [visualizerSql, setVisualizerSql] = useState(() => {
    const initial = ROADMAP_TOPICS.find((t) => t.id === getInitialTopicId());
    return initial?.examples?.[0]?.sql || 'SELECT * FROM customers;';
  });

  // Layout controls: collapsible topics sidebar, adjustable split pane, immersive reader mode
  const [showTopics, setShowTopics] = useState(true);
  const [immersiveMode, setImmersiveMode] = useState(false);
  const [leftPercent, setLeftPercent] = useState(40);
  const [isDragging, setIsDragging] = useState(false);
  const workspaceRef = useRef(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  // Keep ?topic=N synced in the URL so every topic page can be linked directly
  useEffect(() => {
    const url = new URL(window.location.href);
    url.searchParams.set('topic', String(activeTopicId));
    window.history.replaceState({}, '', url);
  }, [activeTopicId]);

  // Allow Esc key to exit Immersive Reader Mode
  useEffect(() => {
    if (!immersiveMode) return undefined;
    function onKeyDown(e) {
      if (e.key === 'Escape') setImmersiveMode(false);
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [immersiveMode]);

  // Smooth pointer drag for resizable sections
  useEffect(() => {
    if (!isDragging) return undefined;

    function onPointerMove(e) {
      if (!workspaceRef.current) return;
      const rect = workspaceRef.current.getBoundingClientRect();
      if (rect.width <= 0) return;
      const pct = ((e.clientX - rect.left) / rect.width) * 100;
      setLeftPercent(Math.min(68, Math.max(24, pct)));
    }

    function onPointerUp() {
      setIsDragging(false);
    }

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
    };
  }, [isDragging]);

  const activeTopic = ROADMAP_TOPICS.find((t) => t.id === activeTopicId) || ROADMAP_TOPICS[0];

  function handleSelectTopic(topic) {
    setActiveTopicId(topic.id);
    if (topic.examples?.[0]?.sql) {
      setVisualizerSql(topic.examples[0].sql);
    }
  }

  // Immersive Reader Mode (Full-focused distraction-free reading)
  if (immersiveMode) {
    return (
      <div>
        <header className="focus-topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span className="badge badge-primary">Immersive Reader</span>
            <span style={{ fontSize: 13, color: 'var(--text-muted)', fontWeight: 500 }}>
              Topic {activeTopic.id} of {ROADMAP_TOPICS.length}: {activeTopic.shortTitle}
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <button
              type="button"
              className="btn"
              disabled={activeTopicId <= 1}
              onClick={() => setActiveTopicId((id) => Math.max(1, id - 1))}
            >
              <ChevronLeft size={14} /> Prev
            </button>
            <button
              type="button"
              className="btn"
              disabled={activeTopicId >= ROADMAP_TOPICS.length}
              onClick={() => setActiveTopicId((id) => Math.min(ROADMAP_TOPICS.length, id + 1))}
            >
              Next <ChevronRight size={14} />
            </button>

            <div className="pill-toggle">
              <button
                type="button"
                className={audienceMode === 'beginner' ? 'active' : ''}
                onClick={() => setAudienceMode('beginner')}
              >
                Beginner
              </button>
              <button
                type="button"
                className={audienceMode === 'interview' ? 'active' : ''}
                onClick={() => setAudienceMode('interview')}
              >
                DE Interview
              </button>
            </div>

            <CheatSheetButton topic={activeTopic} />

            <button
              type="button"
              className="icon-btn"
              onClick={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
              aria-label="Toggle color theme"
            >
              {theme === 'light' ? <Moon size={15} /> : <Sun size={15} />}
            </button>

            <button
              type="button"
              className="btn btn-primary"
              onClick={() => setImmersiveMode(false)}
              title="Exit Immersive Reader (Esc)"
            >
              <Minimize2 size={14} /> Exit Focus
            </button>
          </div>
        </header>

        <main className="main-content">
          <div className="focus-reader-container">
            <LessonPanel
              topic={activeTopic}
              audienceMode={audienceMode}
              onLoadQuery={(sql) => {
                setVisualizerSql(sql);
                setImmersiveMode(false);
              }}
            />
          </div>
        </main>
      </div>
    );
  }

  const sidebarVisible = activeTab === 'learn' && showTopics;

  return (
    <div>
      {/* Top Bar */}
      <header className="topbar">
        <div className="brand">
          {activeTab === 'learn' && (
            <button
              type="button"
              className="icon-btn"
              onClick={() => setShowTopics((v) => !v)}
              title={showTopics ? 'Hide Topics Sidebar' : 'Show Topics Sidebar'}
              aria-label={showTopics ? 'Hide Topics Sidebar' : 'Show Topics Sidebar'}
            >
              {showTopics ? <PanelLeftClose size={16} /> : <PanelLeftOpen size={16} />}
            </button>
          )}
          <div className="brand-mark">
            <Layers size={16} />
          </div>
          <div>
            <div className="brand-title">DE SQL Studio</div>
            <div className="brand-sub">Visual Roadmap for Data Engineering</div>
          </div>
        </div>

        <nav className="nav-tabs" aria-label="Primary views">
          <button
            type="button"
            className={`nav-tab ${activeTab === 'learn' ? 'active' : ''}`}
            onClick={() => setActiveTab('learn')}
          >
            <BookOpen size={14} /> Learn & Visualize
          </button>
          <button
            type="button"
            className={`nav-tab ${activeTab === 'database' ? 'active' : ''}`}
            onClick={() => setActiveTab('database')}
          >
            <Database size={14} /> Mini Warehouse DB
          </button>
          <button
            type="button"
            className={`nav-tab ${activeTab === 'sandbox' ? 'active' : ''}`}
            onClick={() => setActiveTab('sandbox')}
          >
            <Terminal size={14} /> SQL Sandbox
          </button>
        </nav>

        <div className="topbar-actions">
          {activeTab === 'learn' && <CheatSheetButton topic={activeTopic} />}

          {activeTab === 'learn' && (
            <button
              type="button"
              className="btn"
              onClick={() => setImmersiveMode(true)}
              title="Open distraction-free Immersive Reader Mode"
            >
              <BookOpenCheck size={14} /> Focus Reader
            </button>
          )}

          <div className="pill-toggle" title="Adapt explanations to your level">
            <button
              type="button"
              className={audienceMode === 'beginner' ? 'active' : ''}
              onClick={() => setAudienceMode('beginner')}
            >
              Beginner
            </button>
            <button
              type="button"
              className={audienceMode === 'interview' ? 'active' : ''}
              onClick={() => setAudienceMode('interview')}
            >
              DE Interview
            </button>
          </div>

          <button
            type="button"
            className="icon-btn"
            onClick={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
            aria-label="Toggle color theme"
            title="Toggle Light / Dark theme"
          >
            {theme === 'light' ? <Moon size={15} /> : <Sun size={15} />}
          </button>
        </div>
      </header>

      {/* Main Shell */}
      <div className={`app-shell ${!sidebarVisible ? 'no-sidebar' : ''}`}>
        {sidebarVisible && (
          <aside className="sidebar">
            <div className="sidebar-heading">
              <span>DE SQL Roadmap</span>
              <span>
                Topic {activeTopicId}/{ROADMAP_TOPICS.length}
              </span>
            </div>
            {ROADMAP_TOPICS.map((topic) => (
              <div key={topic.id} className="topic-row">
                <button
                  type="button"
                  className={`topic-item ${topic.id === activeTopicId ? 'active' : ''}`}
                  onClick={() => handleSelectTopic(topic)}
                >
                  <span className="topic-num">{topic.id}</span>
                  <span className="topic-meta">
                    <span className="topic-name">{topic.shortTitle}</span>
                    <span className="topic-status">{topic.stepLabel}</span>
                  </span>
                </button>
                {topic.cheatSheet && (
                  <a
                    className="topic-sheet-link"
                    href={`./${topic.cheatSheet}`}
                    title={`Open Topic ${topic.id} A4 Cheat Sheet`}
                    aria-label={`Open Topic ${topic.id} A4 Cheat Sheet`}
                  >
                    <FileText size={13} />
                  </a>
                )}
              </div>
            ))}
          </aside>
        )}

        <main className="main-content">
          {activeTab === 'learn' && (
            <div className="workspace-grid" ref={workspaceRef}>
              <div className="split-pane-left" style={{ width: `${leftPercent}%` }}>
                <LessonPanel
                  topic={activeTopic}
                  audienceMode={audienceMode}
                  onLoadQuery={(sql) => setVisualizerSql(sql)}
                />
              </div>

              <div
                className={`split-resizer ${isDragging ? 'dragging' : ''}`}
                onPointerDown={() => setIsDragging(true)}
                onDoubleClick={() => setLeftPercent(40)}
                title="Drag to resize sections (double-click to reset)"
                role="separator"
                aria-orientation="vertical"
                aria-label="Resize lesson and visualizer sections"
              >
                <div className="split-resizer-line" />
              </div>

              <div className="split-pane-right">
                {activeTopic.visualMode === 'rdbms-explorer' ? (
                  <Topic1Visual />
                ) : (
                  <StepVisualizer
                    initialSql={visualizerSql}
                    title="Step-by-Step Query Visualizer"
                  />
                )}
              </div>
            </div>
          )}

          {activeTab === 'database' && <SchemaExplorer />}

          {activeTab === 'sandbox' && (
            <StepVisualizer
              initialSql={SANDBOX_PRESETS[0].sql}
              title="SQL Step-by-Step Sandbox (Custom & Built-in Queries)"
              presetQueries={SANDBOX_PRESETS}
              allowCustomHint
            />
          )}
        </main>
      </div>
    </div>
  );
}
