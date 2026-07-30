import React, { useState, useEffect } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';

import quizService from '../../services/quizService';
import aiService from '../../services/aiService';
import Spinner from '../common/Spinner';
import Button from '../common/Button';
import Modal from '../common/Modal';
import QuizCard from './QuizCard';
import EmptyState from '../common/EmptyState';

const C = { cyan: '#00D4FF', white: '#EEF5FF', muted: '#6B90A8', border: '#0E2035' };

const QuizManager = ({ documentId }) => {
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [isGenerateModalOpen, setIsGenerateModalOpen] = useState(false);
  const [numQuestions, setNumQuestions] = useState(5);
  const [topic, setTopic] = useState('');
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [selectedQuiz, setSelectedQuiz] = useState(null);

  const fetchQuizzes = async () => {
    setLoading(true);
    try {
      const data = await quizService.getQuizzesForDocument(documentId);
      setQuizzes(data.data);
    } catch (error) {
      toast.error('Failed to fetch quizzes.');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { if (documentId) fetchQuizzes(); }, [documentId]);

  const handleGenerateQuiz = async (e) => {
    e.preventDefault();
    setGenerating(true);
    try {
      await aiService.generateQuiz(documentId, { topic, numQuestions });
      toast.success('Quiz generated successfully!');
      setIsGenerateModalOpen(false);
      setTopic('');
      fetchQuizzes();
    } catch (error) {
      toast.error(error.message || 'Failed to generate quiz.');
    } finally {
      setGenerating(false);
    }
  };

  const handleDeleteRequest = (quiz) => { setSelectedQuiz(quiz); setIsDeleteModalOpen(true); };

  const handleConfirmDelete = async () => {
    if (!selectedQuiz) return;
    setDeleting(true);
    try {
      await quizService.deleteQuiz(selectedQuiz._id);
      toast.success(`'${selectedQuiz.title || 'Quiz'}' deleted.`);
      setIsDeleteModalOpen(false);
      setSelectedQuiz(null);
      setQuizzes(quizzes.filter(q => q._id !== selectedQuiz._id));
    } catch (error) {
      toast.error(error.message || 'Failed to delete quiz.');
    } finally {
      setDeleting(false);
    }
  };

  const spinStyle = { width: '13px', height: '13px', border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 0.7s linear infinite' };

  const renderContent = () => {
    if (loading) return <Spinner />;
    if (quizzes.length === 0) {
      return (
        <EmptyState
          title="No Quizzes Yet"
          description="Generate a quiz from your document to test your knowledge."
        />
      );
    }
    return (
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '14px' }}>
        {quizzes.map(quiz => <QuizCard key={quiz._id} quiz={quiz} onDelete={handleDeleteRequest} />)}
      </div>
    );
  };

  return (
    <div style={{
      background: 'rgba(8,14,26,0.9)', border: `1px solid ${C.border}`,
      borderRadius: '16px', padding: '24px',
      backdropFilter: 'blur(12px)',
    }}>
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '20px' }}>
        <Button onClick={() => setIsGenerateModalOpen(true)}>
          <Plus style={{ width: '15px', height: '15px' }} strokeWidth={2.5} />
          Generate Quiz
        </Button>
      </div>

      {renderContent()}

      {/* Generate Modal */}
      <Modal isOpen={isGenerateModalOpen} onClose={() => { setIsGenerateModalOpen(false); setTopic(''); }} title="Generate New Quiz">
        <form onSubmit={handleGenerateQuiz}>
          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: C.muted, textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: '8px' }}>
              Topic
            </label>
            <input
              type="text"
              value={topic}
              onChange={e => setTopic(e.target.value)}
              placeholder="e.g. 'OSI model layers', 'Cell division', 'French Revolution'"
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
              Number of Questions
            </label>
            <input
              type="number"
              value={numQuestions}
              onChange={e => setNumQuestions(Math.max(1, parseInt(e.target.value) || 1))}
              min="1"
              required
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
            <Button type="button" variant="secondary" onClick={() => { setIsGenerateModalOpen(false); setTopic(''); }} disabled={generating}>
              Cancel
            </Button>
            <Button type="submit" disabled={generating || !topic.trim()}>
              {generating ? (
                <><div style={spinStyle} />Generating...</>
              ) : 'Generate'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Modal */}
      <Modal isOpen={isDeleteModalOpen} onClose={() => setIsDeleteModalOpen(false)} title="Delete Quiz">
        <p style={{ fontSize: '13px', color: C.muted, margin: '0 0 24px', lineHeight: 1.6 }}>
          Are you sure you want to delete{' '}
          <span style={{ color: C.white, fontWeight: 600 }}>"{selectedQuiz?.title || 'this quiz'}"</span>?
          {' '}This action cannot be undone.
        </p>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
          <Button type="button" variant="outline" onClick={() => setIsDeleteModalOpen(false)} disabled={deleting}>
            Cancel
          </Button>
          <Button variant="danger" onClick={handleConfirmDelete} disabled={deleting}>
            {deleting ? <><div style={spinStyle} />Deleting...</> : 'Delete'}
          </Button>
        </div>
      </Modal>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
};

export default QuizManager;
