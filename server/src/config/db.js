const dns = require('dns');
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

  // Optional: some networks/VPNs refuse the DNS "SRV" lookup that mongodb+srv:// needs
  // (error: querySrv ECONNREFUSED). Setting DNS_SERVERS=8.8.8.8,1.1.1.1 in .env makes
  // Node use those public DNS servers instead of the system one.
  if (process.env.DNS_SERVERS) {
    dns.setServers(process.env.DNS_SERVERS.split(',').map((s) => s.trim()));
  }

  await mongoose.connect(uri);
  console.log(`MongoDB connected: ${mongoose.connection.host}`);
}

module.exports = connectDB;
