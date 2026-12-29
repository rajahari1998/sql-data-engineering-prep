import React from 'react';
import { FileText } from 'lucide-react';

/** Opens a topic's 1-page A4 cheat sheet in a new tab, or displays a disabled placeholder. */
export default function CheatSheetButton({ topic, compact = false }) {
  const size = compact ? 13 : 14;
  const style = compact
    ? { fontSize: 12, padding: '4px 9px', gap: 5 }
    : { gap: 6 };

  if (topic?.cheatSheet) {
    return (
      <a
        className="btn"
        style={{ ...style, textDecoration: 'none' }}
        href={`./${topic.cheatSheet}`}
        title={`Open 1-page A4 Cheat Sheet for Topic ${topic.id}`}
      >
        <FileText size={size} /> Cheat Sheet
      </a>
    );
  }

  return (
    <button
      type="button"
      className="btn"
      disabled
      style={{ ...style, opacity: 0.55, cursor: 'not-allowed' }}
      title={`1-page A4 Cheat Sheet for Topic ${topic?.id ?? ''} coming soon`}
    >
      <FileText size={size} /> {compact ? 'Cheat Sheet Soon' : 'Cheat Sheet'}
    </button>
  );
}
