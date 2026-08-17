const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Ensure upload directories exist
const createUploadDirs = () => {
  const dirs = ['uploads', 'uploads/avatars', 'uploads/videos', 'uploads/pdfs', 'uploads/assignments', 'uploads/thumbnails'];
  dirs.forEach(dir => {
    const fullPath = path.join(__dirname, '..', dir);
    if (!fs.existsSync(fullPath)) {
      fs.mkdirSync(fullPath, { recursive: true });
    }
  });
};
createUploadDirs();

// Storage configuration
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    let uploadPath = 'uploads/';

    if (file.fieldname === 'avatar') {
      uploadPath = 'uploads/avatars/';
    } else if (file.fieldname === 'video') {
      uploadPath = 'uploads/videos/';
    } else if (file.fieldname === 'pdf') {
      uploadPath = 'uploads/pdfs/';
    } else if (file.fieldname === 'assignment' || file.fieldname === 'submission') {
      uploadPath = 'uploads/assignments/';
    } else if (file.fieldname === 'thumbnail') {
      uploadPath = 'uploads/thumbnails/';
    }

    cb(null, path.join(__dirname, '..', uploadPath));
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    cb(null, file.fieldname + '-' + uniqueSuffix + ext);
  }
});

// File filter
const fileFilter = (req, file, cb) => {
  const allowedTypes = {
    avatar: /jpeg|jpg|png|gif|webp/,
    video: /mp4|mkv|avi|mov|webm/,
    pdf: /pdf/,
    assignment: /pdf|doc|docx|txt|zip|rar/,
    submission: /pdf|doc|docx|txt|zip|rar/,
    thumbnail: /jpeg|jpg|png|gif|webp/
  };

  const allowed = allowedTypes[file.fieldname];
  if (allowed) {
    const ext = path.extname(file.originalname).toLowerCase().slice(1);
    if (allowed.test(ext)) {
      cb(null, true);
    } else {
      cb(new Error(`Invalid file type for ${file.fieldname}. Allowed: ${allowed}`), false);
    }
  } else {
    cb(null, true);
  }
};

// Upload configurations
const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: parseInt(process.env.MAX_FILE_SIZE) || 52428800 } // 50MB default
});

// Export individual upload handlers
const uploadAvatar = upload.single('avatar');
const uploadVideo = upload.single('video');
const uploadPdf = upload.single('pdf');
const uploadThumbnail = upload.single('thumbnail');
const uploadAssignment = upload.single('assignment');
const uploadSubmission = upload.single('submission');
const uploadLessonFiles = upload.fields([
  { name: 'video', maxCount: 1 },
  { name: 'pdf', maxCount: 1 }
]);

module.exports = {
  upload,
  uploadAvatar,
  uploadVideo,
  uploadPdf,
  uploadThumbnail,
  uploadAssignment,
  uploadSubmission,
  uploadLessonFiles
};
