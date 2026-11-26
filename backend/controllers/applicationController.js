const mongoose = require('mongoose');
const Application = require('../models/Application');
const Job = require('../models/Job');
const Resume = require('../models/Resume');
const StudentProfile = require('../models/StudentProfile');
const { matchResumeSkills } = require('../services/atsMatcher');
const { isEligibleForJob, hasApplicationDeadlinePassed } = require('../services/applicationRules');

const APPLICATION_STATUSES = [
  'Applied',
  'ATS Shortlisted',
  'Interview Scheduled',
  'Offer Extended',
  'Accepted',
  'Rejected',
];

async function applyToJob(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.body.jobId)) {
      return res.status(400).json({ success: false, message: 'A valid jobId is required.' });
    }

    const [student, job] = await Promise.all([
      StudentProfile.findOne({ user: req.user._id }),
      Job.findById(req.body.jobId),
    ]);

    if (!student) return res.status(404).json({ success: false, message: 'Student profile not found.' });
    if (!job || job.status !== 'active') {
      return res.status(404).json({ success: false, message: 'This job is no longer available.' });
    }
    if (hasApplicationDeadlinePassed(job)) {
      return res.status(400).json({ success: false, message: 'Job application deadline has passed.' });
    }
    if (!isEligibleForJob(student, job)) {
      return res.status(400).json({ success: false, message: 'You are not eligible for this job.' });
    }

    const existingApplication = await Application.findOne({ student: student._id, job: job._id });
    if (existingApplication) {
      return res.status(409).json({ success: false, message: 'You have already applied for this job.' });
    }

    const resume = await Resume.findOne({ student: student._id });
    if (!resume) {
      return res.status(400).json({ success: false, message: 'Upload a PDF resume before applying.' });
    }

    const match = matchResumeSkills(resume.extractedSkills, job.requiredSkills);
    const application = await Application.create({
      student: student._id,
      job: job._id,
      resume: resume._id,
      atsScore: match.atsScore,
      matchedSkills: match.matchedSkills,
      missingSkills: match.missingSkills,
      eligible: true,
    });

    await application.populate([
      { path: 'job', populate: { path: 'company', select: 'name' } },
      { path: 'resume', select: 'originalName extractedSkills' },
    ]);

    res.status(201).json({
      success: true,
      message: 'Application submitted.',
      application,
      match,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ success: false, message: 'You have already applied for this job.' });
    }
    next(error);
  }
}

async function listMyApplications(req, res, next) {
  try {
    const student = await StudentProfile.findOne({ user: req.user._id });
    if (!student) return res.json({ success: true, applications: [] });

    const applications = await Application.find({ student: student._id })
      .populate({ path: 'job', populate: { path: 'company', select: 'name location' } })
      .populate('resume', 'originalName extractedSkills')
      .sort({ createdAt: -1 });
    res.json({ success: true, applications });
  } catch (error) {
    next(error);
  }
}

async function getApplication(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ success: false, message: 'Application not found.' });
    }

    const application = await Application.findById(req.params.id)
      .populate({ path: 'student', populate: { path: 'user', select: 'name email' } })
      .populate({ path: 'job', populate: { path: 'company', select: 'name' } })
      .populate('resume', 'originalName extractedSkills');

    if (!application) return res.status(404).json({ success: false, message: 'Application not found.' });

    const isStudentOwner = req.user.role === 'student'
      && String(application.student?.user?._id) === String(req.user._id);
    const isRecruiterOwner = req.user.role === 'recruiter'
      && String(application.job?.recruiter) === String(req.user._id);
    if (!isStudentOwner && !isRecruiterOwner && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'You do not have access to this application.' });
    }

    res.json({ success: true, application });
  } catch (error) {
    next(error);
  }
}

async function updateApplicationStatus(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ success: false, message: 'Application not found.' });
    }
    if (!APPLICATION_STATUSES.includes(req.body.status)) {
      return res.status(400).json({ success: false, message: 'Choose a valid application status.' });
    }

    const application = await Application.findById(req.params.id).populate('job', 'recruiter');
    if (!application) return res.status(404).json({ success: false, message: 'Application not found.' });
    if (!application.job || String(application.job.recruiter) !== String(req.user._id)) {
      return res.status(403).json({ success: false, message: 'You can only update applicants for your own jobs.' });
    }

    application.status = req.body.status;
    await application.save();
    res.json({ success: true, message: 'Application status updated.', application });
  } catch (error) {
    next(error);
  }
}

module.exports = { applyToJob, listMyApplications, getApplication, updateApplicationStatus };
