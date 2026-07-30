import mongoose from 'mongoose';

const noteSchema = new mongoose.Schema({
  userId:     { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  documentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Document', required: true, index: true },
  content:    { type: String, default: '' },
}, { timestamps: true });

// One note per user per document
noteSchema.index({ userId: 1, documentId: 1 }, { unique: true });

const Note = mongoose.model('Note', noteSchema);
export default Note;
