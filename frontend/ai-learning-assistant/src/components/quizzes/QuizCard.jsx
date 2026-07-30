import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Play, BarChart2, Trash2, Award } from 'lucide-react';
import moment from 'moment';

const C = { cyan: '#00D4FF', gold: '#FFB800', white: '#EEF5FF', muted: '#6B90A8', border: '#0E2035' };

const QuizCard = ({ quiz, onDelete }) => {
  const [hovered, setHovered] = useState(false);
  const attempted = quiz?.userAnswers?.length > 0;

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        position: 'relative', borderRadius: '14px', padding: '18px',
        background: hovered ? 'rgba(12,21,36,0.95)' : 'rgba(8,14,26,0.8)',
        border: `1px solid ${hovered ? 'rgba(0,212,255,0.2)' : C.border}`,
        boxShadow: hovered ? '0 6px 24px rgba(0,212,255,0.08)' : 'none',
        transition: 'all 0.2s ease',
        transform: hovered ? 'translateY(-2px)' : 'translateY(0)',
        display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
      }}
    >
      {/* Delete button */}
      <button
        onClick={e => { e.stopPropagation(); onDelete(quiz); }}
        style={{
          position: 'absolute', top: '10px', right: '10px',
          width: '28px', height: '28px', borderRadius: '7px',
          background: 'transparent', border: '1px solid transparent',
          color: C.muted, cursor: 'pointer',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          opacity: hovered ? 1 : 0, transition: 'all 0.2s ease',
        }}
        onMouseEnter={e => { e.currentTarget.style.color = '#FF6B6B'; e.currentTarget.style.background = 'rgba(255,107,107,0.1)'; e.currentTarget.style.borderColor = 'rgba(255,107,107,0.2)'; }}
        onMouseLeave={e => { e.currentTarget.style.color = C.muted; e.currentTarget.style.background = 'transparent'; e.currentTarget.style.borderColor = 'transparent'; }}
      >
        <Trash2 style={{ width: '13px', height: '13px' }} strokeWidth={2} />
      </button>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {/* Score badge */}
        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: '5px',
          padding: '3px 10px', borderRadius: '8px',
          background: 'rgba(255,184,0,0.08)', border: '1px solid rgba(255,184,0,0.2)',
          width: 'fit-content',
        }}>
          <Award style={{ width: '12px', height: '12px', color: C.gold }} strokeWidth={2.5} />
          <span style={{ fontSize: '11px', fontWeight: 700, color: C.gold }}>Score: {quiz?.score ?? 0}</span>
        </div>

        <div>
          <h3 style={{
            fontSize: '13.5px', fontWeight: 700, color: C.white,
            margin: '0 0 4px', lineHeight: 1.4,
            overflow: 'hidden', display: '-webkit-box',
            WebkitLineClamp: 2, WebkitBoxOrient: 'vertical',
          }} title={quiz.title}>
            {quiz.title || `Quiz — ${moment(quiz.createdAt).format('MMM D, YYYY')}`}
          </h3>
          <p style={{ fontSize: '10px', fontWeight: 700, color: C.muted, margin: 0, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
            Created {moment(quiz.createdAt).format('MMM D, YYYY')}
          </p>
        </div>

        <div style={{
          padding: '4px 10px', display: 'inline-block', borderRadius: '7px', width: 'fit-content',
          background: 'rgba(14,32,53,0.8)', border: `1px solid ${C.border}`,
        }}>
          <span style={{ fontSize: '12px', fontWeight: 700, color: C.white }}>
            {quiz.questions.length} {quiz.questions.length === 1 ? 'Question' : 'Questions'}
          </span>
        </div>
      </div>

      {/* Action button */}
      <div style={{ marginTop: '16px', paddingTop: '14px', borderTop: `1px solid ${C.border}` }}>
        {attempted ? (
          <Link to={`/quizzes/${quiz._id}/results`} style={{ textDecoration: 'none' }}>
            <button style={{
              width: '100%', height: '38px',
              background: 'rgba(8,14,26,0.8)', border: `1px solid ${C.border}`,
              borderRadius: '9px', color: C.muted, fontSize: '12.5px', fontWeight: 700,
              cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px',
              transition: 'all 0.2s ease',
            }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(0,212,255,0.3)'; e.currentTarget.style.color = C.white; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = C.border; e.currentTarget.style.color = C.muted; }}
            >
              <BarChart2 style={{ width: '14px', height: '14px' }} strokeWidth={2.5} />
              View Results
            </button>
          </Link>
        ) : (
          <Link to={`/quizzes/${quiz._id}`} style={{ textDecoration: 'none' }}>
            <button style={{
              width: '100%', height: '38px',
              background: 'linear-gradient(135deg, #00D4FF, #0099cc)',
              border: 'none', borderRadius: '9px',
              color: '#fff', fontSize: '12.5px', fontWeight: 700,
              cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px',
              boxShadow: '0 0 16px rgba(0,212,255,0.2)',
              transition: 'all 0.2s ease',
            }}>
              <Play style={{ width: '13px', height: '13px' }} strokeWidth={2.5} />
              Start Quiz
            </button>
          </Link>
        )}
      </div>
    </div>
  );
};

export default QuizCard;
