const mongoose = require('mongoose');
const Company = require('../models/Company');
const Job = require('../models/Job');

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

async function listActiveJobs(req, res, next) {
  try {
    const query = { status: 'active', applicationDeadline: { $gt: new Date() } };
    const search = String(req.query.search || '').trim();
    const location = String(req.query.location || '').trim();
    const company = String(req.query.company || '').trim();
    const jobType = String(req.query.jobType || '').trim();
    const skill = String(req.query.skill || '').trim();

    if (search) {
      const expression = new RegExp(escapeRegex(search), 'i');
      query.$or = [{ title: expression }, { description: expression }];
    }
    if (location) query.location = new RegExp(escapeRegex(location), 'i');
    if (jobType) query.jobType = jobType;
    if (skill) query.requiredSkills = new RegExp(`^${escapeRegex(skill)}$`, 'i');
    if (company) {
      const companies = await Company.find({ name: new RegExp(escapeRegex(company), 'i') }).distinct('_id');
      query.company = { $in: companies };
    }

    const jobs = await Job.find(query)
      .populate('company', 'name location website')
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();
    res.json({ success: true, jobs });
  } catch (error) {
    next(error);
  }
}

async function getActiveJob(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ success: false, message: 'Job not found.' });
    }
    const job = await Job.findOne({
      _id: req.params.id,
      status: 'active',
      applicationDeadline: { $gt: new Date() },
    }).populate('company', 'name description location website logoUrl');

    if (!job) return res.status(404).json({ success: false, message: 'Job not found or application deadline has passed.' });
    res.json({ success: true, job });
  } catch (error) {
    next(error);
  }
}

module.exports = { listActiveJobs, getActiveJob };
