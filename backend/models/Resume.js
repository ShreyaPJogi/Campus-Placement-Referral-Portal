const mongoose = require('mongoose');

const resumeSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'StudentProfile', required: true },
    originalName: { type: String, required: true },
    filename: { type: String, required: true },
    filePath: { type: String, required: true },
    mimeType: { type: String, required: true },
    size: { type: Number, required: true },
    extractedText: { type: String, default: '' },
    extractedSkills: [{ type: String, trim: true }],
  },
  { timestamps: true }
);

resumeSchema.index({ student: 1 }, { unique: true });

module.exports = mongoose.models.Resume || mongoose.model('Resume', resumeSchema);
