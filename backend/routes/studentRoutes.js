const express = require('express');
const { protect, authorize } = require('../middleware/auth');
const { getProfile, updateProfile } = require('../controllers/studentController');

const router = express.Router();

router.get('/profile', protect, authorize('student'), getProfile);
router.put('/profile', protect, authorize('student'), updateProfile);

module.exports = router;
