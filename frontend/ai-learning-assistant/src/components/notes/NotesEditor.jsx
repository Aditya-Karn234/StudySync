import React, { useState, useEffect, useRef, useCallback } from 'react';
import { NotebookPen, CheckCircle, Loader } from 'lucide-react';
import noteService from '../../services/noteService';

const C = { cyan: '#00D4FF', white: '#EEF5FF', muted: '#6B90A8', border: '#0E2035' };

const AUTOSAVE_DELAY = 1500; // ms

const NotesEditor = ({ documentId }) => {
  const [content, setContent] = useState('');
  const [status, setStatus] = useState('idle'); // 'idle' | 'saving' | 'saved'
  const [loading, setLoading] = useState(true);
  const saveTimer = useRef(null);

  useEffect(() => {
    noteService.getNote(documentId)
      .then(note => setContent(note?.content || ''))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [documentId]);

  const triggerSave = useCallback((value) => {
    setStatus('saving');
    clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(async () => {
      try {
        await noteService.saveNote(documentId, value);
        setStatus('saved');
        // Reset to idle after 2s
        setTimeout(() => setStatus('idle'), 2000);
      } catch {
        setStatus('idle');
      }
    }, AUTOSAVE_DELAY);
  }, [documentId]);

  const handleChange = (e) => {
    setContent(e.target.value);
    triggerSave(e.target.value);
  };

  const statusEl = status === 'saving'
    ? <span style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '11px', color: C.muted }}>
        <Loader style={{ width: '12px', height: '12px', animation: 'spin 1s linear infinite' }} strokeWidth={2} />
        Saving...
      </span>
    : status === 'saved'
    ? <span style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '11px', color: '#4ade80' }}>
        <CheckCircle style={{ width: '12px', height: '12px' }} strokeWidth={2} />
        Saved
      </span>
    : null;

  return (
    <div style={{
      background: 'rgba(8,14,26,0.9)', border: `1px solid ${C.border}`,
      borderRadius: '16px', overflow: 'hidden',
      backdropFilter: 'blur(12px)',
      display: 'flex', flexDirection: 'column',
      minHeight: '60vh',
    }}>
      {/* Header */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '14px 20px',
        borderBottom: `1px solid ${C.border}`,
        background: 'rgba(4,8,15,0.6)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div style={{
            width: '28px', height: '28px', borderRadius: '8px',
            background: 'linear-gradient(135deg, rgba(255,184,0,0.15), rgba(255,184,0,0.05))',
            border: '1px solid rgba(255,184,0,0.2)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <NotebookPen style={{ width: '14px', height: '14px', color: '#FFB800' }} strokeWidth={2} />
          </div>
          <span style={{ fontSize: '13px', fontWeight: 700, color: C.white, fontFamily: '"Roboto Mono", monospace' }}>
            My Notes
          </span>
        </div>
        {statusEl}
      </div>

      {/* Textarea */}
      <div style={{ flex: 1, padding: '20px' }}>
        {loading ? (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '200px' }}>
            <Loader style={{ width: '20px', height: '20px', color: C.muted, animation: 'spin 1s linear infinite' }} strokeWidth={2} />
          </div>
        ) : (
          <textarea
            value={content}
            onChange={handleChange}
            placeholder="Write your notes here... they save automatically."
            style={{
              width: '100%', minHeight: '50vh',
              background: 'transparent',
              border: 'none', outline: 'none', resize: 'none',
              color: C.white, fontSize: '14px', lineHeight: 1.75,
              fontFamily: 'inherit',
              caretColor: C.cyan,
              boxSizing: 'border-box',
            }}
          />
        )}
      </div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
};

export default NotesEditor;
