import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Star, ChevronLeft, ChevronRight } from 'lucide-react';
import flashcardService from '../../services/flashcardService';
import Flashcard from '../../components/flashcards/Flashcard';
import PageHeader from '../../components/common/PageHeader';
import Spinner from '../../components/common/Spinner';
import toast from 'react-hot-toast';

const C = {
  cyan: '#00D4FF', violet: '#9B5DE5', gold: '#FFB800',
  white: '#EEF5FF', muted: '#6B90A8', border: '#0E2035',
};

const StarredFlashcardsPage = () => {
  const [cards, setCards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [mounted, setMounted] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const fetchStarred = async () => {
      try {
        const response = await flashcardService.getAllFlashcardSets();
        const sets = response.data || [];
        const starred = sets.flatMap(set =>
          (set.cards || [])
            .filter(c => c.isStarred)
            .map(c => ({ ...c, setTitle: set.title || 'Untitled Set' }))
        );
        setCards(starred);
      } catch {
        toast.error('Failed to load starred flashcards.');
      } finally {
        setLoading(false);
        setTimeout(() => setMounted(true), 50);
      }
    };
    fetchStarred();
  }, []);

  const handleToggleStar = async (cardId) => {
    try {
      await flashcardService.toggleStar(cardId);
      setCards(prev => {
        const next = prev.filter(c => c._id !== cardId);
        if (currentIndex >= next.length && next.length > 0) {
          setCurrentIndex(next.length - 1);
        }
        return next;
      });
    } catch {
      toast.error('Failed to update star status.');
    }
  };

  if (loading) return <Spinner />;

  const currentCard = cards[currentIndex];

  return (
    <div style={{
      maxWidth: '640px', margin: '0 auto',
      opacity: mounted ? 1 : 0, transform: mounted ? 'translateY(0)' : 'translateY(12px)',
      transition: 'all 0.5s ease',
    }}>
      <div style={{ marginBottom: '20px' }}>
        <Link
          to="/flashcards"
          style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '13px', color: C.muted, textDecoration: 'none', transition: 'color 0.2s' }}
          onMouseEnter={e => e.currentTarget.style.color = C.white}
          onMouseLeave={e => e.currentTarget.style.color = C.muted}
        >
          <ArrowLeft size={14} strokeWidth={2} />
          All Flashcard Sets
        </Link>
      </div>

      <PageHeader
        title="Starred Flashcards"
        subtitle={`${cards.length} starred card${cards.length !== 1 ? 's' : ''} across all sets`}
      />

      {cards.length === 0 ? (
        <div style={{
          textAlign: 'center', padding: '60px 20px',
          borderRadius: '16px', background: 'rgba(8,14,26,0.9)',
          border: `1px solid ${C.border}`,
        }}>
          <div style={{
            width: '64px', height: '64px', borderRadius: '16px', margin: '0 auto 16px',
            background: 'rgba(255,184,0,0.06)', border: '1px solid rgba(255,184,0,0.15)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <Star style={{ width: '28px', height: '28px', color: C.gold }} strokeWidth={1.5} />
          </div>
          <p style={{ color: C.white, fontSize: '16px', fontWeight: 700, margin: '0 0 8px', fontFamily: '"Roboto Mono", monospace' }}>
            No starred cards yet
          </p>
          <p style={{ color: C.muted, fontSize: '13px', margin: 0 }}>
            Star cards while studying to add them here for quick review.
          </p>
          <Link
            to="/flashcards"
            style={{
              display: 'inline-block', marginTop: '20px',
              padding: '8px 20px', borderRadius: '10px',
              background: 'rgba(255,184,0,0.08)', border: '1px solid rgba(255,184,0,0.2)',
              color: C.gold, fontSize: '13px', fontWeight: 700, textDecoration: 'none',
            }}
          >
            Go to Flashcards →
          </Link>
        </div>
      ) : (
        <>
          <div style={{ textAlign: 'center', marginBottom: '12px' }}>
            <span style={{
              fontSize: '11px', fontWeight: 700, color: C.muted,
              textTransform: 'uppercase', letterSpacing: '0.6px',
            }}>
              {currentCard.setTitle}
            </span>
          </div>

          <Flashcard flashcard={currentCard} onToggleStar={handleToggleStar} />

          <div style={{
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            gap: '16px', marginTop: '24px',
          }}>
            <button
              onClick={() => setCurrentIndex(i => (i - 1 + cards.length) % cards.length)}
              disabled={cards.length <= 1}
              style={{
                display: 'flex', alignItems: 'center', gap: '6px',
                padding: '8px 18px', borderRadius: '10px',
                background: 'rgba(14,32,53,0.8)', border: `1px solid ${C.border}`,
                color: cards.length <= 1 ? C.muted : C.white,
                fontSize: '13px', fontWeight: 600,
                cursor: cards.length <= 1 ? 'not-allowed' : 'pointer',
                opacity: cards.length <= 1 ? 0.5 : 1, transition: 'all 0.2s ease',
              }}
            >
              <ChevronLeft size={15} strokeWidth={2} /> Prev
            </button>

            <span style={{
              fontSize: '13px', fontWeight: 700, color: C.muted,
              fontFamily: '"Roboto Mono", monospace',
            }}>
              {currentIndex + 1} / {cards.length}
            </span>

            <button
              onClick={() => setCurrentIndex(i => (i + 1) % cards.length)}
              disabled={cards.length <= 1}
              style={{
                display: 'flex', alignItems: 'center', gap: '6px',
                padding: '8px 18px', borderRadius: '10px',
                background: 'rgba(14,32,53,0.8)', border: `1px solid ${C.border}`,
                color: cards.length <= 1 ? C.muted : C.white,
                fontSize: '13px', fontWeight: 600,
                cursor: cards.length <= 1 ? 'not-allowed' : 'pointer',
                opacity: cards.length <= 1 ? 0.5 : 1, transition: 'all 0.2s ease',
              }}
            >
              Next <ChevronRight size={15} strokeWidth={2} />
            </button>
          </div>

          {cards.length > 1 && cards.length <= 15 && (
            <div style={{ display: 'flex', justifyContent: 'center', gap: '6px', marginTop: '16px' }}>
              {cards.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setCurrentIndex(i)}
                  style={{
                    width: i === currentIndex ? '20px' : '6px',
                    height: '6px', borderRadius: '3px',
                    background: i === currentIndex ? C.gold : 'rgba(107,144,168,0.3)',
                    border: 'none', cursor: 'pointer', padding: 0,
                    transition: 'all 0.3s ease',
                  }}
                />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default StarredFlashcardsPage;
