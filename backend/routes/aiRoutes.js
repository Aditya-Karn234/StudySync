import express from 'express';
import {
  generateFlashcards,
  generateQuiz,
  generateSummary,
  chat,
  explainConcept,
  getChatHistory
} from '../controllers/aiController.js';
import protect from '../middleware/auth.js';

import {
  flashcardRateLimiter,
  quizRateLimiter,
  summaryRateLimiter,
  chatRateLimiter,
  explainConceptRateLimiter
} from '../middleware/rateLimiter.js';

const router = express.Router();

router.use(protect);

router.post('/generate-flashcards', flashcardRateLimiter, generateFlashcards);
router.post('/generate-quiz', quizRateLimiter, generateQuiz);
router.post('/generate-summary', summaryRateLimiter, generateSummary);
router.post('/chat', chatRateLimiter, chat);
router.post('/explain-concept', explainConceptRateLimiter, explainConcept);

// Chat history is just a DB read, so no AI rate limit needed
router.get('/chat-history/:documentId', getChatHistory);

export default router;