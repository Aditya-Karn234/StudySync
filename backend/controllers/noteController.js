import Note from '../models/Note.js';
import Document from '../models/Document.js';

// @desc    Get note for a document (creates empty one if none exists)
// @route   GET /api/notes/:documentId
// @access  Private
export const getNote = async (req, res, next) => {
  try {
    const { documentId } = req.params;

    // Verify the document belongs to the user
    const doc = await Document.findOne({ _id: documentId, userId: req.user._id });
    if (!doc) {
      return res.status(404).json({ success: false, error: 'Document not found', statusCode: 404 });
    }

    const note = await Note.findOne({ userId: req.user._id, documentId });
    res.status(200).json({ success: true, data: note || { content: '' } });
  } catch (error) {
    next(error);
  }
};

// @desc    Save (upsert) note for a document
// @route   PUT /api/notes/:documentId
// @access  Private
export const saveNote = async (req, res, next) => {
  try {
    const { documentId } = req.params;
    const { content } = req.body;

    const doc = await Document.findOne({ _id: documentId, userId: req.user._id });
    if (!doc) {
      return res.status(404).json({ success: false, error: 'Document not found', statusCode: 404 });
    }

    const note = await Note.findOneAndUpdate(
      { userId: req.user._id, documentId },
      { content },
      { upsert: true, new: true }
    );

    res.status(200).json({ success: true, data: note });
  } catch (error) {
    next(error);
  }
};
