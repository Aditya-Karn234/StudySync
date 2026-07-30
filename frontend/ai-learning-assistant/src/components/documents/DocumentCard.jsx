import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FileText, Trash2, BookOpen, BrainCircuit, Clock } from "lucide-react";
import moment from "moment";

const formatFileSize = (bytes) => {
  if (bytes === undefined || bytes === null) return "N/A";
  const units = ["B", "KB", "MB", "GB", "TB"];
  let size = bytes, unitIndex = 0;
  while (size >= 1024 && unitIndex < units.length - 1) { size /= 1024; unitIndex++; }
  return `${size.toFixed(1)} ${units[unitIndex]}`;
};

const DocumentCard = ({ document, onDelete }) => {
  const navigate = useNavigate();
  const [hovered, setHovered] = useState(false);

  const handleNavigate = () => navigate(`/documents/${document._id}`);
  const handleDelete = (e) => { e.stopPropagation(); onDelete(document); };

  return (
    <div
      onClick={handleNavigate}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        position: 'relative', borderRadius: '16px', padding: '20px',
        background: hovered ? 'rgba(12,21,36,0.95)' : 'rgba(8,14,26,0.9)',
        border: `1px solid ${hovered ? 'rgba(0,212,255,0.25)' : 'rgba(14,32,53,0.9)'}`,
        boxShadow: hovered ? '0 8px 32px rgba(0,212,255,0.08), 0 0 0 1px rgba(0,212,255,0.1)' : '0 2px 12px rgba(0,0,0,0.3)',
        cursor: 'pointer', display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
        transition: 'all 0.25s ease',
        transform: hovered ? 'translateY(-3px)' : 'translateY(0)',
        backdropFilter: 'blur(16px)',
        overflow: 'hidden',
      }}
    >
      {/* Glow effect */}
      <div style={{
        position: 'absolute', top: 0, left: 0, right: 0, height: '1px',
        background: hovered ? 'linear-gradient(90deg, transparent, rgba(0,212,255,0.4), transparent)' : 'transparent',
        transition: 'all 0.3s ease',
      }} />

      <div>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '12px', marginBottom: '16px' }}>
          <div style={{
            width: '44px', height: '44px', borderRadius: '12px', flexShrink: 0,
            background: 'linear-gradient(135deg, rgba(0,212,255,0.15), rgba(155,93,229,0.15))',
            border: '1px solid rgba(0,212,255,0.2)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            transition: 'all 0.25s ease',
            transform: hovered ? 'scale(1.08)' : 'scale(1)',
            boxShadow: hovered ? '0 0 20px rgba(0,212,255,0.2)' : 'none',
          }}>
            <FileText style={{ width: '20px', height: '20px', color: '#00D4FF' }} strokeWidth={2} />
          </div>
          <button
            onClick={handleDelete}
            style={{
              width: '30px', height: '30px', borderRadius: '8px', flexShrink: 0,
              background: 'transparent', border: '1px solid transparent',
              color: '#6B90A8', cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              opacity: hovered ? 1 : 0,
              transition: 'all 0.2s ease',
            }}
            onMouseEnter={e => { e.currentTarget.style.color = '#FF6B6B'; e.currentTarget.style.background = 'rgba(255,107,107,0.1)'; e.currentTarget.style.borderColor = 'rgba(255,107,107,0.2)'; }}
            onMouseLeave={e => { e.currentTarget.style.color = '#6B90A8'; e.currentTarget.style.background = 'transparent'; e.currentTarget.style.borderColor = 'transparent'; }}
          >
            <Trash2 style={{ width: '14px', height: '14px' }} strokeWidth={2} />
          </button>
        </div>

        <h3 style={{
          fontSize: '14px', fontWeight: 700, color: '#EEF5FF',
          marginBottom: '8px', overflow: 'hidden',
          display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical',
          lineHeight: 1.4,
        }} title={document.title}>
          {document.title}
        </h3>

        {document.fileSize !== undefined && (
          <p style={{ fontSize: '11px', color: '#6B90A8', marginBottom: '12px' }}>
            {formatFileSize(document.fileSize)}
          </p>
        )}

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          {document.flashcardCount !== undefined && (
            <div style={{
              display: 'flex', alignItems: 'center', gap: '5px',
              padding: '4px 10px', borderRadius: '8px',
              background: 'rgba(155,93,229,0.1)', border: '1px solid rgba(155,93,229,0.2)',
            }}>
              <BookOpen style={{ width: '12px', height: '12px', color: '#9B5DE5' }} strokeWidth={2} />
              <span style={{ fontSize: '11px', fontWeight: 700, color: '#9B5DE5' }}>{document.flashcardCount} {document.flashcardCount === 1 ? 'Set' : 'Sets'}</span>
            </div>
          )}
          {document.quizCount !== undefined && (
            <div style={{
              display: 'flex', alignItems: 'center', gap: '5px',
              padding: '4px 10px', borderRadius: '8px',
              background: 'rgba(0,212,255,0.08)', border: '1px solid rgba(0,212,255,0.15)',
            }}>
              <BrainCircuit style={{ width: '12px', height: '12px', color: '#00D4FF' }} strokeWidth={2} />
              <span style={{ fontSize: '11px', fontWeight: 700, color: '#00D4FF' }}>{document.quizCount} Quizzes</span>
            </div>
          )}
        </div>
      </div>

      <div style={{ marginTop: '16px', paddingTop: '14px', borderTop: '1px solid rgba(14,32,53,0.8)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
          <Clock style={{ width: '11px', height: '11px', color: '#6B90A8' }} strokeWidth={2} />
          <span style={{ fontSize: '11px', color: '#6B90A8' }}>
            Uploaded {moment(document.createdAt).fromNow()}
          </span>
        </div>
      </div>
    </div>
  );
};

export default DocumentCard;
