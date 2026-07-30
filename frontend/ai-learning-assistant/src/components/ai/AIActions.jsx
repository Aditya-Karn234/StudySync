import { useState } from "react";
import { useParams } from "react-router-dom";
import { Sparkles, BookOpen, Lightbulb } from "lucide-react";
import aiService from "../../services/aiService";
import toast from "react-hot-toast";
import MarkdownRenderer from "../common/MarkdownRenderer";
import Modal from "../common/Modal";

const C = { cyan: '#00D4FF', violet: '#9B5DE5', gold: '#FFB800', white: '#EEF5FF', muted: '#6B90A8', border: '#0E2035' };

const AIActions = () => {
  const { id: documentId } = useParams();
  const [loadingAction, setLoadingAction] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalContent, setModalContent] = useState("");
  const [modalTitle, setModalTitle] = useState("");
  const [concept, setConcept] = useState("");

  const handleGenerateSummary = async () => {
    setLoadingAction("summary");
    try {
      const { summary } = await aiService.generateSummary(documentId);
      setModalTitle("Generated Summary");
      setModalContent(summary);
      setIsModalOpen(true);
    } catch {
      toast.error("Failed to generate summary.");
    } finally {
      setLoadingAction(null);
    }
  };

  const handleExplainConcept = async (e) => {
    e.preventDefault();
    if (!concept.trim()) { toast.error("Please enter a concept to explain."); return; }
    setLoadingAction("explain");
    try {
      const { explanation } = await aiService.explainConcept(documentId, concept);
      setModalTitle(`Explanation of "${concept}"`);
      setModalContent(explanation);
      setIsModalOpen(true);
      setConcept("");
    } catch {
      toast.error("Failed to explain concept.");
    } finally {
      setLoadingAction(null);
    }
  };

  const actionCardStyle = (hovered) => ({
    padding: '20px', borderRadius: '14px',
    background: hovered ? 'rgba(12,21,36,0.9)' : 'rgba(8,14,26,0.6)',
    border: `1px solid ${hovered ? 'rgba(0,212,255,0.2)' : C.border}`,
    transition: 'all 0.2s ease',
  });

  const [hoveredSummary, setHoveredSummary] = useState(false);
  const [hoveredExplain, setHoveredExplain] = useState(false);

  const btnStyle = (loading) => ({
    height: '40px', padding: '0 18px', flexShrink: 0,
    background: 'linear-gradient(135deg, #00D4FF, #0099cc)',
    border: 'none', borderRadius: '9px',
    color: '#fff', fontSize: '13px', fontWeight: 700,
    cursor: loading ? 'not-allowed' : 'pointer',
    opacity: loading ? 0.6 : 1,
    boxShadow: '0 0 16px rgba(0,212,255,0.2)',
    transition: 'all 0.2s ease',
    display: 'flex', alignItems: 'center', gap: '7px',
    whiteSpace: 'nowrap',
  });

  return (
    <>
      <div style={{
        background: 'rgba(8,14,26,0.9)', border: `1px solid ${C.border}`,
        borderRadius: '16px', overflow: 'hidden', backdropFilter: 'blur(12px)',
      }}>
        {/* Header */}
        <div style={{
          padding: '18px 22px', borderBottom: `1px solid ${C.border}`,
          background: 'rgba(4,8,15,0.5)',
          display: 'flex', alignItems: 'center', gap: '12px',
        }}>
          <div style={{
            width: '38px', height: '38px', borderRadius: '10px',
            background: 'linear-gradient(135deg, rgba(0,212,255,0.15), rgba(155,93,229,0.15))',
            border: '1px solid rgba(0,212,255,0.2)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 0 16px rgba(0,212,255,0.1)',
          }}>
            <Sparkles style={{ width: '17px', height: '17px', color: C.cyan }} strokeWidth={2} />
          </div>
          <div>
            <h3 style={{ fontFamily: '"Roboto Mono", monospace', fontSize: '15px', fontWeight: 700, color: C.white, margin: 0 }}>
              AI Assistant
            </h3>
            <p style={{ fontSize: '11px', color: C.muted, margin: 0 }}>Powered by advanced AI</p>
          </div>
        </div>

        <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {/* Generate Summary */}
          <div
            style={actionCardStyle(hoveredSummary)}
            onMouseEnter={() => setHoveredSummary(true)}
            onMouseLeave={() => setHoveredSummary(false)}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '16px' }}>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                  <div style={{
                    width: '30px', height: '30px', borderRadius: '8px',
                    background: 'rgba(0,212,255,0.1)', border: '1px solid rgba(0,212,255,0.15)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}>
                    <BookOpen style={{ width: '14px', height: '14px', color: C.cyan }} strokeWidth={2} />
                  </div>
                  <h4 style={{ fontSize: '14px', fontWeight: 700, color: C.white, margin: 0 }}>Generate Summary</h4>
                </div>
                <p style={{ fontSize: '12.5px', color: C.muted, margin: 0, lineHeight: 1.5 }}>
                  Get a concise summary of the entire document.
                </p>
              </div>
              <button
                onClick={handleGenerateSummary}
                disabled={loadingAction === "summary"}
                style={btnStyle(loadingAction === "summary")}
              >
                {loadingAction === "summary" ? (
                  <>
                    <div style={{ width: '13px', height: '13px', border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />
                    Loading...
                  </>
                ) : 'Summarize'}
              </button>
            </div>
          </div>

          {/* Explain Concept */}
          <div
            style={actionCardStyle(hoveredExplain)}
            onMouseEnter={() => setHoveredExplain(true)}
            onMouseLeave={() => setHoveredExplain(false)}
          >
            <form onSubmit={handleExplainConcept}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                <div style={{
                  width: '30px', height: '30px', borderRadius: '8px',
                  background: 'rgba(255,184,0,0.1)', border: '1px solid rgba(255,184,0,0.15)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  <Lightbulb style={{ width: '14px', height: '14px', color: C.gold }} strokeWidth={2} />
                </div>
                <h4 style={{ fontSize: '14px', fontWeight: 700, color: C.white, margin: 0 }}>Explain a Concept</h4>
              </div>
              <p style={{ fontSize: '12.5px', color: C.muted, margin: '0 0 14px', lineHeight: 1.5 }}>
                Enter a topic or concept from the document to get a detailed explanation.
              </p>
              <div style={{ display: 'flex', gap: '10px' }}>
                <input
                  type="text"
                  value={concept}
                  onChange={e => setConcept(e.target.value)}
                  placeholder="e.g., 'React Hooks'"
                  disabled={loadingAction === "explain"}
                  style={{
                    flex: 1, height: '40px', padding: '0 14px',
                    background: 'rgba(4,8,15,0.8)', border: `1px solid ${C.border}`,
                    borderRadius: '9px', color: C.white, fontSize: '13px',
                    outline: 'none', fontFamily: 'inherit', transition: 'border-color 0.2s ease',
                  }}
                  onFocus={e => e.target.style.borderColor = 'rgba(0,212,255,0.5)'}
                  onBlur={e => e.target.style.borderColor = C.border}
                />
                <button
                  type="submit"
                  disabled={loadingAction === "explain" || !concept.trim()}
                  style={btnStyle(loadingAction === "explain" || !concept.trim())}
                >
                  {loadingAction === "explain" ? (
                    <>
                      <div style={{ width: '13px', height: '13px', border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />
                      Loading...
                    </>
                  ) : 'Explain'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={modalTitle}>
        <div style={{ maxHeight: '60vh', overflowY: 'auto', fontSize: '13.5px', color: '#c8d8ea', lineHeight: 1.7 }}>
          <MarkdownRenderer content={modalContent} />
        </div>
      </Modal>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </>
  );
};

export default AIActions;
