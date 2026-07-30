import Document from '../models/Document.js';
import Flashcard from '../models/Flashcard.js';
import Quiz from '../models/Quiz.js';

// @desc    Get user learning statistics
// @route   GET /api/progress/dashboard
// @access  Private
export const getDashboard = async (req, res, next) => {
  try {
    const userId = req.user._id;

    // Get IDs of documents that actually exist for this user
    const existingDocIds = await Document.find({ userId }).distinct('_id');

    // Count only records tied to existing documents
    const totalDocuments = existingDocIds.length;
    const totalFlashcardSets = await Flashcard.countDocuments({ userId, documentId: { $in: existingDocIds } });
    const totalQuizzes = await Quiz.countDocuments({ userId, documentId: { $in: existingDocIds } });
    const completedQuizzes = await Quiz.countDocuments({ userId, documentId: { $in: existingDocIds }, completedAt: { $ne: null } });

    // Get flashcard statistics (only for existing docs)
    const flashcardSets = await Flashcard.find({ userId, documentId: { $in: existingDocIds } });
    let totalFlashcards = 0;
    let reviewedFlashcards = 0;
    let starredFlashcards = 0;

    flashcardSets.forEach(set => {
      totalFlashcards += set.cards.length;
      reviewedFlashcards += set.cards.filter(c => c.reviewCount > 0).length;
      starredFlashcards += set.cards.filter(c => c.isStarred).length;
    });

    // Get quiz statistics (only for existing docs)
    const quizzes = await Quiz.find({ userId, documentId: { $in: existingDocIds }, completedAt: { $ne: null } });
    const averageScore = quizzes.length > 0
      ? Math.round(quizzes.reduce((sum, q) => sum + q.score, 0) / quizzes.length)
      : 0;

    // Recent activity
    const recentDocuments = await Document.find({ userId })
      .sort({ lastAccessed: -1 })
      .limit(5)
      .select('title fileName lastAccessed status');

    const recentQuizzes = await Quiz.find({ userId, documentId: { $in: existingDocIds } })
      .sort({ createdAt: -1 })
      .limit(5)
      .populate('documentId', 'title')
      .select('title score totalQuestions completedAt');

    res.status(200).json({
      success: true,
      data: {
        overview: {
          totalDocuments,
          totalFlashcardSets,
          totalFlashcards,
          reviewedFlashcards,
          starredFlashcards,
          totalQuizzes,
          completedQuizzes,
          averageScore,
        },
        recentActivity: {
          documents: recentDocuments,
          quizzes: recentQuizzes
        }
      }
    });
  } catch (error) {
    next(error);
  }
};
