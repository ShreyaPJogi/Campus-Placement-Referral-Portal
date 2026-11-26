const multer = require('multer');

const MAX_RESUME_SIZE = 5 * 1024 * 1024;
function isResumeSizeAllowed(size) {
  return Number.isSafeInteger(size) && size >= 0 && size < MAX_RESUME_SIZE;
}

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_RESUME_SIZE, files: 1 },
  fileFilter(req, file, callback) {
    const isPdfName = /\.pdf$/i.test(file.originalname);
    if (!isPdfName || file.mimetype !== 'application/pdf') {
      const error = new Error('Resume must be a PDF.');
      error.statusCode = 400;
      return callback(error);
    }
    callback(null, true);
  },
});

function handleResumeUpload(req, res, next) {
  upload.single('resume')(req, res, (error) => {
    if (!error) return next();
    if (error instanceof multer.MulterError && error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ success: false, message: 'Resume size must be less than 5 MB.' });
    }
    if (error instanceof multer.MulterError) {
      return res.status(400).json({ success: false, message: 'Upload one PDF file using the resume field.' });
    }
    if (error.statusCode === 400) {
      return res.status(400).json({ success: false, message: error.message });
    }
    next(error);
  });
}

module.exports = { handleResumeUpload, MAX_RESUME_SIZE, isResumeSizeAllowed };
