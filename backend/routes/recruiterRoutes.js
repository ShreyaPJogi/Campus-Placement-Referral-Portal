const express = require('express');
const { protect, authorize } = require('../middleware/auth');
const {
  getProfile,
  updateProfile,
  getCompany,
  updateCompany,
  getDashboard,
} = require('../controllers/recruiterController');
const { listMyJobs } = require('../controllers/recruiterJobController');

const router = express.Router();
router.use(protect, authorize('recruiter'));

router.get('/profile', getProfile);
router.put('/profile', updateProfile);
router.get('/company', getCompany);
router.put('/company', updateCompany);
router.get('/dashboard', getDashboard);
router.get('/jobs', listMyJobs);

module.exports = router;
