const Application = require('../models/Application');
const Company = require('../models/Company');
const Job = require('../models/Job');
const RecruiterProfile = require('../models/RecruiterProfile');
const User = require('../models/User');

async function getProfile(req, res, next) {
  try {
    const profile = await RecruiterProfile.findOne({ user: req.user._id }).populate(
      'user',
      'name email role'
    );

    if (!profile) {
      return res.status(404).json({ success: false, message: 'Recruiter profile not found.' });
    }

    res.json({ success: true, profile });
  } catch (error) {
    next(error);
  }
}

async function updateProfile(req, res, next) {
  try {
    const profile = await RecruiterProfile.findOne({ user: req.user._id });
    if (!profile) {
      return res.status(404).json({ success: false, message: 'Recruiter profile not found.' });
    }

    if (typeof req.body.designation === 'string') {
      if (!req.body.designation.trim()) {
        return res.status(400).json({ success: false, message: 'Designation cannot be empty.' });
      }
      profile.designation = req.body.designation.trim();
    }

    if (typeof req.body.name === 'string') {
      if (!req.body.name.trim()) {
        return res.status(400).json({ success: false, message: 'Name cannot be empty.' });
      }
      await User.findByIdAndUpdate(req.user._id, { name: req.body.name.trim() });
    }

    await profile.save();
    const updatedProfile = await RecruiterProfile.findById(profile._id).populate(
      'user',
      'name email role'
    );
    res.json({ success: true, profile: updatedProfile });
  } catch (error) {
    next(error);
  }
}

async function getCompany(req, res, next) {
  try {
    const profile = await RecruiterProfile.findOne({ user: req.user._id });
    if (!profile) {
      return res.status(404).json({ success: false, message: 'Recruiter profile not found.' });
    }

    let company = await Company.findOne({ recruiter: req.user._id });
    if (!company) {
      company = await Company.create({
        recruiter: req.user._id,
        name: profile.companyName,
      });
    }

    res.json({ success: true, company, designation: profile.designation });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'A company with this name is already registered. Contact the placement administrator.',
      });
    }
    next(error);
  }
}

async function updateCompany(req, res, next) {
  try {
    const profile = await RecruiterProfile.findOne({ user: req.user._id });
    if (!profile) {
      return res.status(404).json({ success: false, message: 'Recruiter profile not found.' });
    }

    const name = typeof req.body.name === 'string' ? req.body.name.trim() : '';
    if (!name) {
      return res.status(400).json({ success: false, message: 'Company name is required.' });
    }

    const allowedFields = ['description', 'location', 'website', 'logoUrl'];
    const updates = { name };
    for (const field of allowedFields) {
      if (typeof req.body[field] === 'string') updates[field] = req.body[field].trim();
    }

    const company = await Company.findOneAndUpdate(
      { recruiter: req.user._id },
      { $set: updates, $setOnInsert: { recruiter: req.user._id } },
      { returnDocument: 'after', upsert: true, runValidators: true, setDefaultsOnInsert: true }
    );
    profile.companyName = company.name;
    await profile.save();

    res.json({ success: true, message: 'Company profile saved.', company });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ success: false, message: 'A company with this name already exists.' });
    }
    next(error);
  }
}

async function getDashboard(req, res, next) {
  try {
    const jobs = await Job.find({ recruiter: req.user._id, status: { $ne: 'deleted' } })
      .select('_id status')
      .lean();
    const jobIds = jobs.map((job) => job._id);
    const [totalApplicants, shortlisted, interviews] = await Promise.all([
      Application.countDocuments({ job: { $in: jobIds } }),
      Application.countDocuments({ job: { $in: jobIds }, status: 'ATS Shortlisted' }),
      Application.countDocuments({ job: { $in: jobIds }, status: 'Interview Scheduled' }),
    ]);

    res.json({
      success: true,
      statistics: {
        activeJobs: jobs.filter((job) => job.status === 'active').length,
        totalApplicants,
        shortlisted,
        interviews,
      },
    });
  } catch (error) {
    next(error);
  }
}

module.exports = { getProfile, updateProfile, getCompany, updateCompany, getDashboard };
