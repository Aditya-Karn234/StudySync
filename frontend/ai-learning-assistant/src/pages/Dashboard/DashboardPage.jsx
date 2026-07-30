import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Spinner from '../../components/common/Spinner';
import progressService from '../../services/progressService';
import toast from 'react-hot-toast';
import { FileText, BookOpen, BrainCircuit, TrendingUp, Clock, Star, Target } from 'lucide-react';

const C = {
  cyan: '#00D4FF', violet: '#9B5DE5', gold: '#FFB800',
  white: '#EEF5FF', muted: '#6B90A8', border: '#0E2035',
};

const StatCard = ({ label, value, icon: Icon, color, glow }) => {
  const [hovered, setHovered] = useState(false);
  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        position: 'relative', borderRadius: '16px', padding: '24px',
        background: hovered ? 'rgba(12,21,36,0.95)' : 'rgba(8,14,26,0.9)',
        border: `1px solid ${hovered ? `rgba(${glow},0.3)` : C.border}`,
        boxShadow: hovered ? `0 8px 32px rgba(${glow},0.12)` : '0 2px 12px rgba(0,0,0,0.2)',
        transition: 'all 0.25s ease',
        transform: hovered ? 'translateY(-3px)' : 'translateY(0)',
        overflow: 'hidden', backdropFilter: 'blur(12px)',
      }}
    >
      <div style={{
        position: 'absolute', top: 0, left: 0, right: 0, height: '1px',
        background: hovered ? `linear-gradient(90deg, transparent, rgba(${glow},0.4), transparent)` : 'transparent',
        transition: 'all 0.3s ease',
      }} />
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '16px' }}>
        <span style={{ fontSize: '11px', fontWeight: 700, color: C.muted, textTransform: 'uppercase', letterSpacing: '0.8px' }}>
          {label}
        </span>
        <div style={{
          width: '40px', height: '40px', borderRadius: '11px',
          background: `rgba(${glow},0.12)`, border: `1px solid rgba(${glow},0.2)`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          transition: 'all 0.25s ease',
          transform: hovered ? 'scale(1.1)' : 'scale(1)',
          boxShadow: hovered ? `0 0 20px rgba(${glow},0.25)` : 'none',
        }}>
          <Icon style={{ width: '18px', height: '18px', color }} strokeWidth={2} />
        </div>
      </div>
      <div style={{ fontSize: '36px', fontWeight: 800, color: C.white, fontFamily: '"Roboto Mono", monospace', lineHeight: 1 }}>
        {value}
      </div>
    </div>
  );
};

const ActivityRow = ({ activity }) => {
  const [hovered, setHovered] = useState(false);
  const isDoc = activity.type === 'document';
  const color = isDoc ? '#00D4FF' : '#9B5DE5';
  const glow = isDoc ? '0,212,255' : '155,93,229';
  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '12px 14px', borderRadius: '12px',
        background: hovered ? 'rgba(12,21,36,0.8)' : 'rgba(8,14,26,0.5)',
        border: `1px solid ${hovered ? `rgba(${glow},0.2)` : 'rgba(14,32,53,0.6)'}`,
        transition: 'all 0.2s ease',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flex: 1, minWidth: 0 }}>
        <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: color, boxShadow: `0 0 6px ${color}`, flexShrink: 0 }} />
        <div style={{ minWidth: 0 }}>
          <p style={{ fontSize: '13px', fontWeight: 600, color: '#EEF5FF', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            <span style={{ color: '#6B90A8', fontWeight: 500 }}>{isDoc ? 'Accessed: ' : 'Quiz: '}</span>
            {activity.description}
          </p>
          <p style={{ fontSize: '11px', color: '#6B90A8', margin: 0, marginTop: '2px' }}>
            {new Date(activity.timestamp).toLocaleString()}
          </p>
        </div>
      </div>
      {activity.link && (
        <Link
          to={activity.link}
          onClick={e => e.stopPropagation()}
          style={{
            marginLeft: '12px', padding: '4px 12px',
            fontSize: '11px', fontWeight: 700, borderRadius: '7px',
            color: '#00D4FF', border: '1px solid rgba(0,212,255,0.25)',
            background: 'rgba(0,212,255,0.08)',
            textDecoration: 'none', flexShrink: 0, whiteSpace: 'nowrap',
          }}
        >
          View →
        </Link>
      )}
    </div>
  );
};

const ProgressBar = ({ label, value, max, color, glow }) => {
  const pct = max > 0 ? Math.round((value / max) * 100) : 0;
  return (
    <div style={{ marginBottom: '18px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
        <span style={{ fontSize: '12px', fontWeight: 600, color: C.muted }}>{label}</span>
        <span style={{ fontSize: '12px', fontWeight: 800, color, fontFamily: '"Roboto Mono", monospace' }}>
          {value}<span style={{ color: C.muted, fontWeight: 500 }}>/{max}</span>
        </span>
      </div>
      <div style={{ height: '6px', borderRadius: '3px', background: 'rgba(14,32,53,0.9)', overflow: 'hidden' }}>
        <div style={{
          height: '100%', width: `${pct}%`,
          background: `linear-gradient(90deg, ${color}, rgba(${glow},0.7))`,
          borderRadius: '3px',
          boxShadow: `0 0 8px rgba(${glow},0.4)`,
          transition: 'width 0.8s ease',
        }} />
      </div>
    </div>
  );
};

const ScoreBar = ({ title, score }) => {
  const pct = score ?? 0;
  const color = pct >= 80 ? '#00D4FF' : pct >= 60 ? '#FFB800' : '#FF4D6A';
  const glow = pct >= 80 ? '0,212,255' : pct >= 60 ? '255,184,0' : '255,77,106';
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '8px 0' }}>
      <div style={{ flex: 1, minWidth: 0 }}>
        <p style={{ fontSize: '12px', fontWeight: 600, color: C.white, margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {title}
        </p>
        <div style={{ marginTop: '5px', height: '4px', borderRadius: '2px', background: 'rgba(14,32,53,0.9)', overflow: 'hidden' }}>
          <div style={{
            height: '100%', width: `${pct}%`,
            background: `linear-gradient(90deg, ${color}, rgba(${glow},0.7))`,
            borderRadius: '2px',
            boxShadow: `0 0 6px rgba(${glow},0.35)`,
            transition: 'width 0.8s ease',
          }} />
        </div>
      </div>
      <span style={{
        fontSize: '13px', fontWeight: 800, color,
        fontFamily: '"Roboto Mono", monospace',
        minWidth: '38px', textAlign: 'right',
      }}>{pct}%</span>
    </div>
  );
};

const DashboardPage = () => {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const data = await progressService.getDashboardData();
        setDashboardData(data.data);
      } catch (error) {
        toast.error('Failed to fetch dashboard data.');
        console.error(error);
      } finally {
        setLoading(false);
        setTimeout(() => setMounted(true), 50);
      }
    };
    fetchDashboardData();
  }, []);

  if (loading) return <Spinner />;

  if (!dashboardData || !dashboardData.overview) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '400px' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{
            width: '64px', height: '64px', borderRadius: '16px', margin: '0 auto 16px',
            background: 'rgba(0,212,255,0.06)', border: `1px solid ${C.border}`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <TrendingUp style={{ width: '28px', height: '28px', color: C.muted }} />
          </div>
          <p style={{ color: C.muted, fontSize: '14px' }}>No dashboard data available.</p>
        </div>
      </div>
    );
  }

  const ov = dashboardData.overview;
  const completedQuizzes = (dashboardData.recentActivity?.quizzes || []).filter(q => q.completedAt);

  const stats = [
    { label: 'Total Documents', value: ov.totalDocuments, icon: FileText, color: C.cyan, glow: '0,212,255' },
    { label: 'Flashcard Sets', value: ov.totalFlashcardSets, icon: BookOpen, color: C.violet, glow: '155,93,229' },
    { label: 'Total Quizzes', value: ov.totalQuizzes, icon: BrainCircuit, color: C.gold, glow: '255,184,0' },
  ];

  const activities = [
    ...(dashboardData.recentActivity?.documents || []).map(doc => ({
      id: doc._id, description: doc.title, timestamp: doc.lastAccessed,
      link: `/documents/${doc._id}`, type: 'document',
    })),
    ...(dashboardData.recentActivity?.quizzes || []).map(quiz => ({
      id: quiz._id, description: quiz.title, timestamp: quiz.completedAt || quiz.createdAt,
      link: `/quizzes/${quiz._id}`, type: 'quiz',
    })),
  ].sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

  return (
    <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
      {/* Page title */}
      <div style={{
        marginBottom: '28px',
        opacity: mounted ? 1 : 0, transform: mounted ? 'translateY(0)' : 'translateY(12px)',
        transition: 'all 0.5s ease',
      }}>
        <h1 style={{
          fontFamily: '"Roboto Mono", monospace',
          fontSize: '24px', fontWeight: 800, color: C.white,
          margin: 0, marginBottom: '6px', letterSpacing: '-0.3px',
        }}>
          Progress
        </h1>
        <p style={{ color: C.muted, fontSize: '13.5px', margin: 0 }}>
          Track your learning progress and activity
        </p>
      </div>

      {/* Stats */}
      <div style={{
        display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px',
        marginBottom: '24px',
        opacity: mounted ? 1 : 0, transform: mounted ? 'translateY(0)' : 'translateY(16px)',
        transition: 'all 0.5s ease 0.1s',
      }}>
        {stats.map((s, i) => <StatCard key={i} {...s} />)}
      </div>

      {/* Learning Insights */}
      <div style={{
        display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px',
        marginBottom: '24px',
        opacity: mounted ? 1 : 0, transform: mounted ? 'translateY(0)' : 'translateY(16px)',
        transition: 'all 0.5s ease 0.15s',
      }}>
        {/* Study Progress */}
        <div style={{
          borderRadius: '16px', padding: '24px',
          background: 'rgba(8,14,26,0.9)', border: `1px solid ${C.border}`,
          backdropFilter: 'blur(12px)',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '22px' }}>
            <div style={{
              width: '36px', height: '36px', borderRadius: '10px',
              background: 'rgba(0,212,255,0.08)', border: `1px solid rgba(0,212,255,0.15)`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <Target style={{ width: '17px', height: '17px', color: C.cyan }} strokeWidth={2} />
            </div>
            <h3 style={{ fontFamily: '"Roboto Mono", monospace', fontSize: '14px', fontWeight: 700, color: C.white, margin: 0 }}>
              Study Progress
            </h3>
          </div>

          <ProgressBar
            label="Flashcards Reviewed"
            value={ov.reviewedFlashcards}
            max={ov.totalFlashcards}
            color={C.violet}
            glow="155,93,229"
          />
          <ProgressBar
            label="Quizzes Completed"
            value={ov.completedQuizzes}
            max={ov.totalQuizzes}
            color={C.gold}
            glow="255,184,0"
          />

          <div style={{ display: 'flex', gap: '12px', marginTop: '4px' }}>
            <Link
              to="/flashcards/starred"
              style={{
                flex: 1, padding: '10px 14px', borderRadius: '10px',
                background: 'rgba(14,32,53,0.7)', border: `1px solid ${C.border}`,
                display: 'flex', alignItems: 'center', gap: '8px',
                textDecoration: 'none', transition: 'border-color 0.2s ease, background 0.2s ease',
                cursor: 'pointer',
              }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(255,184,0,0.3)'; e.currentTarget.style.background = 'rgba(255,184,0,0.06)'; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = C.border; e.currentTarget.style.background = 'rgba(14,32,53,0.7)'; }}
            >
              <Star style={{ width: '14px', height: '14px', color: C.gold }} strokeWidth={2} />
              <div>
                <p style={{ fontSize: '10px', color: C.muted, margin: 0, textTransform: 'uppercase', letterSpacing: '0.6px', fontWeight: 700 }}>Starred</p>
                <p style={{ fontSize: '18px', fontWeight: 800, color: C.gold, margin: 0, fontFamily: '"Roboto Mono", monospace', lineHeight: 1.2 }}>
                  {ov.starredFlashcards}
                </p>
              </div>
            </Link>
            <div style={{
              flex: 1, padding: '10px 14px', borderRadius: '10px',
              background: 'rgba(14,32,53,0.7)', border: `1px solid ${C.border}`,
              display: 'flex', alignItems: 'center', gap: '8px',
            }}>
              <BrainCircuit style={{ width: '14px', height: '14px', color: C.cyan }} strokeWidth={2} />
              <div>
                <p style={{ fontSize: '10px', color: C.muted, margin: 0, textTransform: 'uppercase', letterSpacing: '0.6px', fontWeight: 700 }}>Avg Score</p>
                <p style={{ fontSize: '18px', fontWeight: 800, color: C.cyan, margin: 0, fontFamily: '"Roboto Mono", monospace', lineHeight: 1.2 }}>
                  {ov.averageScore}%
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Quiz Performance */}
        <div style={{
          borderRadius: '16px', padding: '24px',
          background: 'rgba(8,14,26,0.9)', border: `1px solid ${C.border}`,
          backdropFilter: 'blur(12px)',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '22px' }}>
            <div style={{
              width: '36px', height: '36px', borderRadius: '10px',
              background: 'rgba(155,93,229,0.08)', border: `1px solid rgba(155,93,229,0.15)`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <BrainCircuit style={{ width: '17px', height: '17px', color: C.violet }} strokeWidth={2} />
            </div>
            <h3 style={{ fontFamily: '"Roboto Mono", monospace', fontSize: '14px', fontWeight: 700, color: C.white, margin: 0 }}>
              Quiz Performance
            </h3>
          </div>

          {completedQuizzes.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
              {completedQuizzes.map((quiz, i) => (
                <ScoreBar
                  key={quiz._id || i}
                  title={quiz.title || (quiz.documentId?.title ? `${quiz.documentId.title} Quiz` : `Quiz ${i + 1}`)}
                  score={quiz.score}
                />
              ))}
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '32px 0' }}>
              <div style={{
                width: '48px', height: '48px', borderRadius: '12px', margin: '0 auto 12px',
                background: 'rgba(155,93,229,0.06)', border: `1px solid ${C.border}`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <BrainCircuit style={{ width: '22px', height: '22px', color: C.muted }} strokeWidth={2} />
              </div>
              <p style={{ color: C.muted, fontSize: '13px', margin: 0 }}>No quizzes completed yet</p>
              <p style={{ color: '#3d5a72', fontSize: '11px', marginTop: '4px' }}>Take a quiz to see your performance</p>
            </div>
          )}
        </div>
      </div>

      {/* Recent Activity */}
      <div style={{
        borderRadius: '16px', padding: '24px',
        background: 'rgba(8,14,26,0.9)', border: `1px solid ${C.border}`,
        backdropFilter: 'blur(12px)',
        opacity: mounted ? 1 : 0, transform: mounted ? 'translateY(0)' : 'translateY(16px)',
        transition: 'all 0.5s ease 0.2s',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
          <div style={{
            width: '36px', height: '36px', borderRadius: '10px',
            background: 'rgba(14,32,53,0.8)', border: `1px solid ${C.border}`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <Clock style={{ width: '17px', height: '17px', color: C.muted }} strokeWidth={2} />
          </div>
          <h3 style={{ fontFamily: '"Roboto Mono", monospace', fontSize: '16px', fontWeight: 700, color: C.white, margin: 0 }}>
            Recent Activity
          </h3>
        </div>

        {activities.length > 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {activities.map((activity, index) => (
              <ActivityRow key={activity.id || index} activity={activity} />
            ))}
          </div>
        ) : (
          <div style={{ textAlign: 'center', padding: '40px 0' }}>
            <div style={{
              width: '56px', height: '56px', borderRadius: '14px', margin: '0 auto 14px',
              background: 'rgba(0,212,255,0.06)', border: `1px solid ${C.border}`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <Clock style={{ width: '24px', height: '24px', color: C.muted }} strokeWidth={2} />
            </div>
            <p style={{ color: C.muted, fontSize: '14px', margin: 0 }}>No recent activity yet.</p>
            <p style={{ color: '#3d5a72', fontSize: '12px', marginTop: '4px' }}>Start learning to see your progress here</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default DashboardPage;
