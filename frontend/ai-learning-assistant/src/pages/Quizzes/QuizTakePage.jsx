import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ChevronLeft, ChevronRight, CheckCircle2 } from 'lucide-react';
import quizService from '../../services/quizService';
import PageHeader from '../../components/common/PageHeader';
import Spinner from '../../components/common/Spinner';
import toast from 'react-hot-toast';

const C = { cyan: '#00D4FF', violet: '#9B5DE5', white: '#EEF5FF', muted: '#6B90A8', border: '#0E2035' };

const spinStyle = { width: '15px', height: '15px', border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 0.7s linear infinite' };

const QuizTakePage = () => {
  const { quizId } = useParams();
  const navigate = useNavigate();
  const [quiz, setQuiz] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchQuiz = async () => {
      try {
        const response = await quizService.getQuizById(quizId);
        setQuiz(response.data);
      } catch (error) {
        toast.error('Failed to fetch quiz.');
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchQuiz();
  }, [quizId]);

  const handleOptionChange = (questionId, optionIndex) => {
    setSelectedAnswers(prev => ({ ...prev, [questionId]: optionIndex }));
  };

  const handleNextQuestion = () => {
    if (currentQuestionIndex < quiz.questions.length - 1)
      setCurrentQuestionIndex(prev => prev + 1);
  };

  const handlePreviousQuestion = () => {
    if (currentQuestionIndex > 0)
      setCurrentQuestionIndex(prev => prev - 1);
  };

  const handleSubmitQuiz = async () => {
    setSubmitting(true);
    try {
      const formattedAnswers = Object.keys(selectedAnswers).map(questionId => {
        const question = quiz.questions.find(q => q._id === questionId);
        const questionIndex = quiz.questions.findIndex(q => q._id === questionId);
        const optionIndex = selectedAnswers[questionId];
        const selectedAnswer = question.options[optionIndex];
        return { questionIndex, selectedAnswer };
      });
      await quizService.submitQuiz(quizId, formattedAnswers);
      toast.success('Quiz submitted successfully!');
      navigate(`/quizzes/${quizId}/results`);
    } catch (error) {
      toast.error(error.message || 'Failed to submit quiz.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60vh' }}>
        <Spinner />
      </div>
    );
  }

  if (!quiz || quiz.questions.length === 0) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60vh' }}>
        <p style={{ color: C.muted, fontSize: '15px' }}>Quiz not found or has no questions.</p>
      </div>
    );
  }

  const currentQuestion = quiz.questions[currentQuestionIndex];
  const answeredCount = Object.keys(selectedAnswers).length;
  const isLast = currentQuestionIndex === quiz.questions.length - 1;
  const progress = ((currentQuestionIndex + 1) / quiz.questions.length) * 100;

  return (
    <div style={{ maxWidth: '760px', margin: '0 auto' }}>
      <PageHeader title={quiz.title || 'Take Quiz'} />

      {/* Progress */}
      <div style={{ marginBottom: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
          <span style={{ fontSize: '13px', fontWeight: 700, color: C.white }}>
            Question {currentQuestionIndex + 1} of {quiz.questions.length}
          </span>
          <span style={{ fontSize: '12px', fontWeight: 600, color: C.muted }}>
            {answeredCount} answered
          </span>
        </div>
        <div style={{ height: '4px', background: 'rgba(14,32,53,0.9)', borderRadius: '4px', overflow: 'hidden' }}>
          <div style={{
            height: '100%', borderRadius: '4px',
            background: `linear-gradient(90deg, ${C.cyan}, #0099cc)`,
            width: `${progress}%`,
            transition: 'width 0.4s ease',
            boxShadow: `0 0 8px rgba(0,212,255,0.4)`,
          }} />
        </div>
      </div>

      {/* Question Card */}
      <div style={{
        background: 'rgba(8,14,26,0.95)',
        border: `1px solid ${C.border}`,
        borderRadius: '16px', padding: '28px',
        marginBottom: '20px',
        backdropFilter: 'blur(12px)',
        boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
      }}>
        {/* Question badge */}
        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: '7px',
          padding: '4px 12px', borderRadius: '8px', marginBottom: '20px',
          background: 'rgba(0,212,255,0.08)', border: '1px solid rgba(0,212,255,0.18)',
        }}>
          <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: C.cyan, boxShadow: `0 0 6px ${C.cyan}` }} />
          <span style={{ fontSize: '11px', fontWeight: 700, color: C.cyan, letterSpacing: '0.5px', textTransform: 'uppercase' }}>
            Question {currentQuestionIndex + 1}
          </span>
        </div>

        <h3 style={{ fontSize: '16px', fontWeight: 700, color: C.white, lineHeight: 1.6, margin: '0 0 24px' }}>
          {currentQuestion.question}
        </h3>

        {/* Options */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {currentQuestion.options.map((option, index) => {
            const isSelected = selectedAnswers[currentQuestion._id] === index;
            return (
              <label
                key={index}
                style={{
                  display: 'flex', alignItems: 'center', gap: '14px',
                  padding: '14px 16px', borderRadius: '11px', cursor: 'pointer',
                  background: isSelected ? 'rgba(0,212,255,0.08)' : 'rgba(12,21,36,0.6)',
                  border: isSelected ? `1px solid rgba(0,212,255,0.35)` : `1px solid ${C.border}`,
                  boxShadow: isSelected ? '0 0 16px rgba(0,212,255,0.08)' : 'none',
                  transition: 'all 0.18s ease',
                }}
                onMouseEnter={e => { if (!isSelected) { e.currentTarget.style.borderColor = 'rgba(0,212,255,0.18)'; e.currentTarget.style.background = 'rgba(12,21,36,0.8)'; } }}
                onMouseLeave={e => { if (!isSelected) { e.currentTarget.style.borderColor = C.border; e.currentTarget.style.background = 'rgba(12,21,36,0.6)'; } }}
              >
                <input
                  type="radio"
                  name={`question-${currentQuestion._id}`}
                  value={index}
                  checked={isSelected}
                  onChange={() => handleOptionChange(currentQuestion._id, index)}
                  style={{ display: 'none' }}
                />
                {/* Custom radio */}
                <div style={{
                  width: '18px', height: '18px', borderRadius: '50%', flexShrink: 0,
                  border: isSelected ? `2px solid ${C.cyan}` : `2px solid ${C.border}`,
                  background: isSelected ? C.cyan : 'transparent',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  transition: 'all 0.18s ease',
                  boxShadow: isSelected ? `0 0 8px rgba(0,212,255,0.4)` : 'none',
                }}>
                  {isSelected && <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#04080F' }} />}
                </div>
                <span style={{
                  fontSize: '14px', fontWeight: 500,
                  color: isSelected ? C.white : '#aac4d8',
                  flex: 1, transition: 'color 0.18s ease',
                }}>
                  {option}
                </span>
                {isSelected && (
                  <CheckCircle2 size={16} strokeWidth={2.5} style={{ color: C.cyan, flexShrink: 0 }} />
                )}
              </label>
            );
          })}
        </div>
      </div>

      {/* Nav buttons */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', marginBottom: '20px' }}>
        <button
          onClick={handlePreviousQuestion}
          disabled={currentQuestionIndex === 0 || submitting}
          style={{
            display: 'flex', alignItems: 'center', gap: '7px',
            padding: '0 20px', height: '42px', borderRadius: '10px',
            background: 'rgba(8,14,26,0.8)', border: `1px solid ${C.border}`,
            color: currentQuestionIndex === 0 ? C.muted : C.white,
            fontSize: '13px', fontWeight: 600, cursor: currentQuestionIndex === 0 ? 'not-allowed' : 'pointer',
            opacity: currentQuestionIndex === 0 ? 0.4 : 1,
            transition: 'all 0.2s ease',
          }}
          onMouseEnter={e => { if (currentQuestionIndex > 0) { e.currentTarget.style.borderColor = 'rgba(0,212,255,0.3)'; } }}
          onMouseLeave={e => { e.currentTarget.style.borderColor = C.border; }}
        >
          <ChevronLeft size={16} strokeWidth={2.5} />
          Previous
        </button>

        {isLast ? (
          <button
            onClick={handleSubmitQuiz}
            disabled={submitting}
            style={{
              display: 'flex', alignItems: 'center', gap: '8px',
              padding: '0 28px', height: '42px', borderRadius: '10px',
              background: 'linear-gradient(135deg, #00D4FF, #0099cc)',
              border: 'none', color: '#fff',
              fontSize: '13px', fontWeight: 700,
              cursor: submitting ? 'not-allowed' : 'pointer',
              opacity: submitting ? 0.7 : 1,
              boxShadow: '0 0 20px rgba(0,212,255,0.3)',
              transition: 'all 0.2s ease',
            }}
          >
            {submitting ? <><div style={spinStyle} />Submitting...</> : <><CheckCircle2 size={15} strokeWidth={2.5} />Submit Quiz</>}
          </button>
        ) : (
          <button
            onClick={handleNextQuestion}
            disabled={submitting}
            style={{
              display: 'flex', alignItems: 'center', gap: '7px',
              padding: '0 20px', height: '42px', borderRadius: '10px',
              background: 'linear-gradient(135deg, #00D4FF, #0099cc)',
              border: 'none', color: '#fff',
              fontSize: '13px', fontWeight: 700,
              cursor: 'pointer',
              boxShadow: '0 0 16px rgba(0,212,255,0.2)',
              transition: 'all 0.2s ease',
            }}
          >
            Next
            <ChevronRight size={16} strokeWidth={2.5} />
          </button>
        )}
      </div>

      {/* Question dots */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', flexWrap: 'wrap', paddingTop: '4px' }}>
        {quiz.questions.map((_, index) => {
          const isAnsweredQ = selectedAnswers.hasOwnProperty(quiz.questions[index]._id);
          const isCurrent = index === currentQuestionIndex;
          return (
            <button
              key={index}
              onClick={() => setCurrentQuestionIndex(index)}
              disabled={submitting}
              style={{
                width: '32px', height: '32px', borderRadius: '8px',
                fontSize: '11px', fontWeight: 700,
                border: isCurrent ? `1px solid ${C.cyan}` : isAnsweredQ ? '1px solid rgba(0,212,255,0.25)' : `1px solid ${C.border}`,
                background: isCurrent
                  ? 'linear-gradient(135deg, #00D4FF, #0099cc)'
                  : isAnsweredQ
                  ? 'rgba(0,212,255,0.1)'
                  : 'rgba(8,14,26,0.8)',
                color: isCurrent ? '#fff' : isAnsweredQ ? C.cyan : C.muted,
                cursor: submitting ? 'not-allowed' : 'pointer',
                transform: isCurrent ? 'scale(1.1)' : 'scale(1)',
                boxShadow: isCurrent ? '0 0 12px rgba(0,212,255,0.3)' : 'none',
                transition: 'all 0.2s ease',
              }}
            >
              {index + 1}
            </button>
          );
        })}
      </div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
};

export default QuizTakePage;
