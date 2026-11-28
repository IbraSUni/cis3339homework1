# CIS 3339 Homework 1: Student Management System

The starter Student Management System migrated to a full-stack app:

- **Frontend:** Vue 3 (Composition API, `<script setup>`), Vue Router, Pinia, built with Vite
- **Backend:** Node.js + Express 5 REST API
- **Database:** MongoDB Community Edition (local), accessed with Mongoose

Express serves the Vue production build, so the whole app runs from one address:
**http://localhost:3000**

---

## Quick Start

```bash
# 1. Start MongoDB Community Edition (see "Start MongoDB" below)

# 2. From the project root:
npm install
npm run build
npm start

# 3. Open http://localhost:3000
```

No database setup is needed. On startup the server creates the
`cis3339_homework1` database, its collections, and its indexes automatically.

---

## Required Software

| Software | Version |
| --- | --- |
| Node.js | 20.19 or newer, or 22.12 or newer (Node 22 LTS recommended) |
| npm | 10 or newer (included with Node.js) |
| MongoDB Community Edition | 7.0 or newer, running locally on the default port `27017` |
| Web browser | Any current version of Chrome, Edge, Firefox, or Safari |

## Environment Variables

The real `.env` file is in the project root and is committed to Git on purpose.
It contains no passwords or cloud credentials.

```env
MONGODB_URI=mongodb://127.0.0.1:27017/cis3339_homework1
PORT=3000
```

| Variable | Purpose | Value used |
| --- | --- | --- |
| `MONGODB_URI` | Local MongoDB connection string | `mongodb://127.0.0.1:27017/cis3339_homework1` |
| `PORT` | Port for the Express server | `3000` |

The server reads this file from the project root no matter which folder it is started from.

## Start MongoDB Community Edition

Start the local MongoDB service before running `npm start`:

| OS | Command |
| --- | --- |
| Windows | MongoDB is usually installed as the **MongoDB** Windows service and starts automatically. To start it manually, open **Services**, find **MongoDB Server**, and click **Start**, or run `net start MongoDB` in an Administrator terminal. |
| macOS (Homebrew) | `brew services start mongodb-community` |
| Linux (systemd) | `sudo systemctl start mongod` |

Check that it is running (optional):

```bash
mongosh --eval "db.runCommand({ ping: 1 })"
```

If MongoDB is not running yet, the server still starts, logs a clear message,
retries every 5 seconds, and the app shows "The database is not available right now"
until MongoDB is up.

## Install, Build, and Run

All commands run from the **project root**:

| Step | Command | What it does |
| --- | --- | --- |
| Install | `npm install` | Installs frontend and backend dependencies (npm workspaces) |
| Build | `npm run build` | Builds the Vue production files into `frontend/dist/` |
| Start | `npm start` | Starts Express, connects to MongoDB, and serves the app |
| Open | http://localhost:3000 | The application |

Refreshing any page (for example http://localhost:3000/courses) works, because
Express returns the Vue app for every non-API route.

Per-folder commands also work: `cd frontend && npm run build`, then `cd backend && npm start`.

### Development mode (optional)

Hot-reloading frontend plus an auto-restarting backend, in two terminals:

```bash
npm run dev:server   # Express API on http://localhost:3000 (restarts on changes)
npm run dev:client   # Vite dev server on http://localhost:5173 (proxies /api to :3000)
```

---

## Features

### Students (`/students`)
- Add a student (name, student ID, phone, ZIP) with field validation
- Duplicate student IDs are rejected (checked in the browser, the API, and a unique index)
- Search by full or partial name (not case-sensitive) or by student ID
- List every student; delete a student after confirming (also removes their enrollments)

### Courses (`/courses`)
- Add a course (course ID, course name). IDs are normalized: `cis3339` is saved as `CIS 3339`
- Duplicate course IDs are rejected
- List all courses with the number of enrolled students; delete a course after
  confirming (also removes its enrollments)

### Enrollments (`/enrollments`)
- Select an existing student and course (dropdowns are loaded from the API) and enroll
- Duplicate enrollments are rejected
- Select a course and list every enrolled student; remove a student from a course

### User experience
- Consistent layout, navigation, and styling on every page
- Responsive from phone to desktop (tables become stacked cards on small screens)
- Accessible: labels on every control, `aria-invalid` and `aria-describedby` on errors,
  skip link, focus management, keyboard-friendly confirmation dialog, live announcements
- Clear loading, success, error, and empty states on every view

---

## How the Requirements Are Met

| Requirement | Where |
| --- | --- |
| Vue 3 Composition API only | Every component uses `<script setup>`; no Options API |
| Vue Router | `frontend/src/router/index.js` (history mode, 404 route, page titles) |
| Pinia shared state | `frontend/src/stores/` (`students`, `courses`, `enrollments`, `toast`, `confirm`) |
| Reusable components | `frontend/src/components/` (`ui/`, `layout/`, `students/`, `courses/`, `enrollments/`) |
| Reactive state, computed, lifecycle hooks, events | Views use `onMounted` to load data; stores use `ref`/`computed`; forms use the `useForm` composable |
| HTTP calls to Express | `frontend/src/api/` (fetch wrapper with error handling) |
| No legacy DOM scripts | The old `index.html`, `courses.html`, and `script.js` were replaced by the Vue app |
| MongoDB instead of JSON files | `backend/src/models/` (Mongoose); `students.json` was removed |
| Schemas and validation | Mongoose schemas with required fields, formats, lengths, unique indexes |
| Auto-create DB structures | `backend/src/db.js`, `initializeDatabase()` runs on every start |
| Connection string from `.env` | `backend/src/config.js` (dotenv) |
| Status codes and JSON errors | `backend/src/middleware/errorHandler.js` (400, 404, 409, 503, 500) |
| Data integrity and cascade deletes | `backend/src/routes/*.js` and `backend/src/models/Enrollment.js` |
| Production build served by Express | `backend/src/app.js` (static files and SPA fallback) |

---

## Data Model (MongoDB)

Database: `cis3339_homework1`

| Collection | Fields | Indexes |
| --- | --- | --- |
| `students` | `studentId` (1 to 10 digits), `name`, `phone` (7 to 15 digits), `zip` (`12345` or `12345-6789`), timestamps | unique `studentId`; `name` |
| `courses` | `courseId` (e.g. `CIS 3339`), `courseName`, timestamps | unique `courseId` |
| `enrollments` | `student` (ref → students), `course` (ref → courses), `enrolledAt` | unique (`student`, `course`); `course` |

### Data integrity rules
- An enrollment can only reference an existing student and course. The API returns 404 otherwise,
  and the `Enrollment` schema validates both references too.
- Deleting a student deletes that student's enrollments.
- Deleting a course deletes that course's enrollments.
- Duplicate students, courses, and enrollments are rejected with **409 Conflict**
  (checked first by the API, and guaranteed by unique indexes).

---

## REST API

Base URL: `http://localhost:3000/api`. Every response is JSON. Errors look like
`{ "error": "message", "details": { "field": "message" } }` (`details` only for field errors).

| Method | Path | Description | Success | Errors |
| --- | --- | --- | --- | --- |
| GET | `/health` | Server and database status | 200 | |
| GET | `/students?search=john` | All students, or search by name or ID | 200 | 400 |
| GET | `/students/:studentId` | One student and their courses | 200 | 404 |
| POST | `/students` | Body `{ name, studentId, phone, zip }` | 201 | 400, 409 |
| DELETE | `/students/:studentId` | Delete student and their enrollments | 200 | 404 |
| GET | `/courses` | All courses with `enrollmentCount` | 200 | |
| GET | `/courses/:courseId` | One course | 200 | 404 |
| GET | `/courses/:courseId/students` | Students enrolled in the course | 200 | 404 |
| POST | `/courses` | Body `{ courseId, courseName }` | 201 | 400, 409 |
| DELETE | `/courses/:courseId` | Delete course and its enrollments | 200 | 404 |
| GET | `/enrollments?courseId=&studentId=` | Enrollments (optionally filtered) | 200 | 404 |
| POST | `/enrollments` | Body `{ studentId, courseId }` | 201 | 400, 404, 409 |
| DELETE | `/enrollments/:id` | Remove one student from one course | 200 | 400, 404 |

When MongoDB is unavailable, data routes return **503** with a clear message.
Course IDs in URLs must be URL-encoded (`CIS 3339` → `CIS%203339`).

---

## Project Structure

```
cis3339-homework1/
├── .env                    # Local MongoDB settings (committed on purpose)
├── package.json            # Root scripts: install / build / start (npm workspaces)
├── backend/
│   ├── server.js           # Entry point: starts Express, connects to MongoDB
│   └── src/
│       ├── app.js          # Express app: API routes, static files, SPA fallback
│       ├── config.js       # Loads .env
│       ├── db.js           # Connection with retries; creates collections and indexes
│       ├── middleware/     # requireDatabase (503), errorHandler (JSON errors)
│       ├── models/         # Student, Course, Enrollment (Mongoose schemas)
│       ├── routes/         # students, courses, enrollments
│       └── utils/          # HttpError, input normalization
└── frontend/
    ├── index.html
    ├── vite.config.js      # Build output: frontend/dist; dev proxy for /api
    └── src/
        ├── main.js         # Creates the app with Pinia and Vue Router
        ├── App.vue         # Layout: header, <RouterView>, footer, toasts, dialog
        ├── api/            # fetch wrapper + API functions
        ├── assets/         # Global styles and design tokens
        ├── components/
        │   ├── layout/     # AppHeader, AppFooter
        │   ├── ui/         # BaseButton, FormField, SelectField, DataTable, SectionCard, ...
        │   ├── students/   # StudentSearchForm, StudentForm, StudentTable
        │   ├── courses/    # CourseForm, CourseTable
        │   └── enrollments/# EnrollmentForm, CourseRoster
        ├── composables/    # useForm (form state + validation)
        ├── router/         # Routes: /students, /courses, /enrollments, 404
        ├── stores/         # Pinia stores
        ├── utils/          # Validators and formatting helpers
        └── views/          # StudentsView, CoursesView, EnrollmentsView, NotFoundView
```

---

## Troubleshooting

| Problem | Fix |
| --- | --- |
| "The database is not available right now" | Start MongoDB (see above). The server reconnects automatically. |
| Blank page or "The frontend has not been built yet" | Run `npm run build`, then `npm start`. |
| `Port 3000 is already in use` | Stop the other program, or change `PORT` in `.env`. |
| `npm run build` fails with an engine or syntax error | Update Node.js to 20.19+ or 22.12+. |
| Missing dependency | Run `npm install` in the project root. |
