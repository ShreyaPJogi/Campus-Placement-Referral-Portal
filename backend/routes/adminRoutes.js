const express = require('express');
const { protect, authorize } = require('../middleware/auth');
const {
  getStatistics,
  listStudents,
  listEligibleStudents,
  listRecruiters,
  listCompanies,
  listJobs,
  listApplications,
  updateUserStatus,
  updateJobStatus,
} = require('../controllers/adminController');

const router = express.Router();
router.use(protect, authorize('admin'));

router.get('/statistics', getStatistics);
router.get('/students', listStudents);
router.get('/students/eligible', listEligibleStudents);
router.get('/recruiters', listRecruiters);
router.get('/companies', listCompanies);
router.get('/jobs', listJobs);
router.get('/applications', listApplications);
router.put('/users/:id/status', updateUserStatus);
router.put('/jobs/:id/status', updateJobStatus);

module.exports = router;
