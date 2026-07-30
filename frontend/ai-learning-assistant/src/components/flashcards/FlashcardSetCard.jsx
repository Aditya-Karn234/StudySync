import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { BookOpen, Sparkles, TrendingUp } from "lucide-react";
import moment from "moment";

const FlashcardSetCard = ({ flashcardSet }) => {
  const navigate = useNavigate();
  const [hovered, setHovered] = useState(false);

  const handleStudyNow = () => navigate(`/documents/${flashcardSet.documentId._id}/flashcards`);

  const reviewedCount = flashcardSet.cards.filter(c => c.lastReviewed).length;
  const totalCards = flashcardSet.cards.length;
  const progressPercentage = totalCards > 0 ? Math.round((reviewedCount / totalCards) * 100) : 0;

  return (
    <div
      onClick={handleStudyNow}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        position: 'relative', borderRadius: '16px', padding: '22px',
        background: hovered ? 'rgba(12,21,36,0.95)' : 'rgba(8,14,26,0.9)',
        border: `1px solid ${hovered ? 'rgba(155,93,229,0.3)' : 'rgba(14,32,53,0.9)'}`,
        boxShadow: hovered ? '0 8px 32px rgba(155,93,229,0.1), 0 0 0 1px rgba(155,93,229,0.1)' : '0 2px 12px rgba(0,0,0,0.3)',
        cursor: 'pointer', display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
        transition: 'all 0.25s ease',
        transform: hovered ? 'translateY(-3px)' : 'translateY(0)',
        backdropFilter: 'blur(16px)', overflow: 'hidden',
      }}
    >
      {/* Top glow line */}
      <div style={{
        position: 'absolute', top: 0, left: 0, right: 0, height: '1px',
        background: hovered ? 'linear-gradient(90deg, transparent, rgba(155,93,229,0.5), transparent)' : 'transparent',
        transition: 'all 0.3s ease',
      }} />

      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '14px' }}>
          <div style={{
            width: '44px', height: '44px', borderRadius: '12px', flexShrink: 0,
            background: 'linear-gradient(135deg, rgba(155,93,229,0.15), rgba(0,212,255,0.1))',
            border: '1px solid rgba(155,93,229,0.25)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            transition: 'all 0.25s ease',
            transform: hovered ? 'scale(1.08)' : 'scale(1)',
            boxShadow: hovered ? '0 0 20px rgba(155,93,229,0.25)' : 'none',
          }}>
            <BookOpen style={{ width: '20px', height: '20px', color: '#9B5DE5' }} strokeWidth={2} />
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <h3 style={{
              fontSize: '14px', fontWeight: 700, color: '#EEF5FF',
              marginBottom: '4px', lineHeight: 1.4,
              overflow: 'hidden', display: '-webkit-box',
              WebkitLineClamp: 2, WebkitBoxOrient: 'vertical',
            }} title={flashcardSet?.documentId?.title}>
              {flashcardSet?.documentId?.title}
            </h3>
            <p style={{ fontSize: '11px', color: '#6B90A8', textTransform: 'uppercase', letterSpacing: '0.5px', fontWeight: 600 }}>
              Created {moment(flashcardSet.createdAt).fromNow()}
            </p>
          </div>
        </div>

        {/* Stats chips */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div style={{
            padding: '4px 12px', borderRadius: '8px',
            background: 'rgba(14,32,53,0.8)', border: '1px solid rgba(14,32,53,0.9)',
          }}>
            <span style={{ fontSize: '12px', fontWeight: 700, color: '#EEF5FF' }}>
              {totalCards} {totalCards === 1 ? 'Card' : 'Cards'}
            </span>
          </div>
          {reviewedCount > 0 && (
            <div style={{
              display: 'flex', alignItems: 'center', gap: '5px',
              padding: '4px 10px', borderRadius: '8px',
              background: 'rgba(255,184,0,0.08)', border: '1px solid rgba(255,184,0,0.2)',
            }}>
              <TrendingUp style={{ width: '12px', height: '12px', color: '#FFB800' }} strokeWidth={2.5} />
              <span style={{ fontSize: '12px', fontWeight: 700, color: '#FFB800' }}>{progressPercentage}%</span>
            </div>
          )}
        </div>

        {/* Progress bar */}
        {totalCards > 0 && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
              <span style={{ fontSize: '11px', color: '#6B90A8', fontWeight: 600 }}>Progress</span>
              <span style={{ fontSize: '11px', color: '#6B90A8' }}>{reviewedCount}/{totalCards} reviewed</span>
            </div>
            <div style={{ height: '5px', background: 'rgba(14,32,53,0.8)', borderRadius: '4px', overflow: 'hidden' }}>
              <div style={{
                height: '100%', borderRadius: '4px',
                background: 'linear-gradient(90deg, #9B5DE5, #00D4FF)',
                width: `${progressPercentage}%`,
                boxShadow: progressPercentage > 0 ? '0 0 8px rgba(155,93,229,0.4)' : 'none',
                transition: 'width 0.5s ease',
              }} />
            </div>
          </div>
        )}
      </div>

      {/* Study button */}
      <div style={{ marginTop: '18px', paddingTop: '16px', borderTop: '1px solid rgba(14,32,53,0.8)' }}>
        <button
          onClick={e => { e.stopPropagation(); handleStudyNow(); }}
          style={{
            width: '100%', height: '42px',
            background: hovered
              ? 'linear-gradient(135deg, #9B5DE5, #7c3aed)'
              : 'linear-gradient(135deg, rgba(155,93,229,0.12), rgba(155,93,229,0.06))',
            border: `1px solid ${hovered ? 'rgba(155,93,229,0.5)' : 'rgba(155,93,229,0.2)'}`,
            color: hovered ? '#fff' : '#9B5DE5',
            fontSize: '13px', fontWeight: 700, borderRadius: '10px',
            cursor: 'pointer', transition: 'all 0.25s ease',
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '7px',
            boxShadow: hovered ? '0 0 20px rgba(155,93,229,0.3)' : 'none',
          }}
        >
          <Sparkles style={{ width: '14px', height: '14px' }} strokeWidth={2.5} />
          Study Now
        </button>
      </div>
    </div>
  );
};

export default FlashcardSetCard;
