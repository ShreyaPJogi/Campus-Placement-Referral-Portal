const express = require('express');
const { protect, authorize } = require('../middleware/auth');
const {
  applyToJob,
  listMyApplications,
  getApplication,
  updateApplicationStatus,
} = require('../controllers/applicationController');
const { viewApplicantResume } = require('../controllers/recruiterApplicationController');

const router = express.Router();

router.post('/', protect, authorize('student'), applyToJob);
router.get('/my', protect, authorize('student'), listMyApplications);
router.get('/:id/resume', protect, viewApplicantResume);
router.put('/:id/status', protect, authorize('recruiter'), updateApplicationStatus);
router.get('/:id', protect, getApplication);

module.exports = router;
