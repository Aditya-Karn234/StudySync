import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import quizService from '../../services/quizService';
import PageHeader from '../../components/common/PageHeader';
import Spinner from '../../components/common/Spinner';
import toast from 'react-hot-toast';
import { ArrowLeft, CheckCircle2, XCircle, Trophy, Target, BookOpen } from 'lucide-react';

const C = { cyan: '#00D4FF', violet: '#9B5DE5', gold: '#FFB800', white: '#EEF5FF', muted: '#6B90A8', border: '#0E2035' };

const QuizResultPage = () => {
  const { quizId } = useParams();
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchResults = async () => {
      try {
        const data = await quizService.getQuizResults(quizId);
        setResults(data);
      } catch (error) {
        toast.error('Failed to fetch quiz results.');
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchResults();
  }, [quizId]);

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60vh' }}>
        <Spinner />
      </div>
    );
  }

  if (!results || !results.data) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60vh' }}>
        <p style={{ color: C.muted, fontSize: '15px' }}>Quiz results not found.</p>
      </div>
    );
  }

  const { data: { quiz, results: detailedResults } } = results;
  const score = quiz.score;
  const totalQuestions = detailedResults.length;
  const correctAnswers = detailedResults.filter(r => r.isCorrect).length;
  const incorrectAnswers = totalQuestions - correctAnswers;

  const getScoreGlow = (s) => {
    if (s >= 80) return 'rgba(0,212,255,0.25)';
    if (s >= 60) return 'rgba(255,184,0,0.25)';
    return 'rgba(239,68,68,0.25)';
  };
  const getScoreColor = (s) => {
    if (s >= 80) return C.cyan;
    if (s >= 60) return C.gold;
    return '#EF4444';
  };
  const getScoreMessage = (s) => {
    if (s >= 90) return 'Outstanding!';
    if (s >= 80) return 'Great job!';
    if (s >= 70) return 'Good work!';
    if (s >= 60) return 'Not bad!';
    return 'Keep practicing!';
  };

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto' }}>
      {/* Back */}
      <Link
        to={`/documents/${quiz.document._id}`}
        style={{
          display: 'inline-flex', alignItems: 'center', gap: '6px',
          fontSize: '13px', fontWeight: 600, color: C.muted,
          textDecoration: 'none', marginBottom: '20px',
          transition: 'color 0.2s ease',
        }}
        onMouseEnter={e => e.currentTarget.style.color = C.cyan}
        onMouseLeave={e => e.currentTarget.style.color = C.muted}
      >
        <ArrowLeft size={15} strokeWidth={2} />
        Back to Document
      </Link>

      <PageHeader title={`${quiz.title || 'Quiz'} Results`} />

      {/* Score Card */}
      <div style={{
        background: 'rgba(8,14,26,0.95)', border: `1px solid ${C.border}`,
        borderRadius: '16px', padding: '32px',
        marginBottom: '24px', textAlign: 'center',
        backdropFilter: 'blur(12px)',
        boxShadow: `0 8px 40px ${getScoreGlow(score)}`,
      }}>
        {/* Trophy icon */}
        <div style={{
          width: '56px', height: '56px', borderRadius: '14px', margin: '0 auto 20px',
          background: 'rgba(255,184,0,0.1)', border: '1px solid rgba(255,184,0,0.25)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          boxShadow: '0 0 20px rgba(255,184,0,0.15)',
        }}>
          <Trophy size={26} strokeWidth={2} style={{ color: C.gold }} />
        </div>

        <p style={{ fontSize: '11px', fontWeight: 700, color: C.muted, textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '10px' }}>
          Your Score
        </p>
        <div style={{
          fontSize: '56px', fontWeight: 800, lineHeight: 1, marginBottom: '8px',
          fontFamily: '"Roboto Mono", monospace',
          color: getScoreColor(score),
          textShadow: `0 0 30px ${getScoreGlow(score)}`,
        }}>
          {score}%
        </div>
        <p style={{ fontSize: '15px', fontWeight: 600, color: C.white, marginBottom: '24px' }}>
          {getScoreMessage(score)}
        </p>

        {/* Stats row */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px', flexWrap: 'wrap' }}>
          {[
            { icon: <Target size={14} strokeWidth={2} />, label: `${totalQuestions} Total`, color: C.muted, bg: 'rgba(14,32,53,0.8)', borderColor: C.border },
            { icon: <CheckCircle2 size={14} strokeWidth={2} />, label: `${correctAnswers} Correct`, color: '#4ade80', bg: 'rgba(74,222,128,0.08)', borderColor: 'rgba(74,222,128,0.2)' },
            { icon: <XCircle size={14} strokeWidth={2} />, label: `${incorrectAnswers} Incorrect`, color: '#f87171', bg: 'rgba(248,113,113,0.08)', borderColor: 'rgba(248,113,113,0.2)' },
          ].map(({ icon, label, color, bg, borderColor }) => (
            <div key={label} style={{
              display: 'flex', alignItems: 'center', gap: '7px',
              padding: '8px 16px', borderRadius: '10px',
              background: bg, border: `1px solid ${borderColor}`,
            }}>
              <span style={{ color }}>{icon}</span>
              <span style={{ fontSize: '13px', fontWeight: 700, color }}>{label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Detailed Review */}
      <div style={{ marginBottom: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
          <BookOpen size={16} strokeWidth={2} style={{ color: C.muted }} />
          <h3 style={{ fontSize: '15px', fontWeight: 700, color: C.white, margin: 0, fontFamily: '"Roboto Mono", monospace' }}>
            Detailed Review
          </h3>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {detailedResults.map((result, index) => {
            const userAnswerIndex = result.options.findIndex(opt => opt === result.selectedAnswer);
            const correctAnswerIndex = result.correctAnswer.startsWith('O')
              ? parseInt(result.correctAnswer.substring(1)) - 1
              : result.options.findIndex(opt => opt === result.correctAnswer);
            const isCorrect = result.isCorrect;

            return (
              <div
                key={index}
                style={{
                  background: 'rgba(8,14,26,0.95)', border: `1px solid ${C.border}`,
                  borderRadius: '14px', padding: '22px',
                  backdropFilter: 'blur(12px)',
                  borderLeft: `3px solid ${isCorrect ? 'rgba(74,222,128,0.5)' : 'rgba(248,113,113,0.5)'}`,
                }}
              >
                {/* Question header */}
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '12px', marginBottom: '16px' }}>
                  <div style={{ flex: 1 }}>
                    <div style={{
                      display: 'inline-flex', alignItems: 'center', gap: '6px',
                      padding: '3px 10px', borderRadius: '7px', marginBottom: '10px',
                      background: 'rgba(14,32,53,0.8)', border: `1px solid ${C.border}`,
                    }}>
                      <span style={{ fontSize: '10px', fontWeight: 700, color: C.muted, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                        Question {index + 1}
                      </span>
                    </div>
                    <h4 style={{ fontSize: '14px', fontWeight: 600, color: C.white, lineHeight: 1.6, margin: 0 }}>
                      {result.question}
                    </h4>
                  </div>
                  {/* Correct/Incorrect badge */}
                  <div style={{
                    flexShrink: 0, width: '36px', height: '36px', borderRadius: '9px',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    background: isCorrect ? 'rgba(74,222,128,0.1)' : 'rgba(248,113,113,0.1)',
                    border: isCorrect ? '1px solid rgba(74,222,128,0.25)' : '1px solid rgba(248,113,113,0.25)',
                  }}>
                    {isCorrect
                      ? <CheckCircle2 size={18} strokeWidth={2.5} style={{ color: '#4ade80' }} />
                      : <XCircle size={18} strokeWidth={2.5} style={{ color: '#f87171' }} />
                    }
                  </div>
                </div>

                {/* Options */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '16px' }}>
                  {result.options.map((option, optIndex) => {
                    const isCorrectOption = optIndex === correctAnswerIndex;
                    const isUserAnswer = optIndex === userAnswerIndex;
                    const isWrong = isUserAnswer && !isCorrect;

                    let bg = 'rgba(12,21,36,0.6)';
                    let border = C.border;
                    let textColor = C.muted;
                    if (isCorrectOption) { bg = 'rgba(74,222,128,0.08)'; border = 'rgba(74,222,128,0.3)'; textColor = '#86efac'; }
                    if (isWrong) { bg = 'rgba(248,113,113,0.08)'; border = 'rgba(248,113,113,0.3)'; textColor = '#fca5a5'; }

                    return (
                      <div
                        key={optIndex}
                        style={{
                          display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px',
                          padding: '11px 14px', borderRadius: '9px',
                          background: bg, border: `1px solid ${border}`,
                          transition: 'all 0.15s ease',
                        }}
                      >
                        <span style={{ fontSize: '13px', fontWeight: 500, color: textColor, flex: 1 }}>
                          {option}
                        </span>
                        <div style={{ display: 'flex', gap: '6px', flexShrink: 0 }}>
                          {isCorrectOption && (
                            <span style={{
                              display: 'inline-flex', alignItems: 'center', gap: '4px',
                              padding: '3px 8px', borderRadius: '6px', fontSize: '10px', fontWeight: 700,
                              background: 'rgba(74,222,128,0.12)', border: '1px solid rgba(74,222,128,0.25)',
                              color: '#4ade80',
                            }}>
                              <CheckCircle2 size={10} strokeWidth={2.5} /> Correct
                            </span>
                          )}
                          {isWrong && (
                            <span style={{
                              display: 'inline-flex', alignItems: 'center', gap: '4px',
                              padding: '3px 8px', borderRadius: '6px', fontSize: '10px', fontWeight: 700,
                              background: 'rgba(248,113,113,0.12)', border: '1px solid rgba(248,113,113,0.25)',
                              color: '#f87171',
                            }}>
                              <XCircle size={10} strokeWidth={2.5} /> Your Answer
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Explanation */}
                {result.explanation && (
                  <div style={{
                    padding: '14px 16px', borderRadius: '10px',
                    background: 'rgba(14,32,53,0.8)', border: `1px solid ${C.border}`,
                    display: 'flex', alignItems: 'flex-start', gap: '12px',
                  }}>
                    <div style={{
                      width: '30px', height: '30px', borderRadius: '8px', flexShrink: 0,
                      background: 'rgba(0,212,255,0.08)', border: '1px solid rgba(0,212,255,0.15)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}>
                      <BookOpen size={14} strokeWidth={2} style={{ color: C.cyan }} />
                    </div>
                    <div>
                      <p style={{ fontSize: '10px', fontWeight: 700, color: C.muted, textTransform: 'uppercase', letterSpacing: '0.5px', margin: '0 0 6px' }}>
                        Explanation
                      </p>
                      <p style={{ fontSize: '13px', color: '#aac4d8', lineHeight: 1.7, margin: 0 }}>
                        {result.explanation}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Return button */}
      <div style={{ display: 'flex', justifyContent: 'center', marginTop: '12px' }}>
        <Link to={`/documents/${quiz.document._id}`} style={{ textDecoration: 'none' }}>
          <button
            style={{
              display: 'flex', alignItems: 'center', gap: '8px',
              padding: '0 28px', height: '44px', borderRadius: '11px',
              background: 'linear-gradient(135deg, #00D4FF, #0099cc)',
              border: 'none', color: '#fff',
              fontSize: '13px', fontWeight: 700, cursor: 'pointer',
              boxShadow: '0 0 20px rgba(0,212,255,0.25)',
              transition: 'all 0.2s ease',
            }}
            onMouseEnter={e => { e.currentTarget.style.boxShadow = '0 0 28px rgba(0,212,255,0.4)'; e.currentTarget.style.transform = 'translateY(-1px)'; }}
            onMouseLeave={e => { e.currentTarget.style.boxShadow = '0 0 20px rgba(0,212,255,0.25)'; e.currentTarget.style.transform = 'translateY(0)'; }}
          >
            <ArrowLeft size={15} strokeWidth={2.5} />
            Return to Document
          </button>
        </Link>
      </div>
    </div>
  );
};

export default QuizResultPage;
