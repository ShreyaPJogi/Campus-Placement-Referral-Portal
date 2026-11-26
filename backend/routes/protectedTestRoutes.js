const express = require('express');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.get('/student', protect, authorize('student'), (req, res) => {
  res.json({ success: true, message: 'Student route access granted.' });
});

router.get('/recruiter', protect, authorize('recruiter'), (req, res) => {
  res.json({ success: true, message: 'Recruiter route access granted.' });
});

router.get('/admin', protect, authorize('admin'), (req, res) => {
  res.json({ success: true, message: 'Admin route access granted.' });
});

module.exports = router;
