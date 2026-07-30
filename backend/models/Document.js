import mongoose from 'mongoose';

const documentSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  title: {
    type: String,
    required: [true, 'Please provide a document title'],
    trim: true
  },
  fileName: {
    type: String,
    required: true
  },
  filePath: {
    type: String,
    required: true
  },
  cloudinaryId: {
    type: String,
    default: ''
  },
  fileSize: {
    type: Number,
    required: true
  },
  extractedText: {
    type: String,
    default: ''
  },
  chunks: [{
    content: {
      type: String,
      required: true
    },
    pageNumber: {
      type: Number,
      default: 0
    },
    chunkIndex: {
      type: Number,
      required: true
    }
  }],

  // Stores the generated summary so we do not call the AI again for the same document
  summary: {
    type: String,
    default: ''
  },

  // Stores when the summary was generated
  summaryGeneratedAt: {
    type: Date,
    default: null
  },

  uploadDate: {
    type: Date,
    default: Date.now
  },
  lastAccessed: {
    type: Date,
    default: Date.now
  },
  status: {
    type: String,
    enum: ['processing', 'ready', 'failed'],
    default: 'processing'
  }
}, {
  timestamps: true
});

// Index for faster queries
documentSchema.index({ userId: 1, uploadDate: -1 });

const Document = mongoose.model('Document', documentSchema);

export default Document;