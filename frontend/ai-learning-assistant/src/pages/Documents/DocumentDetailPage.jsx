import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import documentService from '../../services/documentService';
import Spinner from '../../components/common/Spinner';
import toast from 'react-hot-toast';
import { ArrowLeft, ExternalLink } from 'lucide-react';
import Tabs from '../../components/common/Tabs';
import ChatInterface from '../../components/chat/ChatInterface';
import AIActions from '../../components/ai/AIActions';
import FlashcardManager from '../../components/flashcards/FlashcardManager';
import QuizManager from '../../components/quizzes/QuizManager';
import NotesEditor from '../../components/notes/NotesEditor';

const C = { cyan: '#00D4FF', white: '#EEF5FF', muted: '#6B90A8', border: '#0E2035' };

const DocumentDetailPage = () => {
  const { id } = useParams();
  const [document, setDocument] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('Content');

  useEffect(() => {
    const fetchDocumentDetails = async () => {
      try {
        const data = await documentService.getDocumentById(id);
        setDocument(data);
      } catch (error) {
        toast.error('Failed to fetch document details.');
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchDocumentDetails();
  }, [id]);

  const getPdfUrl = () => {
    if (!document?.data?.filePath) return null;
    const filePath = document.data.filePath;
    let rawUrl;
    if (filePath.startsWith('http://') || filePath.startsWith('https://')) {
      rawUrl = filePath;
    } else {
      const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:8000';
      rawUrl = `${baseUrl}${filePath.startsWith('/') ? '' : '/'}${filePath}`;
    }
    return `https://docs.google.com/viewer?url=${encodeURIComponent(rawUrl)}&embedded=true`;
  };

  const renderContent = () => {
    if (loading) return <Spinner />;
    if (!document?.data?.filePath) {
      return <div style={{ textAlign: 'center', padding: '32px', color: C.muted }}>PDF not available.</div>;
    }
    const pdfUrl = getPdfUrl();
    return (
      <div style={{ borderRadius: '14px', overflow: 'hidden', border: `1px solid ${C.border}`, background: 'rgba(8,14,26,0.6)' }}>
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '12px 18px', borderBottom: `1px solid ${C.border}`,
          background: 'rgba(8,14,26,0.8)',
        }}>
          <span style={{ fontSize: '13px', fontWeight: 600, color: C.muted }}>Document Viewer</span>
          <a
            href={pdfUrl}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: 'inline-flex', alignItems: 'center', gap: '5px',
              fontSize: '12px', fontWeight: 600, color: C.cyan, textDecoration: 'none',
              transition: 'opacity 0.2s',
            }}
          >
            <ExternalLink size={13} strokeWidth={2} />
            Open in new tab
          </a>
        </div>
        <div style={{ padding: '2px', background: 'rgba(4,8,15,0.8)' }}>
          <iframe
            src={pdfUrl}
            style={{ width: '100%', height: '70vh', border: 'none', display: 'block', colorScheme: 'light' }}
            title="PDF Viewer"
          />
        </div>
      </div>
    );
  };

  const tabs = [
    { name: 'Content',    label: 'Content',    content: renderContent() },
    { name: 'Chat',       label: 'Chat',       content: <ChatInterface /> },
    { name: 'AI Actions', label: 'AI Actions', content: <AIActions /> },
    { name: 'Flashcards', label: 'Flashcards', content: <FlashcardManager documentId={id} /> },
    { name: 'Quizzes',   label: 'Quizzes',    content: <QuizManager documentId={id} /> },
    { name: 'Notes',     label: 'Notes',      content: <NotesEditor documentId={id} /> },
  ];

  if (loading) return <Spinner />;

  if (!document) {
    return <div style={{ textAlign: 'center', padding: '32px', color: C.muted }}>Document not found.</div>;
  }

  return (
    <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
      <Link
        to="/documents"
        style={{
          display: 'inline-flex', alignItems: 'center', gap: '6px',
          fontSize: '13px', fontWeight: 600, color: C.muted, textDecoration: 'none',
          marginBottom: '16px', transition: 'color 0.2s',
        }}
        onMouseEnter={e => e.currentTarget.style.color = C.white}
        onMouseLeave={e => e.currentTarget.style.color = C.muted}
      >
        <ArrowLeft size={15} strokeWidth={2.5} />
        Back to Documents
      </Link>

      <h1 style={{
        fontFamily: '"Roboto Mono", monospace',
        fontSize: '22px', fontWeight: 800, color: C.white,
        marginBottom: '20px', letterSpacing: '-0.3px',
      }}>
        {document.data.title}
      </h1>

      <Tabs tabs={tabs} activeTab={activeTab} setActiveTab={setActiveTab} />
    </div>
  );
};

export default DocumentDetailPage;
