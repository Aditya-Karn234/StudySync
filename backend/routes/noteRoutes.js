import express from 'express';
import { getNote, saveNote } from '../controllers/noteController.js';
import protect from '../middleware/auth.js';

const router = express.Router();

router.get('/:documentId', protect, getNote);
router.put('/:documentId', protect, saveNote);

export default router;
