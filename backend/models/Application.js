const mongoose = require('mongoose');

const applicationSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'StudentProfile', required: true },
    job: { type: mongoose.Schema.Types.ObjectId, ref: 'Job', required: true },
    resume: { type: mongoose.Schema.Types.ObjectId, ref: 'Resume' },
    atsScore: { type: Number, min: 0, max: 100, default: 0 },
    matchedSkills: [{ type: String, trim: true }],
    missingSkills: [{ type: String, trim: true }],
    status: {
      type: String,
      enum: ['Applied', 'ATS Shortlisted', 'Interview Scheduled', 'Offer Extended', 'Accepted', 'Rejected'],
      default: 'Applied',
    },
    eligible: { type: Boolean, default: true },
  },
  { timestamps: true }
);

applicationSchema.index({ student: 1, job: 1 }, { unique: true });
applicationSchema.index({ job: 1, atsScore: -1 });

module.exports = mongoose.models.Application || mongoose.model('Application', applicationSchema);
