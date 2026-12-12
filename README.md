<div align="center">

# 📌 InternTrack

### Track every internship application. Never miss a follow-up.

A full-stack **MERN** app that keeps all your internship applications in one place,<br/>
moves each one through a clear status pipeline, and **automatically schedules your follow-ups**.

<br/>

![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248?style=for-the-badge&logo=mongodb&logoColor=white)
![Express](https://img.shields.io/badge/Express-5-000000?style=for-the-badge&logo=express&logoColor=white)
![React](https://img.shields.io/badge/React-Vite-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![Node.js](https://img.shields.io/badge/Node.js-18+-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)

![Mongoose](https://img.shields.io/badge/Mongoose-8-880000?style=flat-square&logo=mongoose&logoColor=white)
![Jest](https://img.shields.io/badge/Tests-17_passing-C21325?style=flat-square&logo=jest&logoColor=white)
![Supertest](https://img.shields.io/badge/API_tests-Supertest-555555?style=flat-square)
![CSS](https://img.shields.io/badge/Styling-Plain_CSS-1572B6?style=flat-square&logo=css3&logoColor=white)
![AI](https://img.shields.io/badge/AI_tool-CodeZero-FFD60A?style=flat-square)

<br/>

[Features](#-features) •
[Screenshots](#-screenshots) •
[Architecture](#%EF%B8%8F-architecture) •
[API](#-api) •
[Setup](#-setup-and-installation) •
[Testing](#-testing) •
[AI experience](#-ai-development-experience)

</div>

---

## 🎯 The problem

Students apply to dozens of internships across **LinkedIn, Internshala, Unstop** and company sites. Within a week it is hard to remember which companies replied, where you are in each process, and when you should follow up. Spreadsheets get messy and nobody reminds you.

> **💡 The solution:** InternTrack keeps every application in one place, moves each one through a clear status pipeline, and **automatically schedules two follow-up dates** (3 and 7 days after applying), with a **Due today** page that shows exactly whom to contact today.

---

## ✨ Features

| | Feature | How it works |
|:-:|---|---|
| 📝 | **Add, edit and delete** | Company, role, platform, stipend, status, date applied, notes. Delete asks for confirmation. |
| ⏰ | **Automatic follow-ups** | The server sets follow-up 1 = applied + 3 days and follow-up 2 = applied + 7 days, and recalculates them if the date is edited. |
| 📅 | **Due today** | Lists open applications (not *Offer* or *Rejected*) with a follow-up due today. |
| 🔍 | **Filter and search** | Filter by status; search by company name (case-insensitive, as you type). |
| 📊 | **Stats** | Live count of applications per status; click a count to filter by it. |
| ✅ | **Validation** | Checked in the browser for instant feedback **and** on the server as the source of truth (required fields, max lengths, allowed values, no future dates, no negative stipend). |
| 🛡️ | **Error handling** | Every API error returns `{ "error": "message" }`; the UI shows loading, empty and error states with a Retry button. |

### 🔄 User workflow

```mermaid
flowchart LR
    A[➕ Add application] --> B[⏰ Follow-ups set<br/>+3 and +7 days]
    B --> C[✏️ Update status<br/>as the process moves]
    C --> D[📅 Check Due today<br/>every day]
    D --> E[🔍 Find anything with<br/>stats, filter, search]
```

1. Add an application with the form on the left; follow-up dates appear on its card.
2. As the process moves on, click **Edit** and change the status: `Applied → Online Assessment → Interview → Offer / Rejected`.
3. Each day, open **Due today** to see whom to follow up with.
4. Use the stats bar, status filter and search to find any application quickly.

---

## 📸 Screenshots

<table>
  <tr>
    <th>🏠 Dashboard</th>
    <th>📅 Due today</th>
  </tr>
  <tr>
    <td><img src="docs/screenshots/home.png" alt="Dashboard with stats, form and application list"/></td>
    <td><img src="docs/screenshots/due-today.png" alt="Due today page listing follow-ups"/></td>
  </tr>
</table>

---

## 🧰 Tech stack

| Layer | Technology |
|---|---|
| 🎨 **Frontend** | React (Vite), React Router, plain CSS |
| ⚙️ **Backend** | Node.js, Express 5 |
| 🗄️ **Database** | MongoDB Atlas with Mongoose 8 |
| 🧪 **Testing** | Jest, Supertest, mongodb-memory-server |
| 🤖 **AI tooling** | CodeZero (Code0) VS Code extension by Frigga (see [AI development experience](#-ai-development-experience)) |

---

## 🏗️ Architecture

```mermaid
flowchart LR
    subgraph Client["🎨 React client (Vite)"]
        P[Pages<br/>Home · DueToday] --> C[Components<br/>Form · List · Filters · Stats]
        C --> API[api/applications.js]
    end
    subgraph Server["⚙️ Express API"]
        R[Routes<br/>+ ObjectId check] --> CT[Controllers]
        CT --> M[Mongoose model<br/>validation + hooks]
        EH[Central errorHandler]
    end
    DB[(🗄️ MongoDB Atlas<br/>applications)]
    API -- "/api/... (Vite proxy)" --> R
    M --> DB
    CT -. errors .-> EH
    EH -- "JSON { error }" --> API
```

<details>
<summary><b>📁 Folder structure</b> (click to expand)</summary>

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
│   ├── tests/applications.test.js            # 17 API tests on an in-memory MongoDB
│   └── .env.example
├── client/
│   └── src/
│       ├── api/applications.js               # all fetch calls + shared helpers
│       ├── components/  ApplicationForm, ApplicationList, Filters, StatsBar
│       ├── pages/       Home, DueToday
│       └── App.jsx                           # header, navigation, routes
└── README.md
```

</details>

### 🧠 Key design decisions

| Decision | Why |
|---|---|
| **`app.js` separate from `server.js`** | Supertest can import the app without opening a port or connecting to Atlas. |
| **Layers** (route → controller → model) | URLs, logic and data rules stay apart, so each file has one job. |
| **Two Mongoose hooks** | `pre('save')` computes follow-ups on create. The update route uses `findByIdAndUpdate`, which does **not** run save hooks, so a `pre('findOneAndUpdate')` hook recomputes them when `dateApplied` is edited. |
| **Whitelisted fields** | The controller only accepts editable fields, so a client cannot set follow-up dates directly. |
| **Safe search** | Search text is regex-escaped before querying, so characters like `.` or `(` are matched literally. |
| **Route order** | `/due` and `/stats` are declared before `/:id`, otherwise Express would treat "due" as an id. |

---

## 🔌 API

**Base URL:** `/api/applications` · All errors return `{ "error": "message" }`

| Method | Path | Description | Success | Errors |
|:-:|---|---|:-:|---|
| ![GET](https://img.shields.io/badge/GET-2E7D32?style=flat-square) | `/?status=&q=` | List; optional status filter and company search | `200` | `400` invalid status |
| ![GET](https://img.shields.io/badge/GET-2E7D32?style=flat-square) | `/due` | Open applications with a follow-up due today | `200` | |
| ![GET](https://img.shields.io/badge/GET-2E7D32?style=flat-square) | `/stats` | `{ total, byStatus: { Applied: n, … } }` | `200` | |
| ![GET](https://img.shields.io/badge/GET-2E7D32?style=flat-square) | `/:id` | One application | `200` | `400` invalid id, `404` not found |
| ![POST](https://img.shields.io/badge/POST-1565C0?style=flat-square) | `/` | Create | `201` | `400` validation error |
| ![PUT](https://img.shields.io/badge/PUT-EF6C00?style=flat-square) | `/:id` | Update (validators run) | `200` | `400`, `404` |
| ![DELETE](https://img.shields.io/badge/DELETE-C62828?style=flat-square) | `/:id` | Delete | `204` | `400`, `404` |

<details>
<summary><b>📦 Example request body</b></summary>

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

</details>

---

## 🚀 Setup and installation

> **Requirements:** Node.js 18 or newer, and a free MongoDB Atlas cluster.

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

> **🗄️ MongoDB Atlas:** create a free cluster, add a database user, allow your IP under *Network Access*, then copy the *Drivers* connection string into `server/.env` (add `/interntrack` before the `?` so data goes to an `interntrack` database).

### ▶️ Running the application

Use two terminals:

```bash
# Terminal 1: API on http://localhost:5000
cd server
npm run dev

# Terminal 2: React app on http://localhost:5173
cd client
npm run dev
```

Open **http://localhost:5173**. Vite forwards `/api` requests to the Express server.

---

## 🧪 Testing

```bash
cd server
npm test
```

The tests start a fresh in-memory MongoDB for every run, so they never touch your Atlas data. The first run downloads a MongoDB binary (pinned to 8.0.4 in `package.json`), which can take a few minutes.

> ✅ **Result: 17 tests passing**

| Area | What is tested |
|---|---|
| ➕ **Create** | valid → 201 with correct follow-ups; missing company → 400; future date → 400; client-sent follow-ups ignored |
| 📖 **Read** | unknown id → 404; invalid id → 400 |
| ✏️ **Update** | → 200; changing `dateApplied` recalculates follow-ups; invalid status → 400; unknown id → 404 |
| 🗑️ **Delete** | → 204, then GET → 404 |
| 🔍 **List** | status filter; case-insensitive search; invalid status filter → 400 |
| 📊 **Due / stats** | only open applications due today; counts per status with zeros filled in |
| 🧭 **Routing** | unknown route → JSON 404 |

---

## 🛠️ Troubleshooting

| Problem | Fix |
|---|---|
| `querySrv ECONNREFUSED` when starting the server | Your network or VPN blocks the DNS lookup that `mongodb+srv://` needs. Turn off the VPN, or add `DNS_SERVERS=8.8.8.8,1.1.1.1` to `server/.env`. |
| `Could not connect to any servers in your MongoDB Atlas cluster` | Add your current IP in Atlas → *Network Access*. |
| `bad auth : authentication failed` | Wrong user/password in `MONGO_URI`. Passwords with `@ : / #` must be URL-encoded, or use a letters-and-numbers password. |
| Frontend shows `Request failed (502)` | The API is not running. Start it with `npm run dev` in `server`. |

---

## ⚠️ Known limitations

- 👥 **No user accounts:** everyone using one deployment shares the same list. Next step: JWT authentication with an `owner` field on each application.
- 🌍 **"Today" uses the server's timezone.** Dates are stored as midnight UTC; for users in India with a server in India or UTC this is correct, but a server in a very different timezone could shift *Due today* by a day.
- 🔕 **No reminders are sent:** follow-ups are shown in the app, not emailed.
- ✏️ **Clearing a field while editing** (e.g. removing the stipend) keeps the old value, because empty fields are not sent.
- 📄 **No pagination:** fine for a few hundred applications per user.
- 🧩 **Mongoose 9 is not used:** with Mongoose 9 (MongoDB driver 7) every Jest test failed with *"Missing required sub-document 'driver' in the client metadata document"*, although the same connection worked in a plain Node script. The project uses Mongoose 8, which works both in Jest and against Atlas.

---

## 🤖 AI development experience

I used **CodeZero** (Code0), Frigga's AI coding extension for VS Code, with a free OpenRouter model, for four development activities. For each one I recorded what CodeZero did, what I checked myself and the final outcome.

> **🔎 Key takeaway:** two of the four suggestions turned out to be wrong, which is why verifying the AI output was the most important part.

| # | Activity | CodeZero's result | My decision |
|:-:|---|:-:|:-:|
| 1 | Understanding the follow-up hooks | ✅ Correct | Confirmed |
| 2 | Writing a new API test | ⚠️ Overwrote file first, then fixed | Verified diff, kept |
| 3 | Debugging a test failure | ❌ Incorrect advice | Rejected |
| 4 | Code review of the form | ⚠️ 1 of 9 findings valid | Applied 1, rejected rest |

### 1️⃣ Understanding the follow-up date hooks
- **Task:** asked CodeZero to explain the `pre('save')` and `pre('findOneAndUpdate')` hooks in `server/src/models/Application.js` and why both are needed.
- **How CodeZero helped:** it explained that save hooks run on `create()`/`save()` but are skipped by `findByIdAndUpdate`, so the second hook keeps follow-up dates correct when a PUT request edits `dateApplied`; and that `timestamps: true` makes Mongoose add a `$set` (for `updatedAt`), so `dateApplied` can be at the top level or inside `$set`.
- **What I verified:** read the code against its explanation and linked it to a real bug found earlier: the test *"recalculates follow-ups when dateApplied changes"* failed because the first version of the hook only looked inside `$set`. After fixing the hook, the test passed.
- **Outcome:** explanation confirmed correct; I can explain why the model needs two hooks.

### 2️⃣ Writing a new API test
- **Task:** asked CodeZero to write a Jest + Supertest test: `PUT /api/applications/:id` with a valid but non-existent id should return `404 { error: "Application not found" }`.
- **How CodeZero helped:** it read the test file and the controller and wrote a test in the same style.
- **What I verified:** CodeZero's first file write **replaced the whole test file with only the new test**. It noticed and rewrote the full file. I compared the result with the previous version: all 16 original tests were unchanged and only the new test was added. I then ran `npm test` myself: 17 passed.
- **Outcome:** test added (17 total). Lesson: review the diff of AI edits instead of trusting "the test passes".

### 3️⃣ Debugging a test failure
- **Task:** asked CodeZero why every Jest test failed with *"Missing required sub-document 'driver' in the client metadata document"* under Mongoose 9, while connecting outside Jest worked.
- **How CodeZero helped:** it suggested installing `mongodb-memory-server@8` and deleting `node_modules`.
- **What I verified:** the advice was **incorrect**. It confused the npm package version with the MongoDB binary version (`"version": "8.0.4"` in `package.json`); the test log showed that 8.0.4 *was* downloaded; and it ignored that a standalone Node script connected successfully (`CONNECTED OK`), which pointed to an issue with Mongoose 9's driver inside Jest.
- **Outcome:** I did **not** apply the suggestion. Switching to Mongoose 8 fixed the problem and all tests pass. Lesson: check AI debugging advice against logs and an isolated reproduction before running commands.

### 4️⃣ Code review of the form component
- **Task:** asked CodeZero to review `client/src/components/ApplicationForm.jsx` for bugs and edge cases, listing them without changing the file.
- **How CodeZero helped:** it listed nine findings, including a "high severity" NaN stipend bug, a date boundary mismatch, an error message that persists after Cancel, and missing `aria-required` attributes.
- **What I verified:** a NaN stipend cannot reach the server (the input is `type="number"`, and `JSON.stringify` turns NaN into `null`), and its proposed fix was logically wrong; the Cancel issue does not exist because React remounts the form through its `key` prop; the date check uses server local time, not UTC as claimed. The `aria-required` finding was valid.
- **Outcome:** applied only the accessibility fix (`aria-required="true"` on Company, Role and Date applied), checked the diff and tested the form in the browser. Rejected the other findings with reasons.

### 🧑‍💻 Other AI assistance
I also used **Claude** (Anthropic) as a pair programmer to scaffold the project structure and to help investigate setup problems (MongoDB Atlas DNS and IP access, the Jest/Mongoose version issue). I reviewed, ran and tested the code myself and can explain every part of it.

---

<div align="center">

## 👤 Author

**Aditya Dadhich** · MCA, Manipal University Jaipur

[![GitHub](https://img.shields.io/badge/GitHub-onlywith--Aditya-181717?style=for-the-badge&logo=github)](https://github.com/onlywith-Aditya)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-adityadadhich-0A66C2?style=for-the-badge&logo=linkedin)](https://www.linkedin.com/in/adityadadhich)
[![Portfolio](https://img.shields.io/badge/Portfolio-Visit-FFD60A?style=for-the-badge&logoColor=black)](https://onlywith-Aditya.github.io)

<sub>Built as the technical assessment for the Software Developer Intern role at Frigga Cloud.</sub>

</div>
