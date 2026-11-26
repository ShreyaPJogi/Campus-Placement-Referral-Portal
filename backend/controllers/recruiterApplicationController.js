const path = require('node:path');
const mongoose = require('mongoose');
const Application = require('../models/Application');
const Job = require('../models/Job');

const uploadDirectory = path.join(__dirname, '..', 'uploads');

async function listApplicants(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ success: false, message: 'Job not found.' });
    }

    const job = await Job.findOne({ _id: req.params.id, recruiter: req.user._id });
    if (!job) return res.status(404).json({ success: false, message: 'Job not found.' });

    const applications = await Application.find({ job: job._id })
      .populate({ path: 'student', populate: { path: 'user', select: 'name email' } })
      .populate('resume', 'originalName extractedSkills')
      .sort({ atsScore: -1, createdAt: 1 });
    res.json({ success: true, job: { id: job._id, title: job.title }, applications });
  } catch (error) {
    next(error);
  }
}

async function viewApplicantResume(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ success: false, message: 'Application not found.' });
    }

    const application = await Application.findById(req.params.id)
      .populate('job', 'recruiter')
      .populate('resume', 'filename');
    if (!application || !application.resume) {
      return res.status(404).json({ success: false, message: 'Resume not found.' });
    }

    const isRecruiterOwner = req.user.role === 'recruiter'
      && String(application.job?.recruiter) === String(req.user._id);
    if (!isRecruiterOwner && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'You do not have access to this resume.' });
    }

    const filePath = path.join(uploadDirectory, application.resume.filename);
    res.type('application/pdf');
    res.setHeader('Content-Disposition', 'inline; filename="candidate-resume.pdf"');
    res.sendFile(filePath, (error) => {
      if (error && !res.headersSent) next(error);
    });
  } catch (error) {
    next(error);
  }
}

module.exports = { listApplicants, viewApplicantResume };
