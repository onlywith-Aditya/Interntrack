# InternTrack

A MERN web app that helps students track their internship applications and never miss a follow-up.

## The problem

Students apply to dozens of internships across LinkedIn, Internshala, Unstop and company sites. Within a week it is hard to remember which companies replied, where you are in each process, and when you should follow up. Spreadsheets get messy and nobody reminds you.

**InternTrack** keeps every application in one place, moves each one through a clear status pipeline, and **automatically schedules two follow-up dates** (3 and 7 days after applying), with a *Due today* page that shows exactly whom to contact today.

## Features

| Feature | How it works |
|---|---|
| Add, edit and delete applications | Company, role, platform, stipend, status, date applied, notes. Delete asks for confirmation. |
| Automatic follow-ups | The server sets follow-up 1 = applied + 3 days and follow-up 2 = applied + 7 days, and recalculates them if the date is edited. |
| Due today | Lists open applications (not *Offer* or *Rejected*) with a follow-up due today. |
| Filter and search | Filter by status; search by company name (case-insensitive, as you type). |
| Stats | Live count of applications per status; click a count to filter by it. |
| Validation | Checked in the browser for instant feedback **and** on the server as the source of truth (required fields, max lengths, allowed values, no future dates, no negative stipend). |
| Error handling | Every API error returns `{ "error": "message" }`; the UI shows loading, empty and error states with a Retry button. |

### User workflow

1. Add an application with the form on the left; follow-up dates appear on its card.
2. As the process moves on, click **Edit** and change the status (Applied → Online Assessment → Interview → Offer / Rejected).
3. Each day, open **Due today** to see whom to follow up with.
4. Use the stats bar, status filter and search to find any application quickly.

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React (Vite), React Router, plain CSS |
| Backend | Node.js, Express 5 |
| Database | MongoDB Atlas with Mongoose 9 |
| Testing | Jest, Supertest, mongodb-memory-server |
| AI tooling | Code0 VS Code extension (see [AI development experience](#ai-development-experience)) |

## Architecture

```text
┌──────────────────────┐   /api/... (Vite proxy)   ┌──────────────────────────────┐        ┌─────────────────┐
│  React (Vite) client  │ ────────────────────────▶ │  Express API                 │ ─────▶ │  MongoDB Atlas  │
│  pages / components   │ ◀──────────────────────── │  routes → controllers → model│ ◀───── │  applications   │
│  api/applications.js  │        JSON responses     │  central errorHandler        │        └─────────────────┘
└──────────────────────┘                            └──────────────────────────────┘
```

```text
interntrack/
├── server/
│   ├── src/
│   │   ├── config/db.js                      # connects Mongoose (URI passed in → testable)
│   │   ├── models/Application.js             # schema, validation, follow-up hooks
│   │   ├── controllers/applicationController.js  # request handling / business logic
│   │   ├── routes/applicationRoutes.js       # URL → controller, ObjectId check
│   │   ├── middleware/errorHandler.js        # one place that turns errors into JSON
│   │   ├── app.js                            # builds the Express app (imported by tests)
│   │   └── server.js                         # loads .env, connects DB, starts listening
│   ├── tests/applications.test.js            # 16 API tests on an in-memory MongoDB
│   └── .env.example
├── client/
│   └── src/
│       ├── api/applications.js               # all fetch calls + shared helpers
│       ├── components/  ApplicationForm, ApplicationList, Filters, StatsBar
│       ├── pages/       Home, DueToday
│       └── App.jsx                           # header, navigation, routes
└── README.md
```

**Key design decisions**

- **`app.js` is separate from `server.js`**, so Supertest can import the app without opening a port or connecting to Atlas.
- **Layers** (route → controller → model) keep URLs, logic and data rules apart, so each file has one job.
- **Two Mongoose hooks.** `pre('save')` computes follow-ups on create. The update route uses `findByIdAndUpdate`, which does **not** run save hooks, so a `pre('findOneAndUpdate')` hook recomputes them when `dateApplied` is edited.
- **Whitelisted fields.** The controller only accepts editable fields, so a client cannot set follow-up dates directly.
- **Safe search.** Search text is regex-escaped before querying, so characters like `.` or `(` are matched literally.
- **Route order.** `/due` and `/stats` are declared before `/:id`, otherwise Express would treat "due" as an id.

## API

Base URL: `/api/applications`. All errors return `{ "error": "message" }`.

| Method | Path | Description | Success | Errors |
|---|---|---|---|---|
| GET | `/?status=&q=` | List; optional status filter and company search | 200 | 400 invalid status |
| GET | `/due` | Open applications with a follow-up due today | 200 | |
| GET | `/stats` | `{ total, byStatus: { Applied: n, … } }` | 200 | |
| GET | `/:id` | One application | 200 | 400 invalid id, 404 not found |
| POST | `/` | Create | 201 | 400 validation error |
| PUT | `/:id` | Update (validators run) | 200 | 400, 404 |
| DELETE | `/:id` | Delete | 204 | 400, 404 |

Example request body:

```json
{
  "company": "Frigga Cloud",
  "role": "Software Developer Intern",
  "platform": "LinkedIn",
  "stipend": 15000,
  "status": "Applied",
  "dateApplied": "2026-12-10",
  "notes": "Assessment due in 72 hours"
}
```

## Setup and installation

**Requirements:** Node.js 18 or newer, and a free MongoDB Atlas cluster.

```bash
git clone https://github.com/onlywith-Aditya/interntrack.git
cd interntrack

# Backend
cd server
npm install
cp .env.example .env      # then put your Atlas connection string in MONGO_URI

# Frontend
cd ../client
npm install
```

**MongoDB Atlas:** create a free cluster, add a database user, allow your IP under *Network Access*, then copy the *Drivers* connection string into `server/.env` (add `/interntrack` before the `?` so data goes to an `interntrack` database).

## Running the application

Use two terminals:

```bash
# Terminal 1: API on http://localhost:5000
cd server
npm run dev

# Terminal 2: React app on http://localhost:5173
cd client
npm run dev
```

Open http://localhost:5173. Vite forwards `/api` requests to the Express server.

## Testing

```bash
cd server
npm test
```

The tests start a fresh in-memory MongoDB for every run, so they never touch your Atlas data. The first run downloads a MongoDB binary, which takes a minute.

| Area | What is tested |
|---|---|
| Create | valid → 201 with correct follow-ups; missing company → 400; future date → 400; client-sent follow-ups ignored |
| Read | unknown id → 404; invalid id → 400 |
| Update | → 200; changing `dateApplied` recalculates follow-ups; invalid status → 400 |
| Delete | → 204, then GET → 404 |
| List | status filter; case-insensitive search; invalid status filter → 400 |
| Due / stats | only open applications due today; counts per status with zeros filled in |
| Routing | unknown route → JSON 404 |

## Screenshots

<!-- TODO (Aditya): add your own screenshots to docs/screenshots and keep these lines -->
| Dashboard | Due today |
|---|---|
| ![Dashboard](docs/screenshots/home.png) | ![Due today](docs/screenshots/due-today.png) |

## Known limitations

- **No user accounts:** everyone using one deployment shares the same list. Next step: JWT authentication with an `owner` field on each application.
- **"Today" uses the server's timezone.** Dates are stored as midnight UTC; for users in India with a server in India or UTC this is correct, but a server in a very different timezone could shift *Due today* by a day.
- **No reminders are sent:** follow-ups are shown in the app, not emailed.
- **Clearing a field while editing** (e.g. removing the stipend) keeps the old value, because empty fields are not sent.
- **No pagination:** fine for a few hundred applications per user.

## AI development experience

<!--
TODO (Aditya): write this section yourself, honestly, after really using Code0.
Frigga Cloud requires 3–5 activities, and for each: what you asked Code0, how it helped,
what you verified yourself, and the outcome. Delete this comment when done.
-->

I used the **Code0 VS Code extension** during development for:

1. **Task:** …
   **How Code0 helped:** …
   **What I verified myself:** …
   **Outcome:** …

2. **Task:** …
3. **Task:** …

## Author

**Aditya Dadhich**, MCA, Manipal University Jaipur
[GitHub](https://github.com/onlywith-Aditya) · [LinkedIn](https://www.linkedin.com/in/adityadadhich) · [Portfolio](https://onlywith-Aditya.github.io)
