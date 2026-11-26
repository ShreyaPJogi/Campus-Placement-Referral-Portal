const StudentProfile = require('../models/StudentProfile');
const User = require('../models/User');

function normalizeList(value) {
  if (!Array.isArray(value)) return [];
  return [...new Set(value.map((item) => String(item).trim()).filter(Boolean))];
}

async function getProfile(req, res, next) {
  try {
    let profile = await StudentProfile.findOne({ user: req.user._id }).populate(
      'user',
      'name email role'
    );

    if (!profile) {
      profile = await StudentProfile.create({ user: req.user._id });
      profile = await StudentProfile.findById(profile._id).populate('user', 'name email role');
    }

    res.json({ success: true, profile });
  } catch (error) {
    next(error);
  }
}

async function updateProfile(req, res, next) {
  try {
    if (req.body.cgpa !== undefined && req.body.cgpa !== null && req.body.cgpa !== '') {
      const cgpa = Number(req.body.cgpa);
      if (!Number.isFinite(cgpa) || cgpa < 0 || cgpa > 10) {
        return res.status(400).json({ success: false, message: 'CGPA must be between 0 and 10.' });
      }
    }
    if (req.body.graduationYear !== undefined && req.body.graduationYear !== null && req.body.graduationYear !== '') {
      const year = Number(req.body.graduationYear);
      if (!Number.isInteger(year) || year < 2020 || year > 2040) {
        return res.status(400).json({ success: false, message: 'Graduation year is invalid.' });
      }
    }
    if (req.body.education !== undefined && !Array.isArray(req.body.education)) {
      return res.status(400).json({ success: false, message: 'Education must be an array.' });
    }
    if (req.body.projects !== undefined && !Array.isArray(req.body.projects)) {
      return res.status(400).json({ success: false, message: 'Projects must be an array.' });
    }

    let profile = await StudentProfile.findOne({ user: req.user._id });
    if (!profile) {
      profile = await StudentProfile.create({ user: req.user._id });
    }

    const allowedFields = [
      'college',
      'branch',
      'graduationYear',
      'cgpa',
      'education',
      'projects',
      'certifications',
      'skills',
    ];

    allowedFields.forEach((field) => {
      if (Object.prototype.hasOwnProperty.call(req.body, field)) {
        profile[field] = req.body[field];
      }
    });

    if (Object.prototype.hasOwnProperty.call(req.body, 'skills')) {
      profile.skills = normalizeList(req.body.skills);
    }
    if (Object.prototype.hasOwnProperty.call(req.body, 'certifications')) {
      profile.certifications = normalizeList(req.body.certifications);
    }
    if (typeof req.body.name === 'string' && req.body.name.trim()) {
      await User.findByIdAndUpdate(req.user._id, { name: req.body.name.trim() });
    }

    await profile.save();
    profile = await StudentProfile.findById(profile._id).populate('user', 'name email role');

    res.json({ success: true, message: 'Profile updated successfully.', profile });
  } catch (error) {
    next(error);
  }
}

module.exports = { getProfile, updateProfile };
