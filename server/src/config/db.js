const mongoose = require('mongoose');

/**
 * Connect to MongoDB using the given URI.
 * Kept in its own file so server.js uses the real Atlas database
 * while tests can connect to an in-memory database instead.
 */
async function connectDB(uri) {
  if (!uri) {
    throw new Error('MONGO_URI is not set. Copy .env.example to .env and fill it in.');
  }
  await mongoose.connect(uri);
  console.log(`MongoDB connected: ${mongoose.connection.host}`);
}

module.exports = connectDB;
