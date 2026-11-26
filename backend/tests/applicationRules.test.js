const assert = require('node:assert/strict');
const test = require('node:test');
const {
  isEligibleForJob,
  hasApplicationDeadlinePassed,
} = require('../services/applicationRules');

const job = {
  minimumCGPA: 7,
  eligibleBranches: ['CSE', 'ECE'],
  graduationYear: 2027,
  applicationDeadline: new Date('2027-01-01T00:00:00.000Z'),
};

test('checks CGPA, branch, and graduation year case-insensitively', () => {
  assert.equal(isEligibleForJob({ cgpa: 7, branch: 'cse', graduationYear: 2027 }, job), true);
  assert.equal(isEligibleForJob({ cgpa: 6.99, branch: 'CSE', graduationYear: 2027 }, job), false);
  assert.equal(isEligibleForJob({ cgpa: 8, branch: 'ME', graduationYear: 2027 }, job), false);
  assert.equal(isEligibleForJob({ cgpa: 8, branch: 'ECE', graduationYear: 2026 }, job), false);
  assert.equal(isEligibleForJob({ branch: 'CSE', graduationYear: 2027 }, job), false);
});

test('detects an expired deadline and accepts a future deadline', () => {
  const now = new Date('2026-12-01T00:00:00.000Z');
  assert.equal(hasApplicationDeadlinePassed({ applicationDeadline: '2026-11-30T23:59:59.000Z' }, now), true);
  assert.equal(hasApplicationDeadlinePassed({ applicationDeadline: '2026-12-01T00:00:00.000Z' }, now), true);
  assert.equal(hasApplicationDeadlinePassed({ applicationDeadline: '2026-12-01T00:00:01.000Z' }, now), false);
});
