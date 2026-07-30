import React, { useState, useEffect } from "react";
import { Plus, ChevronLeft, ChevronRight, Trash2, ArrowLeft, Sparkles, Brain } from "lucide-react";
import toast from "react-hot-toast";
import moment from "moment";
import flashcardService from "../../services/flashcardService";
import aiService from "../../services/aiService";
import Spinner from "../common/Spinner";
import Modal from "../common/Modal";
import Flashcard from "./Flashcard";

const C = { cyan: '#00D4FF', violet: '#9B5DE5', white: '#EEF5FF', muted: '#6B90A8', border: '#0E2035' };

const spinStyle = { width: '14px', height: '14px', border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 0.7s linear infinite' };

const FlashcardManager = ({ documentId }) => {
  const [flashcardSets, setFlashcardSets] = useState([]);
  const [selectedSet, setSelectedSet] = useState(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [isGenerateModalOpen, setIsGenerateModalOpen] = useState(false);
  const [topic, setTopic] = useState('');
  const [cardCount, setCardCount] = useState(10);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [setToDelete, setSetToDelete] = useState(null);

  const fetchFlashcardSets = async () => {
    setLoading(true);
    try {
      const response = await flashcardService.getFlashcardsForDocument(documentId);
      setFlashcardSets(response.data);
    } catch (error) {
      toast.error("Failed to fetch flashcard sets.");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { if (documentId) fetchFlashcardSets(); }, [documentId]);

  const handleGenerateFlashcards = async (e) => {
    e.preventDefault();
    setGenerating(true);
    try {
      await aiService.generateFlashcards(documentId, { topic, count: cardCount });
      toast.success("Flashcards generated successfully!");
      setIsGenerateModalOpen(false);
      setTopic('');
      fetchFlashcardSets();
    } catch (error) {
      toast.error(error.message || "Failed to generate flashcards.");
    } finally {
      setGenerating(false);
    }
  };

  const handleNextCard = () => {
    if (selectedSet) {
      handleReview(currentCardIndex);
      setCurrentCardIndex(prev => (prev + 1) % selectedSet.cards.length);
    }
  };

  const handlePrevCard = () => {
    if (selectedSet) {
      handleReview(currentCardIndex);
      setCurrentCardIndex(prev => (prev - 1 + selectedSet.cards.length) % selectedSet.cards.length);
    }
  };

  const handleReview = async (index) => {
    const currentCard = selectedSet?.cards[currentCardIndex];
    if (!currentCard) return;
    try {
      await flashcardService.reviewFlashcard(currentCard._id, index);
    } catch {
      toast.error("Failed to review flashcard.");
    }
  };

  const handleToggleStar = async (cardId) => {
    try {
      await flashcardService.toggleStar(cardId);
      const updatedSets = flashcardSets.map(set => {
        if (set._id === selectedSet._id) {
          return { ...set, cards: set.cards.map(card => card._id === cardId ? { ...card, isStarred: !card.isStarred } : card) };
        }
        return set;
      });
      setFlashcardSets(updatedSets);
      setSelectedSet(updatedSets.find(set => set._id === selectedSet._id));
    } catch {
      toast.error("Failed to update star status.");
    }
  };

  const handleDeleteRequest = (e, set) => { e.stopPropagation(); setSetToDelete(set); setIsDeleteModalOpen(true); };

  const handleConfirmDelete = async () => {
    if (!setToDelete) return;
    setDeleting(true);
    try {
      await flashcardService.deleteFlashcardSet(setToDelete._id);
      toast.success("Flashcard set deleted successfully!");
      setIsDeleteModalOpen(false);
      setSetToDelete(null);
      fetchFlashcardSets();
    } catch (error) {
      toast.error(error.message || "Failed to delete flashcard set.");
    } finally {
      setDeleting(false);
    }
  };

  const genBtn = (
    <button
      onClick={() => setIsGenerateModalOpen(true)}
      style={{
        display: 'inline-flex', alignItems: 'center', gap: '7px',
        padding: '0 18px', height: '40px',
        background: 'linear-gradient(135deg, #00D4FF, #0099cc)',
        border: 'none', borderRadius: '9px',
        color: '#fff', fontSize: '13px', fontWeight: 700,
        cursor: 'pointer',
        boxShadow: '0 0 16px rgba(0,212,255,0.2)',
        transition: 'all 0.2s ease',
      }}
    >
      <Sparkles style={{ width: '14px', height: '14px' }} strokeWidth={2} />Generate New Set
    </button>
  );

  const renderFlashcardViewer = () => {
    const currentCard = selectedSet.cards[currentCardIndex];
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
        <button
          onClick={() => setSelectedSet(null)}
          style={{
            display: 'inline-flex', alignItems: 'center', gap: '6px',
            fontSize: '13px', fontWeight: 600, color: C.muted,
            background: 'none', border: 'none', cursor: 'pointer', padding: 0,
            transition: 'color 0.2s ease',
          }}
          onMouseEnter={e => e.currentTarget.style.color = C.cyan}
          onMouseLeave={e => e.currentTarget.style.color = C.muted}
        >
          <ArrowLeft style={{ width: '15px', height: '15px' }} strokeWidth={2.5} />
          Back to Sets
        </button>

        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '24px' }}>
          <div style={{ width: '100%', maxWidth: '560px' }}>
            <Flashcard flashcard={currentCard} onToggleStar={handleToggleStar} />
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            {[
              { label: '← Previous', onClick: handlePrevCard, side: 'left' },
              null,
              { label: 'Next →', onClick: handleNextCard, side: 'right' },
            ].map((btn, i) => {
              if (!btn) {
                return (
                  <div key="counter" style={{
                    padding: '6px 16px', borderRadius: '9px',
                    background: 'rgba(8,14,26,0.8)', border: `1px solid ${C.border}`,
                    fontSize: '13px', fontWeight: 700, color: C.white,
                  }}>
                    {currentCardIndex + 1} <span style={{ color: C.muted, fontWeight: 400 }}>/</span> {selectedSet.cards.length}
                  </div>
                );
              }
              return (
                <button
                  key={btn.side}
                  onClick={btn.onClick}
                  disabled={selectedSet.cards.length <= 1}
                  style={{
                    display: 'flex', alignItems: 'center', gap: '6px',
                    padding: '0 18px', height: '40px',
                    background: 'rgba(8,14,26,0.8)', border: `1px solid ${C.border}`,
                    borderRadius: '9px', color: C.muted, fontSize: '13px', fontWeight: 600,
                    cursor: selectedSet.cards.length <= 1 ? 'not-allowed' : 'pointer',
                    opacity: selectedSet.cards.length <= 1 ? 0.4 : 1,
                    transition: 'all 0.2s ease',
                  }}
                  onMouseEnter={e => { if (selectedSet.cards.length > 1) { e.currentTarget.style.borderColor = 'rgba(0,212,255,0.3)'; e.currentTarget.style.color = C.white; } }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = C.border; e.currentTarget.style.color = C.muted; }}
                >
                  {btn.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  };

  const renderSetList = () => {
    if (loading) return <div style={{ display: 'flex', justifyContent: 'center', padding: '48px 0' }}><Spinner /></div>;

    if (flashcardSets.length === 0) {
      return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '48px 24px', textAlign: 'center' }}>
          <div style={{
            width: '64px', height: '64px', borderRadius: '16px', marginBottom: '18px',
            background: 'linear-gradient(135deg, rgba(155,93,229,0.12), rgba(0,212,255,0.08))',
            border: '1px solid rgba(155,93,229,0.2)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <Brain style={{ width: '28px', height: '28px', color: C.violet }} strokeWidth={2} />
          </div>
          <h3 style={{ fontFamily: '"Roboto Mono", monospace', fontSize: '16px', fontWeight: 700, color: C.white, margin: '0 0 8px' }}>
            No Flashcards Yet
          </h3>
          <p style={{ fontSize: '13px', color: C.muted, margin: '0 0 24px', maxWidth: '320px', lineHeight: 1.6 }}>
            Generate flashcards from your document to start learning and reinforce your knowledge.
          </p>
          {genBtn}
        </div>
      );
    }

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <h3 style={{ fontFamily: '"Roboto Mono", monospace', fontSize: '15px', fontWeight: 700, color: C.white, margin: 0 }}>
              Your Flashcard Sets
            </h3>
            <p style={{ fontSize: '12px', color: C.muted, margin: '4px 0 0' }}>
              {flashcardSets.length} {flashcardSets.length === 1 ? 'set' : 'sets'} available
            </p>
          </div>
          {genBtn}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '14px' }}>
          {flashcardSets.map(set => (
            <SetCard key={set._id} set={set} onSelect={() => { setSelectedSet(set); setCurrentCardIndex(0); }} onDelete={handleDeleteRequest} />
          ))}
        </div>
      </div>
    );
  };

  return (
    <>
      <div style={{
        background: 'rgba(8,14,26,0.9)', border: `1px solid ${C.border}`,
        borderRadius: '16px', padding: '24px',
        backdropFilter: 'blur(12px)',
      }}>
        {selectedSet ? renderFlashcardViewer() : renderSetList()}
      </div>

      {/* Generate Modal */}
      <Modal isOpen={isGenerateModalOpen} onClose={() => { setIsGenerateModalOpen(false); setTopic(''); }} title="Generate Flashcard Set">
        <form onSubmit={handleGenerateFlashcards}>
          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: C.muted, textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: '8px' }}>
              Topic
            </label>
            <input
              type="text"
              value={topic}
              onChange={e => setTopic(e.target.value)}
              placeholder="e.g. 'TCP/IP model', 'Photosynthesis', 'World War II causes'"
              required
              autoFocus
              style={{
                width: '100%', height: '42px', padding: '0 14px', boxSizing: 'border-box',
                background: 'rgba(4,8,15,0.8)', border: `1px solid ${C.border}`,
                borderRadius: '9px', color: C.white, fontSize: '13px',
                outline: 'none', fontFamily: 'inherit',
              }}
              onFocus={e => e.target.style.borderColor = 'rgba(0,212,255,0.5)'}
              onBlur={e => e.target.style.borderColor = C.border}
            />
          </div>
          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: C.muted, textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: '8px' }}>
              Number of Cards
            </label>
            <input
              type="number"
              value={cardCount}
              onChange={e => setCardCount(Math.max(1, Math.min(20, parseInt(e.target.value) || 1)))}
              min="1" max="20"
              style={{
                width: '100%', height: '42px', padding: '0 14px', boxSizing: 'border-box',
                background: 'rgba(4,8,15,0.8)', border: `1px solid ${C.border}`,
                borderRadius: '9px', color: C.white, fontSize: '13px',
                outline: 'none', fontFamily: 'inherit',
              }}
              onFocus={e => e.target.style.borderColor = 'rgba(0,212,255,0.5)'}
              onBlur={e => e.target.style.borderColor = C.border}
            />
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
            <button
              type="button"
              onClick={() => { setIsGenerateModalOpen(false); setTopic(''); }}
              disabled={generating}
              style={{
                height: '40px', padding: '0 18px', borderRadius: '9px',
                background: 'rgba(14,32,53,0.8)', border: `1px solid ${C.border}`,
                color: C.muted, fontSize: '13px', fontWeight: 600,
                cursor: generating ? 'not-allowed' : 'pointer', opacity: generating ? 0.5 : 1,
              }}
            >Cancel</button>
            <button
              type="submit"
              disabled={generating || !topic.trim()}
              style={{
                height: '40px', padding: '0 18px', borderRadius: '9px',
                background: 'linear-gradient(135deg, #00D4FF, #0099cc)',
                border: 'none', color: '#fff', fontSize: '13px', fontWeight: 700,
                cursor: (generating || !topic.trim()) ? 'not-allowed' : 'pointer',
                opacity: (generating || !topic.trim()) ? 0.6 : 1,
                display: 'flex', alignItems: 'center', gap: '7px',
                boxShadow: '0 0 16px rgba(0,212,255,0.2)',
              }}
            >
              {generating ? <><div style={spinStyle} />Generating...</> : 'Generate'}
            </button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={isDeleteModalOpen} onClose={() => setIsDeleteModalOpen(false)} title="Delete Flashcard Set?">
        <p style={{ fontSize: '13px', color: C.muted, margin: '0 0 24px', lineHeight: 1.6 }}>
          Are you sure you want to delete this flashcard set? This action cannot be undone and all cards will be permanently removed.
        </p>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
          <button
            onClick={() => setIsDeleteModalOpen(false)}
            disabled={deleting}
            style={{
              height: '40px', padding: '0 18px', borderRadius: '9px',
              background: 'rgba(14,32,53,0.8)', border: `1px solid ${C.border}`,
              color: C.muted, fontSize: '13px', fontWeight: 600,
              cursor: deleting ? 'not-allowed' : 'pointer', opacity: deleting ? 0.5 : 1,
            }}
          >
            Cancel
          </button>
          <button
            onClick={handleConfirmDelete}
            disabled={deleting}
            style={{
              height: '40px', padding: '0 18px', borderRadius: '9px',
              background: 'linear-gradient(135deg, #ef4444, #dc2626)',
              border: 'none', color: '#fff', fontSize: '13px', fontWeight: 700,
              cursor: deleting ? 'not-allowed' : 'pointer', opacity: deleting ? 0.6 : 1,
              display: 'flex', alignItems: 'center', gap: '7px',
              boxShadow: '0 0 16px rgba(239,68,68,0.2)',
            }}
          >
            {deleting ? <><div style={spinStyle} />Deleting...</> : 'Delete Set'}
          </button>
        </div>
      </Modal>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </>
  );
};

const SetCard = ({ set, onSelect, onDelete }) => {
  const [hovered, setHovered] = useState(false);
  return (
    <div
      onClick={onSelect}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        position: 'relative', borderRadius: '14px', padding: '18px', cursor: 'pointer',
        background: hovered ? 'rgba(12,21,36,0.95)' : 'rgba(8,14,26,0.7)',
        border: `1px solid ${hovered ? 'rgba(155,93,229,0.3)' : 'rgba(14,32,53,0.8)'}`,
        boxShadow: hovered ? '0 6px 24px rgba(155,93,229,0.1)' : 'none',
        transition: 'all 0.2s ease',
        transform: hovered ? 'translateY(-2px)' : 'translateY(0)',
      }}
    >
      <button
        onClick={e => onDelete(e, set)}
        style={{
          position: 'absolute', top: '10px', right: '10px',
          width: '28px', height: '28px', borderRadius: '7px',
          background: 'transparent', border: '1px solid transparent',
          color: '#6B90A8', cursor: 'pointer',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          opacity: hovered ? 1 : 0, transition: 'all 0.2s ease',
        }}
        onMouseEnter={e => { e.currentTarget.style.color = '#FF6B6B'; e.currentTarget.style.background = 'rgba(255,107,107,0.1)'; e.currentTarget.style.borderColor = 'rgba(255,107,107,0.2)'; }}
        onMouseLeave={e => { e.currentTarget.style.color = '#6B90A8'; e.currentTarget.style.background = 'transparent'; e.currentTarget.style.borderColor = 'transparent'; }}
      >
        <Trash2 style={{ width: '13px', height: '13px' }} strokeWidth={2} />
      </button>

      <div style={{
        width: '40px', height: '40px', borderRadius: '10px', marginBottom: '12px',
        background: 'linear-gradient(135deg, rgba(155,93,229,0.12), rgba(0,212,255,0.08))',
        border: '1px solid rgba(155,93,229,0.2)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        <Brain style={{ width: '18px', height: '18px', color: '#9B5DE5' }} strokeWidth={2} />
      </div>

      <h4 style={{ fontSize: '13px', fontWeight: 700, color: '#EEF5FF', margin: '0 0 4px' }}>Flashcard Set</h4>
      <p style={{ fontSize: '11px', color: '#6B90A8', margin: '0 0 12px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
        {moment(set.createdAt).format('MMM D, YYYY')}
      </p>
      <div style={{
        padding: '4px 10px', display: 'inline-block', borderRadius: '7px',
        background: 'rgba(155,93,229,0.1)', border: '1px solid rgba(155,93,229,0.2)',
      }}>
        <span style={{ fontSize: '12px', fontWeight: 700, color: '#9B5DE5' }}>
          {set.cards.length} {set.cards.length === 1 ? 'card' : 'cards'}
        </span>
      </div>
    </div>
  );
};

export default FlashcardManager;
