import express from 'express';
import { body, validationResult } from 'express-validator';
import {
  register,
  login,
  getProfile,
  updateProfile,
  changePassword,
  uploadAvatar,
} from '../controllers/authController.js';
import protect from '../middleware/auth.js';
import { avatarUpload } from '../config/multer.js';

const router = express.Router();

// Returns the first validation error as a clean 400 response
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      error: errors.array()[0].msg,
      statusCode: 400,
    });
  }
  next();
};

// Validation middleware
const registerValidation = [
  body('username')
    .trim()
    .isLength({ min: 3 })
    .withMessage('Username must be at least 3 characters'),
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email'),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters')
];

const loginValidation = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email'),
  body('password')
    .notEmpty()
    .withMessage('Password is required')
];

// Public routes
router.post('/register', registerValidation, handleValidationErrors, register);
router.post('/login', loginValidation, handleValidationErrors, login);

// Protected routes
router.get('/profile', protect, getProfile);
router.put('/profile', protect, updateProfile);
router.post('/change-password', protect, changePassword);
router.post('/upload-avatar', protect, avatarUpload.single('avatar'), uploadAvatar);

export default router;