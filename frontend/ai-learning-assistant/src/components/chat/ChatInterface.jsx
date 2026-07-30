import React, { useState, useEffect, useRef } from 'react';
import { Send, MessageSquare, Sparkles } from 'lucide-react';
import { useParams } from 'react-router-dom';
import aiService from '../../services/aiService';
import { useAuth } from '../../context/AuthContext';
import Spinner from '../common/Spinner';
import MarkdownRenderer from '../common/MarkdownRenderer';

const C = {
  cyan: '#00D4FF', violet: '#9B5DE5', white: '#EEF5FF',
  muted: '#6B90A8', border: '#0E2035',
};

const ChatInterface = () => {
  const { id: documentId } = useParams();
  const { user } = useAuth();
  const [history, setHistory] = useState([]);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });

  useEffect(() => {
    const fetchChatHistory = async () => {
      try {
        const response = await aiService.getChatHistory(documentId);
        setHistory(response.data);
      } catch (error) {
        console.error('Failed to fetch chat history:', error);
      } finally {
        setInitialLoading(false);
      }
    };
    fetchChatHistory();
  }, [documentId]);

  useEffect(() => { scrollToBottom(); }, [history]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!message.trim()) return;
    const userMessage = { role: 'user', content: message, timestamp: new Date() };
    setHistory(prev => [...prev, userMessage]);
    setMessage('');
    setLoading(true);
    try {
      const response = await aiService.chat(documentId, userMessage.content);
      setHistory(prev => [...prev, {
        role: 'assistant', content: response.data.answer,
        timestamp: new Date(), relevantChunks: response.data.relevantChunks,
      }]);
    } catch {
      setHistory(prev => [...prev, {
        role: 'assistant', content: 'Sorry, I encountered an error. Please try again.',
        timestamp: new Date(),
      }]);
    } finally {
      setLoading(false);
    }
  };

  const renderMessage = (msg, index) => {
    const isUser = msg.role === 'user';
    return (
      <div key={index} style={{
        display: 'flex',
        flexDirection: isUser ? 'row-reverse' : 'row',
        alignItems: 'flex-start',
        gap: '12px',
        margin: '16px 0',
      }}>
        {/* Avatar */}
        <div style={{
          width: '36px', height: '36px', borderRadius: '10px', flexShrink: 0,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          ...(isUser ? {
            background: user?.profileImage ? 'transparent' : `linear-gradient(135deg, ${C.violet}, rgba(155,93,229,0.7))`,
            fontSize: '14px', fontWeight: 800, color: '#fff',
            boxShadow: '0 4px 12px rgba(155,93,229,0.3)',
            overflow: 'hidden', padding: 0,
          } : {
            background: 'linear-gradient(135deg, rgba(0,212,255,0.2), rgba(155,93,229,0.15))',
            border: '1px solid rgba(0,212,255,0.3)',
            boxShadow: '0 4px 12px rgba(0,212,255,0.12)',
          }),
        }}>
          {isUser
            ? (user?.profileImage
                ? <img src={user.profileImage} alt="avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                : (user?.username?.charAt(0).toUpperCase() || 'U'))
            : <Sparkles style={{ width: '16px', height: '16px', color: C.cyan }} strokeWidth={2} />
          }
        </div>

        {/* Bubble */}
        <div style={{
          maxWidth: '72%',
          ...(isUser ? {
            background: 'linear-gradient(135deg, rgba(155,93,229,0.18), rgba(0,212,255,0.1))',
            border: '1px solid rgba(155,93,229,0.25)',
            borderRadius: '16px 4px 16px 16px',
            padding: '12px 16px',
          } : {
            background: 'rgba(14,26,46,0.9)',
            border: '1px solid rgba(0,212,255,0.12)',
            borderLeft: '3px solid rgba(0,212,255,0.4)',
            borderRadius: '4px 16px 16px 16px',
            padding: '14px 18px',
          }),
        }}>
          {isUser ? (
            <p style={{ fontSize: '14px', color: '#f0f6ff', margin: 0, lineHeight: 1.65, fontWeight: 500 }}>
              {msg.content}
            </p>
          ) : (
            <div style={{ fontSize: '14px', color: '#e8f4ff', lineHeight: 1.75 }}>
              <MarkdownRenderer content={msg.content} />
            </div>
          )}
        </div>
      </div>
    );
  };

  if (initialLoading) {
    return (
      <div style={{
        display: 'flex', flexDirection: 'column', height: '70vh',
        background: 'rgba(8,14,26,0.9)', border: `1px solid ${C.border}`,
        borderRadius: '16px', alignItems: 'center', justifyContent: 'center',
      }}>
        <Spinner />
        <p style={{ color: C.muted, fontSize: '13px', marginTop: '4px' }}>Loading conversation...</p>
      </div>
    );
  }

  return (
    <div style={{
      display: 'flex', flexDirection: 'column', height: '70vh',
      background: 'rgba(6,11,22,0.97)',
      border: `1px solid ${C.border}`,
      borderRadius: '16px', overflow: 'hidden',
    }}>
      {/* Messages */}
      <div style={{
        flex: 1, padding: '20px 24px', overflowY: 'auto',
        background: 'transparent',
        scrollbarWidth: 'thin', scrollbarColor: '#0E2035 transparent',
      }}>
        {history.length === 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', textAlign: 'center' }}>
            <div style={{
              width: '60px', height: '60px', borderRadius: '18px', marginBottom: '20px',
              background: 'linear-gradient(135deg, rgba(0,212,255,0.12), rgba(155,93,229,0.1))',
              border: '1px solid rgba(0,212,255,0.2)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 0 30px rgba(0,212,255,0.08)',
            }}>
              <MessageSquare style={{ width: '26px', height: '26px', color: C.cyan }} strokeWidth={1.5} />
            </div>
            <h3 style={{ fontFamily: '"Roboto Mono", monospace', fontSize: '16px', fontWeight: 700, color: '#e8f4ff', margin: '0 0 8px' }}>
              Start a conversation
            </h3>
            <p style={{ fontSize: '13px', color: C.muted, margin: 0, lineHeight: 1.6, maxWidth: '280px' }}>
              Ask me anything about this document and I'll help you understand it.
            </p>
          </div>
        ) : (
          history.map(renderMessage)
        )}
        <div ref={messagesEndRef} />

        {/* Typing indicator */}
        {loading && (
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', margin: '16px 0' }}>
            <div style={{
              width: '36px', height: '36px', borderRadius: '10px', flexShrink: 0,
              background: 'linear-gradient(135deg, rgba(0,212,255,0.2), rgba(155,93,229,0.15))',
              border: '1px solid rgba(0,212,255,0.3)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <Sparkles style={{ width: '16px', height: '16px', color: C.cyan }} strokeWidth={2} />
            </div>
            <div style={{
              padding: '14px 18px', borderRadius: '4px 16px 16px 16px',
              background: 'rgba(14,26,46,0.9)',
              border: '1px solid rgba(0,212,255,0.12)',
              borderLeft: '3px solid rgba(0,212,255,0.4)',
              display: 'flex', alignItems: 'center', gap: '5px',
            }}>
              {[0, 160, 320].map(delay => (
                <span key={delay} style={{
                  width: '7px', height: '7px', borderRadius: '50%',
                  background: C.cyan, display: 'inline-block',
                  animation: 'chatBounce 1.1s ease-in-out infinite',
                  animationDelay: `${delay}ms`,
                }} />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Input bar */}
      <div style={{
        padding: '14px 18px',
        borderTop: '1px solid rgba(14,32,53,0.8)',
        background: 'rgba(4,8,15,0.7)',
      }}>
        <form onSubmit={handleSendMessage} style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <input
            type="text"
            value={message}
            onChange={e => setMessage(e.target.value)}
            placeholder="Ask a question about this document..."
            disabled={loading}
            style={{
              flex: 1, height: '46px', padding: '0 18px',
              background: 'rgba(10,20,38,0.9)',
              border: '1px solid rgba(14,32,53,0.9)',
              borderRadius: '12px',
              color: '#e8f4ff',
              fontSize: '13.5px',
              outline: 'none', fontFamily: 'inherit',
              transition: 'border-color 0.2s ease',
              opacity: loading ? 0.6 : 1,
            }}
            onFocus={e => e.target.style.borderColor = 'rgba(0,212,255,0.4)'}
            onBlur={e => e.target.style.borderColor = 'rgba(14,32,53,0.9)'}
          />
          <button
            type="submit"
            disabled={loading || !message.trim()}
            style={{
              width: '46px', height: '46px', borderRadius: '12px', flexShrink: 0,
              background: loading || !message.trim()
                ? 'rgba(14,32,53,0.8)'
                : 'linear-gradient(135deg, #00D4FF, #0094cc)',
              border: `1px solid ${loading || !message.trim() ? 'rgba(14,32,53,0.9)' : 'transparent'}`,
              cursor: loading || !message.trim() ? 'not-allowed' : 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: loading || !message.trim() ? 'none' : '0 0 20px rgba(0,212,255,0.3)',
              transition: 'all 0.2s ease',
            }}
          >
            <Send style={{ width: '18px', height: '18px', color: loading || !message.trim() ? C.muted : '#fff' }} strokeWidth={2} />
          </button>
        </form>
      </div>

      <style>{`
        @keyframes chatBounce {
          0%, 100% { transform: translateY(0); opacity: 0.3; }
          50% { transform: translateY(-5px); opacity: 1; }
        }
      `}</style>
    </div>
  );
};

export default ChatInterface;
