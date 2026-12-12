const mongoose = require('mongoose');
const request = require('supertest');
const { MongoMemoryServer } = require('mongodb-memory-server');
const app = require('../src/app');
const Application = require('../src/models/Application');

require('dotenv').config({ quiet: true });

// By default each test run gets a brand-new MongoDB in memory, so tests never touch Atlas.
// Optional: set MONGO_URI_TEST in .env to run against a separate Atlas test database instead.
let mongo;

beforeAll(async () => {
  let uri = process.env.MONGO_URI_TEST;
  if (uri) {
    // Safety check: tests delete all documents, so never point them at real data.
    if (!/test/i.test(new URL(uri).pathname)) {
      throw new Error('MONGO_URI_TEST must use a database whose name contains "test", e.g. /interntrack-test');
    }
  } else {
    mongo = await MongoMemoryServer.create();
    uri = mongo.getUri();
  }
  await mongoose.connect(uri);
}, 300000); // up to 5 minutes: the first run downloads the MongoDB binary

afterEach(async () => {
  await Application.deleteMany({}); // every test starts with an empty collection
});

afterAll(async () => {
  await mongoose.disconnect();
  if (mongo) await mongo.stop();
});

const DAY_MS = 24 * 60 * 60 * 1000;
const daysAgo = (n) => new Date(Date.now() - n * DAY_MS);

const validApp = () => ({
  company: 'Frigga Cloud',
  role: 'Software Developer Intern',
  platform: 'LinkedIn',
  stipend: 15000,
  dateApplied: daysAgo(1).toISOString(),
});

describe('POST /api/applications', () => {
  it('creates a valid application → 201 and computes follow-up dates', async () => {
    const res = await request(app).post('/api/applications').send(validApp());

    expect(res.status).toBe(201);
    expect(res.body.company).toBe('Frigga Cloud');
    expect(res.body.status).toBe('Applied'); // default

    const applied = new Date(res.body.dateApplied).getTime();
    expect(new Date(res.body.followUp1).getTime() - applied).toBe(3 * DAY_MS);
    expect(new Date(res.body.followUp2).getTime() - applied).toBe(7 * DAY_MS);
  });

  it('rejects a missing company → 400', async () => {
    const { company, ...body } = validApp();
    const res = await request(app).post('/api/applications').send(body);

    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/Company is required/);
  });

  it('rejects a future dateApplied → 400', async () => {
    const body = { ...validApp(), dateApplied: new Date(Date.now() + 3 * DAY_MS).toISOString() };
    const res = await request(app).post('/api/applications').send(body);

    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/cannot be in the future/);
  });

  it('ignores follow-up dates sent by the client', async () => {
    const body = { ...validApp(), followUp1: '2000-01-01' };
    const res = await request(app).post('/api/applications').send(body);

    expect(res.status).toBe(201);
    expect(res.body.followUp1).not.toMatch(/^2000/);
  });
});

describe('GET /api/applications/:id', () => {
  it('returns 404 for an id that does not exist', async () => {
    const res = await request(app).get(`/api/applications/${new mongoose.Types.ObjectId()}`);
    expect(res.status).toBe(404);
    expect(res.body.error).toBe('Application not found');
  });

  it('returns 400 for an invalid id', async () => {
    const res = await request(app).get('/api/applications/not-a-real-id');
    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Invalid application id');
  });
});

describe('PUT /api/applications/:id', () => {
  it('updates an application → 200', async () => {
    const created = await Application.create(validApp());
    const res = await request(app)
      .put(`/api/applications/${created._id}`)
      .send({ status: 'Interview', notes: 'Round 1 on Monday' });

    expect(res.status).toBe(200);
    expect(res.body.status).toBe('Interview');
    expect(res.body.notes).toBe('Round 1 on Monday');
  });

  it('recalculates follow-ups when dateApplied changes', async () => {
    const created = await Application.create(validApp());
    const newDate = daysAgo(10);
    const res = await request(app)
      .put(`/api/applications/${created._id}`)
      .send({ dateApplied: newDate.toISOString() });

    expect(res.status).toBe(200);
    expect(new Date(res.body.followUp1).getTime()).toBe(newDate.getTime() + 3 * DAY_MS);
  });

  it('rejects an invalid status on update → 400', async () => {
    const created = await Application.create(validApp());
    const res = await request(app).put(`/api/applications/${created._id}`).send({ status: 'Hired' });

    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/not a valid status/);
  });

  it('returns 404 for a valid but non-existent ObjectId', async () => {
    const id = new mongoose.Types.ObjectId();
    const res = await request(app).put(`/api/applications/${id}`).send({});
    expect(res.status).toBe(404);
    expect(res.body.error).toBe('Application not found');
  });
});

describe('DELETE /api/applications/:id', () => {
  it('deletes an application → 204, then it is gone', async () => {
    const created = await Application.create(validApp());

    const del = await request(app).delete(`/api/applications/${created._id}`);
    expect(del.status).toBe(204);

    const get = await request(app).get(`/api/applications/${created._id}`);
    expect(get.status).toBe(404);
  });
});

describe('GET /api/applications (filter + search)', () => {
  beforeEach(async () => {
    await Application.create([
      { ...validApp(), company: 'Google', status: 'Interview' },
      { ...validApp(), company: 'Goldman Sachs', status: 'Applied' },
      { ...validApp(), company: 'Zomato', status: 'Applied' },
    ]);
  });

  it('filters by status', async () => {
    const res = await request(app).get('/api/applications?status=Applied');
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(2);
  });

  it('searches company case-insensitively', async () => {
    const res = await request(app).get('/api/applications?q=GO');
    expect(res.body.map((a) => a.company).sort()).toEqual(['Goldman Sachs', 'Google']);
  });

  it('rejects an unknown status filter → 400', async () => {
    const res = await request(app).get('/api/applications?status=Hired');
    expect(res.status).toBe(400);
  });
});

describe('GET /api/applications/due and /stats', () => {
  it('returns only open applications with a follow-up due today', async () => {
    await Application.create([
      { ...validApp(), company: 'Due3', dateApplied: daysAgo(3) }, // followUp1 = today
      { ...validApp(), company: 'Due7', dateApplied: daysAgo(7) }, // followUp2 = today
      { ...validApp(), company: 'NotDue', dateApplied: daysAgo(1) },
      { ...validApp(), company: 'Closed', dateApplied: daysAgo(3), status: 'Rejected' },
    ]);

    const res = await request(app).get('/api/applications/due');
    expect(res.status).toBe(200);
    expect(res.body.map((a) => a.company)).toEqual(['Due3', 'Due7']);
  });

  it('counts applications per status', async () => {
    await Application.create([
      { ...validApp(), status: 'Applied' },
      { ...validApp(), status: 'Applied' },
      { ...validApp(), status: 'Offer' },
    ]);

    const res = await request(app).get('/api/applications/stats');
    expect(res.status).toBe(200);
    expect(res.body.total).toBe(3);
    expect(res.body.byStatus).toEqual({
      Applied: 2,
      'Online Assessment': 0,
      Interview: 0,
      Offer: 1,
      Rejected: 0,
    });
  });
});

describe('Unknown routes', () => {
  it('returns JSON 404', async () => {
    const res = await request(app).get('/api/nope');
    expect(res.status).toBe(404);
    expect(res.body.error).toMatch(/Route not found/);
  });
});