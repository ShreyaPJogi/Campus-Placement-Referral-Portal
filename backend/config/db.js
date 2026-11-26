const mongoose = require('mongoose');

async function connectDB() {
  const mongoUri = process.env.MONGO_URI;
  const maxAttempts = 3;

  if (!mongoUri) {
    throw new Error('MONGO_URI is missing. Add your MongoDB Atlas connection string to backend/.env.');
  }

  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    try {
      await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 10000 });
      console.log(`MongoDB Atlas connected: ${mongoose.connection.host}`);
      return;
    } catch (error) {
      console.error(`MongoDB Atlas connection attempt ${attempt}/${maxAttempts} failed:`, error.message);
      if (attempt === maxAttempts) throw error;
      await new Promise((resolve) => setTimeout(resolve, attempt * 1500));
    }
  }
}

module.exports = connectDB;
