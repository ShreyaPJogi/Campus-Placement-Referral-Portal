const assert = require('node:assert/strict');
const test = require('node:test');
const {
  MAX_RESUME_SIZE,
  isResumeSizeAllowed,
} = require('../middleware/resumeUpload');

test('accepts only files strictly smaller than 5 MB', () => {
  assert.equal(isResumeSizeAllowed(MAX_RESUME_SIZE - 1), true);
  assert.equal(isResumeSizeAllowed(MAX_RESUME_SIZE), false);
  assert.equal(isResumeSizeAllowed(MAX_RESUME_SIZE + 1), false);
  assert.equal(isResumeSizeAllowed(-1), false);
});
