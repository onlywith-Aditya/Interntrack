const express = require('express');
const cors = require('cors');
const applicationRoutes = require('./routes/applicationRoutes');
const { errorHandler, httpError } = require('./middleware/errorHandler');

// app.js builds the Express app but does NOT start listening.
// That lets Supertest import the app and send requests without opening a port.
const app = express();

app.use(cors()); // allow the React dev server (another port) to call this API
app.use(express.json({ limit: '10kb' })); // parse JSON bodies; reject huge ones

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
app.use('/api/applications', applicationRoutes);

// Any path not matched above
app.use((req, res, next) => next(httpError(404, `Route not found: ${req.method} ${req.originalUrl}`)));

// Must be registered last so it catches errors from everything above
app.use(errorHandler);

module.exports = app;
