const express = require('express');
const { protect, authorize } = require('../middleware/auth');
const { handleResumeUpload } = require('../middleware/resumeUpload');
const {
  uploadResume,
  getMyResume,
  getResume,
  getResumeFile,
  deleteResume,
} = require('../controllers/resumeController');

const router = express.Router();
router.use(protect, authorize('student'));

router.post('/upload', handleResumeUpload, uploadResume);
router.get('/mine', getMyResume);
router.get('/:id/file', getResumeFile);
router.get('/:id', getResume);
router.delete('/:id', deleteResume);

module.exports = router;
