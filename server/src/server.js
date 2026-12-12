require('dotenv').config({ quiet: true }); // load MONGO_URI and PORT from .env into process.env

const app = require('./app');
const connectDB = require('./config/db');

const PORT = process.env.PORT || 5000;

async function start() {
  try {
    await connectDB(process.env.MONGO_URI); // connect first, then accept requests
    app.listen(PORT, () => console.log(`API running on http://localhost:${PORT}`));
  } catch (err) {
    console.error('Failed to start server:', err.message);
    process.exit(1); // stop instead of running without a database
  }
}

start();
