const Company = require('../models/Company');
const Job = require('../models/Job');

const jobFields = [
  'title',
  'description',
  'location',
  'jobType',
  'salary',
  'requiredSkills',
  'minimumCGPA',
  'eligibleBranches',
  'graduationYear',
  'applicationDeadline',
  'openings',
  'status',
];

function parseList(value) {
  if (!Array.isArray(value)) return [];
  return [...new Set(value.map((item) => String(item).trim()).filter(Boolean))];
}

function validateJobInput(body, partial = false) {
  const required = ['title', 'description', 'location', 'jobType', 'applicationDeadline'];
  if (!partial) {
    const missing = required.find((field) => !body[field]);
    if (missing) return `${missing} is required.`;
  }

  if (body.minimumCGPA !== undefined) {
    const cgpa = Number(body.minimumCGPA);
    if (!Number.isFinite(cgpa) || cgpa < 0 || cgpa > 10) {
      return 'Minimum CGPA must be between 0 and 10.';
    }
  }

  if (body.openings !== undefined) {
    const openings = Number(body.openings);
    if (!Number.isInteger(openings) || openings < 1) return 'Openings must be a positive whole number.';
  }

  if (body.graduationYear !== undefined && body.graduationYear !== '') {
    const year = Number(body.graduationYear);
    if (!Number.isInteger(year) || year < 2020 || year > 2040) {
      return 'Graduation year is invalid.';
    }
  }

  if (body.applicationDeadline !== undefined) {
    const deadline = new Date(body.applicationDeadline);
    if (Number.isNaN(deadline.getTime())) return 'Application deadline must be a valid date.';
    if (deadline <= new Date()) return 'Application deadline must be in the future.';
  }

  if (body.jobType !== undefined && !['Full-time', 'Internship', 'Contract', 'Part-time'].includes(body.jobType)) {
    return 'Choose a valid job type.';
  }

  if (body.status !== undefined && !['active', 'closed'].includes(body.status)) {
    return 'Choose a valid job status.';
  }

  for (const field of ['requiredSkills', 'eligibleBranches']) {
    if (body[field] !== undefined && !Array.isArray(body[field])) {
      return `${field} must be a list.`;
    }
  }

  return null;
}

function cleanJobPayload(body) {
  const payload = {};
  for (const field of jobFields) {
    if (Object.prototype.hasOwnProperty.call(body, field)) payload[field] = body[field];
  }

  for (const field of ['requiredSkills', 'eligibleBranches']) {
    if (payload[field] !== undefined) payload[field] = parseList(payload[field]);
  }

  for (const field of ['minimumCGPA', 'openings', 'graduationYear']) {
    if (payload[field] !== undefined && payload[field] !== '') payload[field] = Number(payload[field]);
  }
  if (payload.graduationYear === '') delete payload.graduationYear;

  return payload;
}

async function listMyJobs(req, res, next) {
  try {
    const jobs = await Job.find({ recruiter: req.user._id, status: { $ne: 'deleted' } })
      .populate('company', 'name location website')
      .sort({ createdAt: -1 });
    res.json({ success: true, jobs });
  } catch (error) {
    next(error);
  }
}

async function createJob(req, res, next) {
  try {
    const validationError = validateJobInput(req.body);
    if (validationError) return res.status(400).json({ success: false, message: validationError });

    const company = await Company.findOne({ recruiter: req.user._id });
    if (!company) {
      return res.status(400).json({
        success: false,
        message: 'Complete your company profile before posting a job.',
      });
    }

    const job = await Job.create({
      ...cleanJobPayload(req.body),
      recruiter: req.user._id,
      company: company._id,
    });
    await job.populate('company', 'name location website');

    res.status(201).json({ success: true, message: 'Job posted successfully.', job });
  } catch (error) {
    next(error);
  }
}

async function updateJob(req, res, next) {
  try {
    const job = await Job.findOne({ _id: req.params.id, recruiter: req.user._id });
    if (!job || job.status === 'deleted') {
      return res.status(404).json({ success: false, message: 'Job not found.' });
    }

    const validationError = validateJobInput(req.body, true);
    if (validationError) return res.status(400).json({ success: false, message: validationError });

    Object.assign(job, cleanJobPayload(req.body));
    await job.save();
    await job.populate('company', 'name location website');

    res.json({ success: true, message: 'Job updated successfully.', job });
  } catch (error) {
    next(error);
  }
}

async function deleteJob(req, res, next) {
  try {
    const job = await Job.findOneAndUpdate(
      { _id: req.params.id, recruiter: req.user._id, status: { $ne: 'deleted' } },
      { status: 'deleted' },
      { returnDocument: 'after' }
    );

    if (!job) return res.status(404).json({ success: false, message: 'Job not found.' });
    res.json({ success: true, message: 'Job removed from your listings.' });
  } catch (error) {
    next(error);
  }
}

module.exports = { listMyJobs, createJob, updateJob, deleteJob };
