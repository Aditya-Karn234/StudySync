import multer from 'multer';

// Use memory storage — files go straight to Cloudinary, never touch disk
const memoryStorage = multer.memoryStorage();

// File filter - only PDFs
const pdfFilter = (_req, file, cb) => {
  if (file.mimetype === 'application/pdf') {
    cb(null, true);
  } else {
    cb(new Error('Only PDF files are allowed!'), false);
  }
};

// PDF upload config
const upload = multer({
  storage: memoryStorage,
  fileFilter: pdfFilter,
  limits: {
    fileSize: parseInt(process.env.MAX_FILE_SIZE) || 10485760 // 10MB default
  }
});

export default upload;

// Avatar upload config
const avatarFilter = (_req, file, cb) => {
  const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
  if (allowed.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Only image files (jpg, png, webp, gif) are allowed!'), false);
  }
};

export const avatarUpload = multer({
  storage: memoryStorage,
  fileFilter: avatarFilter,
  limits: { fileSize: 2 * 1024 * 1024 } // 2MB
});
