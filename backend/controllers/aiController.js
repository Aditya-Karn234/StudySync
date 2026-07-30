import Document from '../models/Document.js';
import Flashcard from '../models/Flashcard.js';
import Quiz from '../models/Quiz.js';
import ChatHistory from '../models/ChatHistory.js';
import * as groqService from '../utils/groqService.js';
import { findRelevantChunks } from '../utils/textChunker.js';
import { similaritySearch } from '../utils/vectorStore.js';

// @desc    Generate flashcards from document
// @route   POST /api/ai/generate-flashcards
// @access  Private
export const generateFlashcards = async (req, res, next) => {
  try {
    const { documentId, topic, count = 10 } = req.body;

    if (!documentId || !topic) {
      return res.status(400).json({
        success: false,
        error: 'Please provide documentId and topic',
        statusCode: 400
      });
    }

    const document = await Document.findOne({
      _id: documentId,
      userId: req.user._id,
      status: 'ready'
    });

    if (!document) {
      return res.status(404).json({
        success: false,
        error: 'Document not found or not ready',
        statusCode: 404
      });
    }

    // Pull relevant context via vector search; fall back gracefully
    let context = '';
    try {
      const vectorResults = await similaritySearch(document._id, req.user._id, topic, 6);
      context = vectorResults.join('\n\n');
    } catch {
      // No embeddings — Groq will use general knowledge
    }

    // Generate flashcards using Groq
    const cards = await groqService.generateFlashcards(
      topic,
      context,
      parseInt(count)
    );

    // Save to database
    const flashcardSet = await Flashcard.create({
      userId: req.user._id,
      documentId: document._id,
      cards: cards.map(card => ({
        question: card.question,
        answer: card.answer,
        difficulty: card.difficulty,
        reviewCount: 0,
        isStarred: false
      }))
    });

    res.status(201).json({
      success: true,
      data: flashcardSet,
      message: 'Flashcards generated successfully'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Generate quiz from document
// @route   POST /api/ai/generate-quiz
// @access  Private
export const generateQuiz = async (req, res, next) => {
  try {
    const { documentId, topic, numQuestions = 5, title: customTitle } = req.body;

    if (!documentId || !topic) {
      return res.status(400).json({
        success: false,
        error: 'Please provide documentId and topic',
        statusCode: 400
      });
    }

    const document = await Document.findOne({
      _id: documentId,
      userId: req.user._id,
      status: 'ready'
    });

    if (!document) {
      return res.status(404).json({
        success: false,
        error: 'Document not found or not ready',
        statusCode: 404
      });
    }

    // Pull relevant context via vector search; fall back gracefully
    let context = '';
    try {
      const vectorResults = await similaritySearch(document._id, req.user._id, topic, 6);
      context = vectorResults.join('\n\n');
    } catch {
      // No embeddings — Groq will use general knowledge
    }

    // Generate quiz using Groq
    const questions = await groqService.generateQuiz(
      topic,
      context,
      parseInt(numQuestions)
    );

    // Auto-number quiz per document
    const existingCount = await Quiz.countDocuments({ userId: req.user._id, documentId: document._id });

    // Save to database
    const quiz = await Quiz.create({
      userId: req.user._id,
      documentId: document._id,
      title: customTitle || `${topic} — Quiz ${existingCount + 1}`,
      questions: questions,
      totalQuestions: questions.length,
      userAnswers: [],
      score: 0
    });

    res.status(201).json({
      success: true,
      data: quiz,
      message: 'Quiz generated successfully'
    });
  } catch (error) {
    next(error)
  }
};

// @desc    Generate document summary
// @route   POST /api/ai/generate-summary
// @access  Private
export const generateSummary = async (req, res, next) => {
  try {
    const { documentId } = req.body;

    if (!documentId) {
      return res.status(400).json({
        success: false,
        error: 'Please provide documentId',
        statusCode: 400
      });
    }

    const document = await Document.findOne({
      _id: documentId,
      userId: req.user._id,
      status: 'ready'
    });

    if (!document) {
      return res.status(404).json({
        success: false,
        error: 'Document not found or not ready',
        statusCode: 404
      });
    }

    // If summary already exists in DB, return it directly
    if (document.summary && document.summary.trim().length > 0) {
      return res.status(200).json({
        success: true,
        data: {
          documentId: document._id,
          title: document.title,
          summary: document.summary
        },
        message: 'Summary fetched successfully from database'
      });
    }

    // Otherwise generate summary using Groq
    const summary = await groqService.generateSummary(document.extractedText);

    // Save generated summary in DB for future requests
    document.summary = summary;
    document.summaryGeneratedAt = new Date();
    await document.save();

    res.status(200).json({
      success: true,
      data: {
        documentId: document._id,
        title: document.title,
        summary
      },
      message: 'Summary generated successfully'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Chat with document
// @route   POST /api/ai/chat
// @access  Private
export const chat = async (req, res, next) => {
  try {
    const { documentId, question } = req.body;

    if (!documentId || !question) {
      return res.status(400).json({
        success: false,
        error: 'Please provide documentId and question',
        statusCode: 400
      });
    }

    const document = await Document.findOne({
      _id: documentId,
      userId: req.user._id,
      status: 'ready'
    });

    if (!document) {
      return res.status(404).json({
        success: false,
        error: 'Document not found or not ready',
        statusCode: 404
      });
    }

    // Find relevant chunks — vector search with keyword fallback for old docs
    let contextChunks;
    let chunkIndices = [];
    try {
      const vectorResults = await similaritySearch(document._id, req.user._id, question, 4);
      if (vectorResults.length > 0) {
        contextChunks = vectorResults.map(content => ({ content }));
      } else {
        // Fallback: old document without embeddings
        const kwChunks = findRelevantChunks(document.chunks, question, 3);
        contextChunks = kwChunks;
        chunkIndices = kwChunks.map(c => c.chunkIndex);
      }
    } catch {
      // Vector search unavailable — fall back to keyword search
      const kwChunks = findRelevantChunks(document.chunks, question, 3);
      contextChunks = kwChunks;
      chunkIndices = kwChunks.map(c => c.chunkIndex);
    }

    // Get or create chat history
    let chatHistory = await ChatHistory.findOne({
      userId: req.user._id,
      documentId: document._id
    });

    if (!chatHistory) {
      chatHistory = await ChatHistory.create({
        userId: req.user._id,
        documentId: document._id,
        messages: []
      });
    }

    // Generate response using Groq
    const answer = await groqService.chatWithContext(question, contextChunks);

    // Save conversation
    chatHistory.messages.push(
      {
        role: 'user',
        content: question,
        timestamp: new Date(),
        relevantChunks: []
      },
      {
        role: 'assistant',
        content: answer,
        timestamp: new Date(),
        relevantChunks: chunkIndices
      }
    );

    await chatHistory.save();

    res.status(200).json({
      success: true,
      data: {
        question,
        answer,
        relevantChunks: chunkIndices,
        chatHistoryId: chatHistory._id
      },
      message: 'Response generated successfully'
    });
  } catch (error) {
    next(error)
  }
};

// @desc    Explain concept from document
// @route   POST /api/ai/explain-concept
// @access  Private
export const explainConcept = async (req, res, next) => {
  try {
    const { documentId, concept } = req.body;

    if (!documentId || !concept) {
      return res.status(400).json({
        success: false,
        error: 'Please provide documentId and concept',
        statusCode: 400
      });
    }

    const document = await Document.findOne({
      _id: documentId,
      userId: req.user._id,
      status: 'ready'
    });

    if (!document) {
      return res.status(404).json({
        success: false,
        error: 'Document not found or not ready',
        statusCode: 404
      });
    }

    // Find relevant chunks — vector search with keyword fallback for old docs
    let contextChunks;
    try {
      const vectorResults = await similaritySearch(document._id, req.user._id, concept, 3);
      if (vectorResults.length > 0) {
        contextChunks = vectorResults;
      } else {
        contextChunks = findRelevantChunks(document.chunks, concept, 3).map(c => c.content);
      }
    } catch {
      contextChunks = findRelevantChunks(document.chunks, concept, 3).map(c => c.content);
    }
    const context = contextChunks.join('\n\n');

    // Generate explanation using Groq
    const explanation = await groqService.explainConcept(concept, context);

    res.status(200).json({
      success: true,
      data: {
        concept,
        explanation,
        relevantChunks: []
      },
      message: 'Explanation generated successfully'
    });
  } catch (error) {
    next(error)
  }
};

// @desc    Get chat history for a document
// @route   GET /api/ai/chat-history/:documentId
// @access  Private
export const getChatHistory = async (req, res, next) => {
   try {
    const { documentId } = req.params;

    if (!documentId) {
      return res.status(400).json({
        success: false,
        error: 'Please provide documentId',
        statusCode: 400
      });
    }

    const chatHistory = await ChatHistory.findOne({
      userId: req.user._id,
      documentId: documentId
    }).select('messages'); // Only retrieve the messages array

    if (!chatHistory) {
      return res.status(200).json({
        success: true,
        data: [], // Return an empty array if no chat history found
        message: 'No chat history found for this document'
      });
    }

    res.status(200).json({
      success: true,
      data: chatHistory.messages,
      message: 'Chat history retrieved successfully'
    });
  } catch (error) {
    next(error)
  }
};