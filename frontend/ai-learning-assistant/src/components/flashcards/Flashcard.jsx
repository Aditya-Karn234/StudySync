import { useState } from "react";
import { Star, RotateCcw } from "lucide-react";

const C = { cyan: '#00D4FF', violet: '#9B5DE5', gold: '#FFB800', white: '#EEF5FF', muted: '#6B90A8', border: '#0E2035' };

const Flashcard = ({ flashcard, onToggleStar }) => {
  const [isFlipped, setIsFlipped] = useState(false);

  return (
    <div style={{ position: 'relative', width: '100%', height: '280px', perspective: '1000px' }}>
      <div
        onClick={() => setIsFlipped(!isFlipped)}
        style={{
          position: 'relative', width: '100%', height: '100%',
          transformStyle: 'preserve-3d', cursor: 'pointer',
          transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
          transition: 'transform 0.5s ease',
        }}
      >
        {/* Front — Question */}
        <div style={{
          position: 'absolute', inset: 0,
          background: 'rgba(8,14,26,0.95)',
          border: `1px solid ${C.border}`,
          borderRadius: '16px', padding: '24px',
          display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
          backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden',
          backdropFilter: 'blur(12px)',
          boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
        }}>
          {/* Top row */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{
              padding: '3px 10px', borderRadius: '7px',
              background: 'rgba(14,32,53,0.8)', border: `1px solid ${C.border}`,
              fontSize: '10px', fontWeight: 700, color: C.muted,
              textTransform: 'uppercase', letterSpacing: '0.5px',
            }}>
              {flashcard?.difficulty || 'Medium'}
            </div>
            <button
              onClick={e => { e.stopPropagation(); onToggleStar(flashcard._id); }}
              style={{
                width: '34px', height: '34px', borderRadius: '9px',
                border: '1px solid transparent',
                background: flashcard.isStarred ? 'linear-gradient(135deg, rgba(255,184,0,0.2), rgba(255,184,0,0.1))' : 'rgba(14,32,53,0.6)',
                borderColor: flashcard.isStarred ? 'rgba(255,184,0,0.3)' : C.border,
                color: flashcard.isStarred ? C.gold : C.muted,
                cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                transition: 'all 0.2s ease',
              }}
            >
              <Star style={{ width: '14px', height: '14px' }} strokeWidth={2} fill={flashcard.isStarred ? 'currentColor' : 'none'} />
            </button>
          </div>

          {/* Question */}
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px 0' }}>
            <p style={{ fontSize: '16px', fontWeight: 600, color: C.white, textAlign: 'center', lineHeight: 1.6, margin: 0 }}>
              {flashcard.question}
            </p>
          </div>

          {/* Hint */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
            <RotateCcw style={{ width: '12px', height: '12px', color: C.muted }} strokeWidth={2} />
            <span style={{ fontSize: '11px', color: C.muted, fontWeight: 500 }}>Click to reveal answer</span>
          </div>
        </div>

        {/* Back — Answer */}
        <div style={{
          position: 'absolute', inset: 0,
          background: 'linear-gradient(135deg, rgba(0,212,255,0.12), rgba(155,93,229,0.1))',
          border: '1px solid rgba(0,212,255,0.25)',
          borderRadius: '16px', padding: '24px',
          display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
          backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden',
          transform: 'rotateY(180deg)',
          backdropFilter: 'blur(12px)',
          boxShadow: '0 8px 32px rgba(0,212,255,0.08)',
        }}>
          {/* Top row */}
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button
              onClick={e => { e.stopPropagation(); onToggleStar(flashcard._id); }}
              style={{
                width: '34px', height: '34px', borderRadius: '9px',
                border: '1px solid rgba(0,212,255,0.2)',
                background: flashcard.isStarred ? 'rgba(255,184,0,0.15)' : 'rgba(0,212,255,0.08)',
                borderColor: flashcard.isStarred ? 'rgba(255,184,0,0.3)' : 'rgba(0,212,255,0.2)',
                color: flashcard.isStarred ? C.gold : 'rgba(0,212,255,0.6)',
                cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                transition: 'all 0.2s ease',
              }}
            >
              <Star style={{ width: '14px', height: '14px' }} strokeWidth={2} fill={flashcard.isStarred ? 'currentColor' : 'none'} />
            </button>
          </div>

          {/* Answer */}
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px 0' }}>
            <p style={{ fontSize: '14.5px', color: C.white, textAlign: 'center', lineHeight: 1.7, margin: 0 }}>
              {flashcard.answer}
            </p>
          </div>

          {/* Hint */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
            <RotateCcw style={{ width: '12px', height: '12px', color: 'rgba(0,212,255,0.5)' }} strokeWidth={2} />
            <span style={{ fontSize: '11px', color: 'rgba(0,212,255,0.5)', fontWeight: 500 }}>Click to see question</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Flashcard;
