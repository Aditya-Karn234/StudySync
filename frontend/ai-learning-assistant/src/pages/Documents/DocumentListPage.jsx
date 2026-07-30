import React, { useState, useEffect } from "react";
import { Plus, Upload, Trash2, FileText, X } from "lucide-react";
import toast from "react-hot-toast";

import documentService from "../../services/documentService";
import Spinner from "../../components/common/Spinner";
import Button from "../../components/common/Button";
import DocumentCard from "../../components/documents/DocumentCard";

const C = {
  cyan: '#00D4FF', white: '#EEF5FF', muted: '#6B90A8',
  border: '#0E2035', elev: '#0C1524',
};

// Shared dark modal input style
const inputStyle = {
  width: '100%', height: '44px', padding: '0 16px',
  background: 'rgba(4,8,15,0.8)', border: '1px solid #0E2035',
  borderRadius: '10px', color: '#EEF5FF', fontSize: '13px',
  outline: 'none', transition: 'border-color 0.2s ease',
  fontFamily: 'inherit', boxSizing: 'border-box',
};

const DocumentListPage = () => {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [mounted, setMounted] = useState(false);

  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [uploadFile, setUploadFile] = useState(null);
  const [uploadTitle, setUploadTitle] = useState("");
  const [uploading, setUploading] = useState(false);

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [selectedDoc, setSelectedDoc] = useState(null);

  const fetchDocuments = async () => {
    try {
      const data = await documentService.getDocuments();
      setDocuments(data);
    } catch (error) {
      toast.error("Failed to fetch documents.");
      console.error(error);
    } finally {
      setLoading(false);
      setTimeout(() => setMounted(true), 50);
    }
  };

  useEffect(() => { fetchDocuments(); }, []);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setUploadFile(file);
      setUploadTitle(file.name.replace(/\.[^/.]+$/, ""));
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!uploadFile || !uploadTitle) { toast.error("Please provide a title and select a file."); return; }
    setUploading(true);
    const formData = new FormData();
    formData.append("file", uploadFile);
    formData.append("title", uploadTitle);
    try {
      await documentService.uploadDocument(formData);
      toast.success("Document uploaded successfully!");
      setIsUploadModalOpen(false);
      setUploadFile(null);
      setUploadTitle("");
      setLoading(true);
      fetchDocuments();
    } catch (error) {
      toast.error(error.message || "Upload failed.");
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteRequest = (doc) => { setSelectedDoc(doc); setIsDeleteModalOpen(true); };

  const handleConfirmDelete = async () => {
    if (!selectedDoc) return;
    setDeleting(true);
    try {
      await documentService.deleteDocument(selectedDoc._id);
      toast.success(`'${selectedDoc.title}' deleted.`);
      setIsDeleteModalOpen(false);
      setSelectedDoc(null);
      setDocuments(documents.filter((d) => d._id !== selectedDoc._id));
    } catch (error) {
      toast.error(error.message || "Failed to delete document.");
    } finally {
      setDeleting(false);
    }
  };

  const renderContent = () => {
    if (loading) return <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '400px' }}><Spinner /></div>;

    if (documents.length === 0) {
      return (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '400px' }}>
          <div style={{ textAlign: 'center', maxWidth: '360px' }}>
            <div style={{
              width: '72px', height: '72px', borderRadius: '18px', margin: '0 auto 20px',
              background: 'linear-gradient(135deg, rgba(0,212,255,0.1), rgba(155,93,229,0.1))',
              border: '1px solid rgba(0,212,255,0.15)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <FileText style={{ width: '32px', height: '32px', color: '#6B90A8' }} strokeWidth={1.5} />
            </div>
            <h3 style={{ fontFamily: '"Roboto Mono", monospace', fontSize: '18px', fontWeight: 700, color: '#EEF5FF', marginBottom: '8px' }}>
              No Documents Yet
            </h3>
            <p style={{ fontSize: '13px', color: '#6B90A8', marginBottom: '24px', lineHeight: 1.6 }}>
              Get started by uploading your first PDF document to begin learning.
            </p>
            <Button onClick={() => setIsUploadModalOpen(true)}>
              <Plus style={{ width: '15px', height: '15px' }} strokeWidth={2.5} />
              Upload Document
            </Button>
          </div>
        </div>
      );
    }

    return (
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '16px' }}>
        {documents.map((doc) => (
          <DocumentCard key={doc._id} document={doc} onDelete={handleDeleteRequest} />
        ))}
      </div>
    );
  };

  return (
    <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
      {/* Header */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        marginBottom: '28px',
        opacity: mounted ? 1 : 0, transform: mounted ? 'translateY(0)' : 'translateY(12px)',
        transition: 'all 0.5s ease',
      }}>
        <div>
          <h1 style={{ fontFamily: '"Roboto Mono", monospace', fontSize: '24px', fontWeight: 800, color: '#EEF5FF', margin: 0, marginBottom: '6px', letterSpacing: '-0.3px' }}>
            My Documents
          </h1>
          <p style={{ color: '#6B90A8', fontSize: '13.5px', margin: 0 }}>
            Manage and organize your learning materials
          </p>
        </div>
        {documents.length > 0 && (
          <Button onClick={() => setIsUploadModalOpen(true)}>
            <Plus style={{ width: '15px', height: '15px' }} strokeWidth={2.5} />
            Upload
          </Button>
        )}
      </div>

      <div style={{
        opacity: mounted ? 1 : 0, transform: mounted ? 'translateY(0)' : 'translateY(16px)',
        transition: 'all 0.5s ease 0.1s',
      }}>
        {renderContent()}
      </div>

      {/* Upload Modal */}
      {isUploadModalOpen && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 50,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          padding: '16px',
          background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)',
        }}>
          <div style={{
            position: 'relative', width: '100%', maxWidth: '480px',
            background: 'rgba(8,14,26,0.97)', backdropFilter: 'blur(20px)',
            border: '1px solid rgba(0,212,255,0.15)',
            borderRadius: '20px', padding: '32px',
            boxShadow: '0 24px 64px rgba(0,0,0,0.6), 0 0 0 1px rgba(0,212,255,0.08)',
          }}>
            {/* Top accent */}
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '1px', background: 'linear-gradient(90deg, transparent, rgba(0,212,255,0.4), transparent)', borderRadius: '20px 20px 0 0' }} />

            <button
              onClick={() => setIsUploadModalOpen(false)}
              style={{
                position: 'absolute', top: '16px', right: '16px',
                width: '32px', height: '32px', borderRadius: '8px',
                background: 'rgba(14,32,53,0.8)', border: '1px solid #0E2035',
                color: '#6B90A8', cursor: 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}
            >
              <X style={{ width: '16px', height: '16px' }} strokeWidth={2} />
            </button>

            <h2 style={{ fontFamily: '"Roboto Mono", monospace', fontSize: '18px', fontWeight: 700, color: '#EEF5FF', margin: '0 0 4px' }}>
              Upload Document
            </h2>
            <p style={{ fontSize: '13px', color: '#6B90A8', margin: '0 0 24px' }}>Add a PDF to your library</p>

            <form onSubmit={handleUpload}>
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#6B90A8', textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: '8px' }}>
                  Document Title
                </label>
                <input
                  type="text"
                  value={uploadTitle}
                  onChange={e => setUploadTitle(e.target.value)}
                  required
                  placeholder="e.g., React Interview Prep"
                  style={inputStyle}
                  onFocus={e => e.target.style.borderColor = 'rgba(0,212,255,0.5)'}
                  onBlur={e => e.target.style.borderColor = '#0E2035'}
                />
              </div>

              <div style={{ marginBottom: '24px' }}>
                <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#6B90A8', textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: '8px' }}>
                  PDF File
                </label>
                <div style={{
                  position: 'relative',
                  border: `2px dashed ${uploadFile ? 'rgba(0,212,255,0.4)' : 'rgba(14,32,53,0.9)'}`,
                  borderRadius: '12px',
                  background: uploadFile ? 'rgba(0,212,255,0.04)' : 'rgba(4,8,15,0.6)',
                  transition: 'all 0.2s ease', cursor: 'pointer',
                }}>
                  <input
                    type="file"
                    onChange={handleFileChange}
                    accept=".pdf"
                    style={{ position: 'absolute', inset: 0, opacity: 0, cursor: 'pointer', zIndex: 1, width: '100%', height: '100%' }}
                  />
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '32px 20px' }}>
                    <div style={{
                      width: '48px', height: '48px', borderRadius: '12px', marginBottom: '12px',
                      background: 'rgba(0,212,255,0.08)', border: '1px solid rgba(0,212,255,0.15)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}>
                      <Upload style={{ width: '22px', height: '22px', color: '#00D4FF' }} strokeWidth={2} />
                    </div>
                    <p style={{ fontSize: '13px', fontWeight: 600, color: uploadFile ? '#00D4FF' : '#6B90A8', margin: '0 0 4px', textAlign: 'center' }}>
                      {uploadFile ? uploadFile.name : 'Click to upload or drag & drop'}
                    </p>
                    <p style={{ fontSize: '11px', color: '#3d5a72', margin: 0 }}>PDF up to 10MB</p>
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '10px' }}>
                <button
                  type="button"
                  onClick={() => setIsUploadModalOpen(false)}
                  disabled={uploading}
                  style={{
                    flex: 1, height: '44px', background: 'rgba(14,32,53,0.6)',
                    border: '1px solid #0E2035', borderRadius: '10px',
                    color: '#6B90A8', fontSize: '13px', fontWeight: 600,
                    cursor: uploading ? 'not-allowed' : 'pointer', transition: 'all 0.2s ease',
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={uploading}
                  style={{
                    flex: 1, height: '44px',
                    background: 'linear-gradient(135deg, #00D4FF, #0099cc)',
                    border: 'none', borderRadius: '10px',
                    color: '#fff', fontSize: '13px', fontWeight: 700,
                    cursor: uploading ? 'not-allowed' : 'pointer',
                    opacity: uploading ? 0.7 : 1,
                    boxShadow: '0 0 20px rgba(0,212,255,0.25)',
                    transition: 'all 0.2s ease',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
                  }}
                >
                  {uploading ? (
                    <>
                      <div style={{ width: '14px', height: '14px', border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />
                      Uploading...
                    </>
                  ) : 'Upload'}
                </button>
              </div>
            </form>
            <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
          </div>
        </div>
      )}

      {/* Delete Modal */}
      {isDeleteModalOpen && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 50,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          padding: '16px',
          background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)',
        }}>
          <div style={{
            position: 'relative', width: '100%', maxWidth: '420px',
            background: 'rgba(8,14,26,0.97)', backdropFilter: 'blur(20px)',
            border: '1px solid rgba(239,68,68,0.15)',
            borderRadius: '20px', padding: '32px',
            boxShadow: '0 24px 64px rgba(0,0,0,0.6)',
          }}>
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '1px', background: 'linear-gradient(90deg, transparent, rgba(239,68,68,0.4), transparent)', borderRadius: '20px 20px 0 0' }} />

            <button
              onClick={() => setIsDeleteModalOpen(false)}
              style={{
                position: 'absolute', top: '16px', right: '16px',
                width: '32px', height: '32px', borderRadius: '8px',
                background: 'rgba(14,32,53,0.8)', border: '1px solid #0E2035',
                color: '#6B90A8', cursor: 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}
            >
              <X style={{ width: '16px', height: '16px' }} strokeWidth={2} />
            </button>

            <div style={{
              width: '48px', height: '48px', borderRadius: '12px', marginBottom: '16px',
              background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <Trash2 style={{ width: '22px', height: '22px', color: '#ef4444' }} strokeWidth={2} />
            </div>

            <h2 style={{ fontFamily: '"Roboto Mono", monospace', fontSize: '18px', fontWeight: 700, color: '#EEF5FF', margin: '0 0 12px' }}>
              Delete Document
            </h2>
            <p style={{ fontSize: '13px', color: '#6B90A8', margin: '0 0 24px', lineHeight: 1.6 }}>
              Are you sure you want to delete{' '}
              <span style={{ color: '#EEF5FF', fontWeight: 600 }}>"{selectedDoc?.title}"</span>?
              {' '}This action cannot be undone.
            </p>

            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                onClick={() => setIsDeleteModalOpen(false)}
                disabled={deleting}
                style={{
                  flex: 1, height: '44px', background: 'rgba(14,32,53,0.6)',
                  border: '1px solid #0E2035', borderRadius: '10px',
                  color: '#6B90A8', fontSize: '13px', fontWeight: 600,
                  cursor: deleting ? 'not-allowed' : 'pointer',
                }}
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmDelete}
                disabled={deleting}
                style={{
                  flex: 1, height: '44px',
                  background: 'linear-gradient(135deg, #ef4444, #dc2626)',
                  border: 'none', borderRadius: '10px',
                  color: '#fff', fontSize: '13px', fontWeight: 700,
                  cursor: deleting ? 'not-allowed' : 'pointer',
                  opacity: deleting ? 0.7 : 1,
                  boxShadow: '0 0 20px rgba(239,68,68,0.2)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
                }}
              >
                {deleting ? (
                  <>
                    <div style={{ width: '14px', height: '14px', border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />
                    Deleting...
                  </>
                ) : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DocumentListPage;
