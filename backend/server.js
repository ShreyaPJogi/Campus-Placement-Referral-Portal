require('dotenv').config();

const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const loadConfig = require('./config/env');
const healthRoutes = require('./routes/healthRoutes');
const authRoutes = require('./routes/authRoutes');
const protectedTestRoutes = require('./routes/protectedTestRoutes');
const studentRoutes = require('./routes/studentRoutes');
const recruiterRoutes = require('./routes/recruiterRoutes');
const jobRoutes = require('./routes/jobRoutes');
const adminRoutes = require('./routes/adminRoutes');
const resumeRoutes = require('./routes/resumeRoutes');
const applicationRoutes = require('./routes/applicationRoutes');
const errorHandler = require('./middleware/errorHandler');

function createApp(config) {
  const app = express();

  app.use(cors({
    origin(origin, callback) {
      callback(null, !origin || config.frontendOrigins.includes(origin));
    },
    credentials: true,
  }));
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  app.use('/api/health', healthRoutes);
  app.use('/api/auth', authRoutes);
  app.use('/api/test', protectedTestRoutes);
  app.use('/api/students', studentRoutes);
  app.use('/api/recruiters', recruiterRoutes);
  app.use('/api/jobs', jobRoutes);
  app.use('/api/admin', adminRoutes);
  app.use('/api/resumes', resumeRoutes);
  app.use('/api/applications', applicationRoutes);

  app.use((req, res) => {
    res.status(404).json({ success: false, message: 'API route not found.' });
  });

  app.use(errorHandler);
  return app;
}

async function startServer() {
  let config;
  try {
    config = loadConfig();
  } catch (error) {
    console.error('Invalid server configuration:', error.message);
    process.exitCode = 1;
    return;
  }

  try {
    await connectDB();
  } catch (error) {
    console.error('\nSERVER CANNOT START WITHOUT A VALID MONGODB ATLAS CONNECTION');
    console.error('Check backend/.env and ensure MONGO_URI is complete and the database user/IP are allowed.');
    console.error('Actual error:', error);
    process.exitCode = 1;
    return;
  }

  createApp(config).listen(config.port, () => {
    console.log(`Backend server listening on port ${config.port}`);
  });
}

if (require.main === module) {
  startServer();
}

module.exports = { createApp, startServer };
