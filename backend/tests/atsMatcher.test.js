const assert = require('node:assert/strict');
const test = require('node:test');
const { matchResumeSkills } = require('../services/atsMatcher');

test('calculates the ATS score and matched or missing required skills', () => {
  const result = matchResumeSkills(
    ['React', ' JavaScript ', 'Node.js', 'MongoDB'],
    ['React', 'JavaScript', 'Node.js', 'Express.js', 'MongoDB']
  );

  assert.deepEqual(result, {
    atsScore: 80,
    matchedSkills: ['React', 'JavaScript', 'Node.js', 'MongoDB'],
    missingSkills: ['Express.js'],
  });
});

test('compares case-insensitively and ignores duplicate or empty requirements', () => {
  const result = matchResumeSkills([' node.js '], ['Node.js', 'NODE.JS', ' ']);
  assert.deepEqual(result, {
    atsScore: 100,
    matchedSkills: ['Node.js'],
    missingSkills: [],
  });
});

test('returns zero when no required skills can be compared', () => {
  assert.deepEqual(matchResumeSkills(['React'], []), {
    atsScore: 0,
    matchedSkills: [],
    missingSkills: [],
  });
});
