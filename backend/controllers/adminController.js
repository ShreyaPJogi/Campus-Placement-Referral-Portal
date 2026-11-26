const mongoose = require('mongoose');
const Application = require('../models/Application');
const Company = require('../models/Company');
const Job = require('../models/Job');
const RecruiterProfile = require('../models/RecruiterProfile');
const StudentProfile = require('../models/StudentProfile');
const User = require('../models/User');

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

async function getStatistics(req, res, next) {
  try {
    const [
      students,
      recruiters,
      jobs,
      applications,
      shortlisted,
      selected,
    ] = await Promise.all([
      User.countDocuments({ role: 'student' }),
      User.countDocuments({ role: 'recruiter' }),
      Job.countDocuments({ status: { $ne: 'deleted' } }),
      Application.countDocuments(),
      Application.countDocuments({ status: { $in: ['ATS Shortlisted', 'Interview Scheduled'] } }),
      Application.countDocuments({ status: 'Accepted' }),
    ]);

    res.json({
      success: true,
      statistics: { students, recruiters, jobs, applications, shortlisted, selected },
    });
  } catch (error) {
    next(error);
  }
}

async function listStudents(req, res, next) {
  try {
    const query = {};
    if (req.query.branch) query.branch = new RegExp(escapeRegex(String(req.query.branch).trim()), 'i');
    if (req.query.graduationYear) {
      const year = Number(req.query.graduationYear);
      if (!Number.isInteger(year)) {
        return res.status(400).json({ success: false, message: 'Graduation year must be a whole number.' });
      }
      query.graduationYear = year;
    }
    if (req.query.minCGPA !== undefined && req.query.minCGPA !== '') {
      const minCGPA = Number(req.query.minCGPA);
      if (!Number.isFinite(minCGPA) || minCGPA < 0 || minCGPA > 10) {
        return res.status(400).json({ success: false, message: 'Minimum CGPA must be between 0 and 10.' });
      }
      query.cgpa = { ...query.cgpa, $gte: minCGPA };
    }
    if (req.query.maxCGPA !== undefined && req.query.maxCGPA !== '') {
      const maxCGPA = Number(req.query.maxCGPA);
      if (!Number.isFinite(maxCGPA) || maxCGPA < 0 || maxCGPA > 10) {
        return res.status(400).json({ success: false, message: 'Maximum CGPA must be between 0 and 10.' });
      }
      if (query.cgpa?.$gte !== undefined && maxCGPA < query.cgpa.$gte) {
        return res.status(400).json({ success: false, message: 'Maximum CGPA cannot be less than minimum CGPA.' });
      }
      query.cgpa = { ...query.cgpa, $lte: maxCGPA };
    }
    if (req.query.skill) {
      query.skills = new RegExp(escapeRegex(String(req.query.skill).trim()), 'i');
    }

    const students = await StudentProfile.find(query)
      .populate('user', 'name email isActive')
      .sort({ createdAt: -1 });
    res.json({ success: true, students });
  } catch (error) {
    next(error);
  }
}

async function listEligibleStudents(req, res, next) {
  try {
    const { jobId } = req.query;
    if (!mongoose.isValidObjectId(jobId)) {
      return res.status(400).json({ success: false, message: 'A valid jobId is required.' });
    }

    const job = await Job.findById(jobId);
    if (!job || job.status === 'deleted') {
      return res.status(404).json({ success: false, message: 'Job not found.' });
    }

    const activeStudents = await User.find({ role: 'student', isActive: { $ne: false } }).distinct('_id');
    const query = {
      user: { $in: activeStudents },
      cgpa: { $gte: job.minimumCGPA || 0 },
    };
    if (job.eligibleBranches.length) {
      query.branch = {
        $in: job.eligibleBranches.map((branch) => new RegExp(`^${escapeRegex(branch)}$`, 'i')),
      };
    }
    if (job.graduationYear) query.graduationYear = job.graduationYear;

    const students = await StudentProfile.find(query)
      .populate('user', 'name email isActive')
      .sort({ cgpa: -1, createdAt: -1 });
    res.json({ success: true, job: { id: job._id, title: job.title }, students, count: students.length });
  } catch (error) {
    next(error);
  }
}

async function listRecruiters(req, res, next) {
  try {
    const recruiters = await RecruiterProfile.find()
      .populate('user', 'name email isActive')
      .sort({ createdAt: -1 });
    res.json({ success: true, recruiters });
  } catch (error) {
    next(error);
  }
}

async function listCompanies(req, res, next) {
  try {
    const companies = await Company.find()
      .populate('recruiter', 'name email isActive')
      .sort({ name: 1 });
    res.json({ success: true, companies });
  } catch (error) {
    next(error);
  }
}

async function listJobs(req, res, next) {
  try {
    const jobs = await Job.find()
      .populate('company', 'name')
      .populate('recruiter', 'name email')
      .sort({ createdAt: -1 });
    res.json({ success: true, jobs });
  } catch (error) {
    next(error);
  }
}

async function listApplications(req, res, next) {
  try {
    const applications = await Application.find()
      .populate({ path: 'student', populate: { path: 'user', select: 'name email' } })
      .populate('job', 'title company')
      .sort({ createdAt: -1 });
    res.json({ success: true, applications });
  } catch (error) {
    next(error);
  }
}

async function updateUserStatus(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'A valid user id is required.' });
    }
    const { isActive } = req.body;
    if (typeof isActive !== 'boolean') {
      return res.status(400).json({ success: false, message: 'isActive must be true or false.' });
    }
    if (String(req.user._id) === req.params.id) {
      return res.status(400).json({ success: false, message: 'You cannot disable your own admin account.' });
    }

    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });

    if (!isActive && user.role === 'admin') {
      const activeAdmins = await User.countDocuments({ role: 'admin', isActive: { $ne: false } });
      if (activeAdmins <= 1) {
        return res.status(400).json({ success: false, message: 'The last active admin account cannot be disabled.' });
      }
    }

    user.isActive = isActive;
    await user.save();
    res.json({
      success: true,
      message: isActive ? 'User account enabled.' : 'User account disabled.',
      user: { id: user._id, role: user.role, isActive: user.isActive },
    });
  } catch (error) {
    next(error);
  }
}

async function updateJobStatus(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'A valid job id is required.' });
    }
    const { status } = req.body;
    if (!['active', 'closed', 'deleted'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Status must be active, closed, or deleted.' });
    }
    const job = await Job.findByIdAndUpdate(
      req.params.id,
      { status },
      { returnDocument: 'after', runValidators: true }
    );
    if (!job) return res.status(404).json({ success: false, message: 'Job not found.' });
    res.json({ success: true, job });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getStatistics,
  listStudents,
  listEligibleStudents,
  listRecruiters,
  listCompanies,
  listJobs,
  listApplications,
  updateUserStatus,
  updateJobStatus,
};
