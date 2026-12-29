import React from 'react';
import { BookOpen, Code2, CheckSquare } from 'lucide-react';
import CheatSheetButton from './CheatSheetButton.jsx';

export default function LessonPanel({ topic, audienceMode, onLoadQuery }) {
  const totalTopics = 21;

  if (!topic.intro) {
    return (
      <div className="card">
        <span className="badge">{topic.stepLabel || 'Upcoming'}</span>
        <h2 className="lesson-title">
          Topic {topic.id}: {topic.title}
        </h2>
        <p className="lesson-text">{topic.summary}</p>

        {topic.subtopics?.length > 0 && (
          <div className="lesson-section">
            <div className="lesson-label">Subtopics Covered</div>
            <div className="subtopic-pills">
              {topic.subtopics.map((st) => (
                <span className="subtopic-pill" key={st}>
                  {st}
                </span>
              ))}
            </div>
          </div>
        )}

        <div className="callout">
          <strong>Coming up next:</strong> Once we reach Topic {topic.id}, this module will unlock
          with Step 1 (Intro), Step 2 (Syntax & 2 DE Examples), and Step 3 (8–10 cumulative
          interview practice questions).
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="card">
        <div className="card-header" style={{ flexWrap: 'wrap', gap: 8 }}>
          <span className="badge badge-primary">
            Topic {topic.id} of {totalTopics} · {topic.stepLabel}
          </span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
            <CheatSheetButton topic={topic} compact />
            <span className="badge">
              {audienceMode === 'beginner' ? 'Beginner View' : 'DE Interview View'}
            </span>
          </div>
        </div>

        <h2 className="lesson-title">{topic.title}</h2>

        {topic.subtopics?.length > 0 && (
          <div className="subtopic-pills">
            {topic.subtopics.map((st) => (
              <span className="subtopic-pill" key={st}>
                {st}
              </span>
            ))}
          </div>
        )}

        <div className="lesson-section">
          <div className="lesson-label">(a) What is this topic?</div>
          <p className="lesson-text">{topic.intro.whatIsIt}</p>
        </div>

        <div className="lesson-section">
          <div className="lesson-label">(b) What is its purpose?</div>
          <p className="lesson-text">{topic.intro.purpose}</p>
        </div>

        <div className="lesson-section">
          <div className="lesson-label">(c) How Data Engineers Use It Daily</div>
          <ul className="lesson-list">
            {topic.intro.deUsage.map((item, idx) => (
              <li key={idx}>{item}</li>
            ))}
          </ul>
        </div>

        {audienceMode === 'beginner' && topic.intro.beginnerAnalogy && (
          <div className="callout">
            <strong>Simple Analogy:</strong> {topic.intro.beginnerAnalogy}
          </div>
        )}

        {audienceMode === 'interview' && topic.intro.interviewTip && (
          <div className="callout">
            <strong>DE Interview Lens:</strong> {topic.intro.interviewTip}
          </div>
        )}
      </div>

      {topic.syntaxCards?.length > 0 && (
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">
              <Code2 size={15} /> Syntax Reference
            </h3>
          </div>
          {topic.syntaxCards.map((sc, i) => (
            <div key={i} className={i > 0 ? 'lesson-section' : ''}>
              <div className="lesson-label">{sc.title}</div>
              <pre className="sql-snippet-bar" style={{ marginTop: 4 }}>
                <code>{sc.syntax}</code>
              </pre>
              {sc.note && <p className="lesson-text" style={{ marginTop: 6 }}>{sc.note}</p>}
            </div>
          ))}
        </div>
      )}

      {topic.examples?.length > 0 && (
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">
              <BookOpen size={15} /> Data Engineering Examples
            </h3>
          </div>
          {topic.examples.map((ex, i) => (
            <div key={i} className={i > 0 ? 'lesson-section' : ''}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                <strong>{ex.title}</strong>
                {ex.visualizable !== false && (
                  <button
                    type="button"
                    className="btn"
                    style={{ fontSize: 12, padding: '4px 9px' }}
                    onClick={() => onLoadQuery(ex.sql)}
                  >
                    Visualize
                  </button>
                )}
              </div>
              <p className="lesson-text" style={{ marginTop: 4 }}>
                {ex.description}
              </p>
              <pre className="sql-snippet-bar">
                <code>{ex.sql}</code>
              </pre>
            </div>
          ))}
        </div>
      )}

      {topic.practice?.length > 0 && (
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">
              <CheckSquare size={15} /> Solved Interview Practice ({topic.practice.length})
            </h3>
          </div>
          {topic.practice.map((pr, i) => (
            <div key={i} className={i > 0 ? 'lesson-section' : ''}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                <strong>
                  Q{i + 1}: {pr.title}
                </strong>
                <span className="badge">{pr.difficulty}</span>
              </div>
              <p className="lesson-text" style={{ marginTop: 4 }}>
                {pr.prompt}
              </p>
              {pr.optimizedSql && (
                <div style={{ marginTop: 8 }}>
                  {topic.visualMode === 'rdbms-explorer' ? (
                    <pre className="sql-snippet-bar">
                      <code>{pr.optimizedSql}</code>
                    </pre>
                  ) : (
                    <button
                      type="button"
                      className="btn"
                      style={{ fontSize: 12, padding: '4px 9px' }}
                      onClick={() => onLoadQuery(pr.optimizedSql)}
                    >
                      Visualize Solution
                    </button>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
