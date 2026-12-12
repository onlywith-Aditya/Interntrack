const Application = require('../models/Application');
const { STATUSES } = require('../models/Application');
const { httpError } = require('../middleware/errorHandler');

// Only these fields may come from the client. followUp1/followUp2 are always
// computed by the model, so a client can never set them directly.
const EDITABLE_FIELDS = ['company', 'role', 'platform', 'stipend', 'status', 'dateApplied', 'notes'];

function pickEditable(body = {}) {
  const data = {};
  for (const field of EDITABLE_FIELDS) {
    if (body[field] !== undefined) data[field] = body[field];
  }
  return data;
}

// Escape characters like . * ( ) so a search for "A.B" matches literally
// and a user cannot send a slow or broken regular expression.
function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// Start of today and start of tomorrow (server time): the "today" window.
function todayRange() {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const end = new Date(start);
  end.setDate(end.getDate() + 1);
  return { start, end };
}

// GET /api/applications?status=Interview&q=goo
async function listApplications(req, res, next) {
  try {
    const { status, q } = req.query;
    const filter = {};

    if (status) {
      if (!STATUSES.includes(status)) {
        throw httpError(400, `Invalid status filter. Use one of: ${STATUSES.join(', ')}`);
      }
      filter.status = status;
    }
    if (q && q.trim()) {
      filter.company = { $regex: escapeRegex(q.trim()), $options: 'i' }; // 'i' = case-insensitive
    }

    const applications = await Application.find(filter).sort({ dateApplied: -1, createdAt: -1 });
    res.json(applications);
  } catch (err) {
    next(err);
  }
}

// GET /api/applications/due: follow-ups due today, skipping closed applications
async function getDueToday(req, res, next) {
  try {
    const { start, end } = todayRange();
    const applications = await Application.find({
      status: { $nin: ['Offer', 'Rejected'] },
      $or: [
        { followUp1: { $gte: start, $lt: end } },
        { followUp2: { $gte: start, $lt: end } },
      ],
    }).sort({ company: 1 });
    res.json(applications);
  } catch (err) {
    next(err);
  }
}

// GET /api/applications/stats → { total, byStatus: { Applied: 3, Interview: 1, ... } }
async function getStats(req, res, next) {
  try {
    const groups = await Application.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);

    // Start every status at 0 so the UI always gets all five keys
    const byStatus = Object.fromEntries(STATUSES.map((s) => [s, 0]));
    let total = 0;
    for (const g of groups) {
      byStatus[g._id] = g.count;
      total += g.count;
    }
    res.json({ total, byStatus });
  } catch (err) {
    next(err);
  }
}

// GET /api/applications/:id
async function getApplication(req, res, next) {
  try {
    const application = await Application.findById(req.params.id);
    if (!application) throw httpError(404, 'Application not found');
    res.json(application);
  } catch (err) {
    next(err);
  }
}

// POST /api/applications
async function createApplication(req, res, next) {
  try {
    const application = await Application.create(pickEditable(req.body)); // runs validators + pre-save hook
    res.status(201).json(application);
  } catch (err) {
    next(err);
  }
}

// PUT /api/applications/:id
async function updateApplication(req, res, next) {
  try {
    const application = await Application.findByIdAndUpdate(req.params.id, pickEditable(req.body), {
      returnDocument: 'after', // send back the updated document, not the old one
      runValidators: true, // apply schema rules to updates too
    });
    if (!application) throw httpError(404, 'Application not found');
    res.json(application);
  } catch (err) {
    next(err);
  }
}

// DELETE /api/applications/:id
async function deleteApplication(req, res, next) {
  try {
    const application = await Application.findByIdAndDelete(req.params.id);
    if (!application) throw httpError(404, 'Application not found');
    res.status(204).end(); // 204 = success, no body
  } catch (err) {
    next(err);
  }
}

module.exports = {
  listApplications,
  getDueToday,
  getStats,
  getApplication,
  createApplication,
  updateApplication,
  deleteApplication,
};
