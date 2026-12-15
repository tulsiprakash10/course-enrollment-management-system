# Protected Enrollment Request Flow

This document traces a protected student enrollment request (`POST /api/enrollments`) from the React UI to JSON file persistence and back.

**Production API Base URL:** `https://course-enrollment-management-system-it5m.onrender.com/api` (Render). The frontend uses this base for deployed enrollment requests. **LOCAL DEVELOPMENT API Base URL:** `http://localhost:5000/api`.

## Flowchart

```text
[Student clicks "Enroll" in React UI]
              │
              ▼
[Axios api.post('/enrollments', { courseId })]
  (Request interceptor attaches Authorization: Bearer <JWT>)
              │
              ▼
[Express Server (server.js)]
  (cors -> express.json() -> logger)
              │
              ▼
[authMiddleware: protect]
  ├── Missing/Invalid JWT ──▶ 401 Unauthorized JSON
  ▼ (Valid JWT -> req.user set)
[roleMiddleware: authorizeRoles('student')]
  ├── Role !== 'student' ───▶ 403 Forbidden JSON
  ▼ (Role === 'student')
[validate: validateEnrollment]
  ├── Missing/Invalid courseId ──▶ 400 Bad Request JSON
  ▼ (Valid courseId)
[enrollmentController: enrollInCourse]
  │  Acquires fileStorage.withLock()
  ├── Course missing ────────────▶ 404 Not Found JSON
  ├── Already enrolled ──────────▶ 409 Conflict JSON
  ├── Course full/unavailable ───▶ 409 Conflict JSON
  ▼ (Seat available)
[Update courses.json (enrolledCount + 1, availability) & append to enrollments.json]
              │
              ▼
[201 Created JSON Response -> React UI updates state & available seats]
```

## Step-by-Step Explanation

1. **React Frontend:** On `StudentDashboard` or `CourseDetails`, the student clicks **Enroll**.
2. **Axios Interceptor (`frontend/src/services/api.js`):** Reads `localStorage.getItem('token')` and sets `Authorization: Bearer <token>`.
3. **Express Core Middleware (`backend/server.js`):** `cors` validates origin, `express.json()` parses `{ courseId }`, and `logger` prints the request timestamp, method, and URL.
4. **Authentication (`protect`):** Verifies the JWT signature and expiration, finds the user in `users.json`, strips `password`, and sets `req.user`.
5. **Authorization (`authorizeRoles('student')`):** Confirms `req.user.role === 'student'`; admins or other roles receive `403`.
6. **Validation (`validateEnrollment`):** Confirms `req.body.courseId` is a non-empty string.
7. **Controller & Locking (`enrollInCourse`):** Uses `withLock()` so concurrent requests run one at a time, preventing overbooking. Checks course existence, duplicate enrollment, and capacity (`enrolledCount < capacity`).
8. **Persistence & Response:** Increments `enrolledCount`, updates `availability` if full, writes `courses.json` and `enrollments.json`, and returns `201` with the populated enrollment record.
