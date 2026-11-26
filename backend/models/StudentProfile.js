const mongoose = require('mongoose');

const educationSchema = new mongoose.Schema(
  { institution: String, degree: String, startYear: Number, endYear: Number, score: Number },
  { _id: false }
);

const projectSchema = new mongoose.Schema(
  { title: String, description: String, technologies: [String], link: String },
  { _id: false }
);

const studentProfileSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    college: { type: String, trim: true, default: '' },
    branch: { type: String, trim: true, default: '' },
    graduationYear: { type: Number },
    cgpa: { type: Number, min: 0, max: 10 },
    skills: [{ type: String, trim: true }],
    education: [educationSchema],
    projects: [projectSchema],
    certifications: [{ type: String, trim: true }],
  },
  { timestamps: true }
);

module.exports = mongoose.models.StudentProfile || mongoose.model('StudentProfile', studentProfileSchema);
