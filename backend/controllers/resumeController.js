const fs = require('node:fs/promises');
const path = require('node:path');
const { randomBytes } = require('node:crypto');
const mongoose = require('mongoose');
const { isResumeSizeAllowed } = require('../middleware/resumeUpload');
const Resume = require('../models/Resume');
const StudentProfile = require('../models/StudentProfile');
const { extractPdfText, extractSkills } = require('../services/resumeParser');

const uploadDirectory = path.join(__dirname, '..', 'uploads');

async function getStudentProfile(userId) {
  let profile = await StudentProfile.findOne({ user: userId });
  if (!profile) profile = await StudentProfile.create({ user: userId });
  return profile;
}

function isPdfBuffer(buffer) {
  return buffer.subarray(0, 1024).includes(Buffer.from('%PDF-'));
}

async function removeFile(filename) {
  if (!filename) return;
  try {
    await fs.unlink(path.join(uploadDirectory, filename));
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }
}

async function uploadResume(req, res, next) {
  let storedFilename;
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Choose a PDF resume to upload.' });
    }
    if (!isResumeSizeAllowed(req.file.size)) {
      return res.status(400).json({ success: false, message: 'Resume size must be less than 5 MB.' });
    }
    if (!isPdfBuffer(req.file.buffer)) {
      return res.status(400).json({ success: false, message: 'The uploaded file is not a valid PDF.' });
    }

    let extractedText;
    try {
      extractedText = await extractPdfText(req.file.buffer);
    } catch (error) {
      console.error('Resume PDF parsing failed:', error.message);
      return res.status(400).json({
        success: false,
        message: 'Could not read this PDF. Check that it is not corrupted or password-protected.',
      });
    }

    if (!extractedText) {
      return res.status(400).json({ success: false, message: 'No selectable text was found in the PDF.' });
    }

    const profile = await getStudentProfile(req.user._id);
    const extractedSkills = extractSkills(extractedText);
    const filename = `${randomBytes(16).toString('hex')}.pdf`;
    storedFilename = filename;
    await fs.mkdir(uploadDirectory, { recursive: true });
    await fs.writeFile(path.join(uploadDirectory, filename), req.file.buffer, { flag: 'wx' });

    const existingResume = await Resume.findOne({ student: profile._id });
    let resume;
    if (existingResume) {
      const previousFilename = existingResume.filename;
      existingResume.originalName = path.basename(req.file.originalname);
      existingResume.filename = filename;
      existingResume.filePath = path.join('uploads', filename);
      existingResume.mimeType = 'application/pdf';
      existingResume.size = req.file.size;
      existingResume.extractedText = extractedText;
      existingResume.extractedSkills = extractedSkills;
      resume = await existingResume.save();
      storedFilename = undefined;
      try {
        await removeFile(previousFilename);
      } catch (cleanupError) {
        console.error('Could not remove the replaced resume file:', cleanupError.message);
      }
    } else {
      resume = await Resume.create({
        student: profile._id,
        originalName: path.basename(req.file.originalname),
        filename,
        filePath: path.join('uploads', filename),
        mimeType: 'application/pdf',
        size: req.file.size,
        extractedText,
        extractedSkills,
      });
      storedFilename = undefined;
    }

    res.status(201).json({
      success: true,
      message: 'Resume uploaded and parsed successfully.',
      resume: {
        id: resume._id,
        originalName: resume.originalName,
        size: resume.size,
        createdAt: resume.createdAt,
        extractedSkills: resume.extractedSkills,
      },
    });
  } catch (error) {
    if (storedFilename) {
      try {
        await removeFile(storedFilename);
      } catch (cleanupError) {
        console.error('Could not remove an incomplete resume upload:', cleanupError.message);
      }
    }
    next(error);
  }
}

async function getMyResume(req, res, next) {
  try {
    const profile = await StudentProfile.findOne({ user: req.user._id });
    const resume = profile ? await Resume.findOne({ student: profile._id }) : null;
    res.json({
      success: true,
      resume: resume ? {
        id: resume._id,
        originalName: resume.originalName,
        size: resume.size,
        createdAt: resume.createdAt,
        extractedText: resume.extractedText,
        extractedSkills: resume.extractedSkills,
      } : null,
    });
  } catch (error) {
    next(error);
  }
}

async function getResumeFile(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ success: false, message: 'Resume not found.' });
    }
    const profile = await StudentProfile.findOne({ user: req.user._id });
    const resume = profile
      ? await Resume.findOne({ _id: req.params.id, student: profile._id })
      : null;
    if (!resume) return res.status(404).json({ success: false, message: 'Resume not found.' });

    const filePath = path.join(uploadDirectory, resume.filename);
    res.type('application/pdf');
    res.setHeader('Content-Disposition', 'inline; filename="resume.pdf"');
    res.sendFile(filePath, (error) => {
      if (error && !res.headersSent) next(error);
    });
  } catch (error) {
    next(error);
  }
}

async function getResume(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ success: false, message: 'Resume not found.' });
    }
    const profile = await StudentProfile.findOne({ user: req.user._id });
    const resume = profile
      ? await Resume.findOne({ _id: req.params.id, student: profile._id })
      : null;
    if (!resume) return res.status(404).json({ success: false, message: 'Resume not found.' });

    res.json({
      success: true,
      resume: {
        id: resume._id,
        originalName: resume.originalName,
        size: resume.size,
        createdAt: resume.createdAt,
        extractedText: resume.extractedText,
        extractedSkills: resume.extractedSkills,
      },
    });
  } catch (error) {
    next(error);
  }
}

async function deleteResume(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ success: false, message: 'Resume not found.' });
    }
    const profile = await StudentProfile.findOne({ user: req.user._id });
    const resume = profile
      ? await Resume.findOne({ _id: req.params.id, student: profile._id })
      : null;
    if (!resume) return res.status(404).json({ success: false, message: 'Resume not found.' });

    await Resume.deleteOne({ _id: resume._id });
    await removeFile(resume.filename);
    res.json({ success: true, message: 'Resume deleted.' });
  } catch (error) {
    next(error);
  }
}

module.exports = { uploadResume, getMyResume, getResume, getResumeFile, deleteResume };
