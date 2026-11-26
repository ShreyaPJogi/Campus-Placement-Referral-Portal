const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const StudentProfile = require('../models/StudentProfile');
const RecruiterProfile = require('../models/RecruiterProfile');

function signToken(user) {
  return jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '7d' });
}

function publicUser(user) {
  return { id: user._id, name: user.name, email: user.email, role: user.role };
}

async function register(req, res, next) {
  try {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password || !role) {
      return res.status(400).json({ success: false, message: 'Name, email, password, and role are required.' });
    }

    if (!['student', 'recruiter', 'admin'].includes(role)) {
      return res.status(400).json({ success: false, message: 'Invalid role.' });
    }

    if (String(password).length < 8) {
      return res.status(400).json({ success: false, message: 'Password must be at least 8 characters.' });
    }

    const existingUser = await User.findOne({ email: email.toLowerCase().trim() });
    if (existingUser) {
      return res.status(409).json({ success: false, message: 'An account with this email already exists.' });
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    const user = await User.create({ name: name.trim(), email: email.toLowerCase().trim(), password: hashedPassword, role });

    if (role === 'student') {
      await StudentProfile.create({
        user: user._id,
        college: req.body.college || '',
        branch: req.body.branch || '',
        graduationYear: req.body.graduationYear,
        cgpa: req.body.cgpa,
      });
    }

    if (role === 'recruiter') {
      if (!req.body.companyName || !req.body.designation) {
        await User.findByIdAndDelete(user._id);
        return res.status(400).json({ success: false, message: 'Company name and designation are required for recruiters.' });
      }
      await RecruiterProfile.create({
        user: user._id,
        companyName: req.body.companyName,
        designation: req.body.designation,
      });
    }

    const token = signToken(user);
    res.status(201).json({ success: true, token, user: publicUser(user) });
  } catch (error) {
    next(error);
  }
}

async function login(req, res, next) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required.' });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');
    if (!user || user.isActive === false) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    const matches = await bcrypt.compare(password, user.password);
    if (!matches) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    const token = signToken(user);
    res.json({ success: true, token, user: publicUser(user) });
  } catch (error) {
    next(error);
  }
}

async function me(req, res) {
  let profile = null;

  if (req.user.role === 'student') {
    profile = await StudentProfile.findOne({ user: req.user._id });
  } else if (req.user.role === 'recruiter') {
    profile = await RecruiterProfile.findOne({ user: req.user._id });
  }

  res.json({ success: true, user: publicUser(req.user), profile });
}

module.exports = { register, login, me };
