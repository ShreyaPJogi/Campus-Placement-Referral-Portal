const express = require('express');
const { protect, authorize } = require('../middleware/auth');
const {
  createJob,
  updateJob,
  deleteJob,
} = require('../controllers/recruiterJobController');
const { listActiveJobs, getActiveJob } = require('../controllers/jobBrowseController');
const { listApplicants } = require('../controllers/recruiterApplicationController');

const router = express.Router();

router.get('/', listActiveJobs);
router.get('/:id/applicants', protect, authorize('recruiter'), listApplicants);
router.get('/:id', getActiveJob);
router.post('/', protect, authorize('recruiter'), createJob);
router.put('/:id', protect, authorize('recruiter'), updateJob);
router.delete('/:id', protect, authorize('recruiter'), deleteJob);

module.exports = router;
