const mongoose = require('mongoose');

const recruiterProfileSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    companyName: { type: String, required: true, trim: true },
    designation: { type: String, required: true, trim: true },
  },
  { timestamps: true }
);

module.exports = mongoose.models.RecruiterProfile || mongoose.model('RecruiterProfile', recruiterProfileSchema);
