const { normalizeSkill } = require('./atsMatcher');

function isEligibleForJob(student, job) {
  if (!Number.isFinite(student.cgpa) || student.cgpa < (job.minimumCGPA || 0)) return false;
  if (job.eligibleBranches?.length) {
    const allowedBranches = new Set(job.eligibleBranches.map(normalizeSkill));
    if (!student.branch || !allowedBranches.has(normalizeSkill(student.branch))) return false;
  }
  if (job.graduationYear && student.graduationYear !== job.graduationYear) return false;
  return true;
}

function hasApplicationDeadlinePassed(job, now = new Date()) {
  return new Date(job.applicationDeadline) <= now;
}

module.exports = { isEligibleForJob, hasApplicationDeadlinePassed };
