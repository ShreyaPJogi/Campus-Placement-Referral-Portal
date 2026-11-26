const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema(
  {
    recruiter: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    company: { type: mongoose.Schema.Types.ObjectId, ref: 'Company', required: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    location: { type: String, required: true, trim: true },
    jobType: {
      type: String,
      enum: ['Full-time', 'Internship', 'Contract', 'Part-time'],
      required: true,
    },
    salary: { type: String, default: '' },
    requiredSkills: [{ type: String, trim: true }],
    minimumCGPA: { type: Number, min: 0, max: 10, default: 0 },
    eligibleBranches: [{ type: String, trim: true }],
    graduationYear: { type: Number },
    applicationDeadline: { type: Date, required: true },
    openings: { type: Number, min: 1, default: 1 },
    status: { type: String, enum: ['active', 'closed', 'deleted'], default: 'active' },
  },
  { timestamps: true }
);

jobSchema.index({ status: 1, applicationDeadline: 1 });
jobSchema.index({ title: 'text', description: 'text', requiredSkills: 'text' });

module.exports = mongoose.models.Job || mongoose.model('Job', jobSchema);
