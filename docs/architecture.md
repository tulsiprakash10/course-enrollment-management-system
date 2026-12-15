# Application Architecture

**Project:** Course Enrollment Management System  
**Course:** Backend Development I (`BTIN331`) — Problem Statement 22

## Client-Server Architecture

The application follows a layered client-server architecture:

**Production API Base URL:** `https://course-enrollment-management-system-it5m.onrender.com/api`
The deployed Express backend is hosted on Render. **LOCAL DEVELOPMENT API Base URL:** `http://localhost:5000/api`.

```text
React Frontend (Vite)
  │  (Axios HTTP + JWT Bearer Token)
  ▼
Express.js Server (server.js)
  │  (CORS, express.json, logger)
  ▼
Express Routes (routes/*.js)
  │  (protect, authorizeRoles, validate*)
  ▼
Controllers (controllers/*.js)
  │  (Business logic & seat capacity rules)
  ▼
JSON File Storage (utils/fileStorage.js)
  │  (fs/promises + withLock serialized queue)
  ▼
JSON Data Files (data/users.json, courses.json, enrollments.json)
```

## Layer Responsibilities

1. **React Frontend (`frontend/src/`):**
   - `pages/` renders views for guests, students, and admins.
   - `context/AuthContext.jsx` manages authentication state (`user`, `token`, `login`, `register`, `logout`).
   - `services/api.js` configures Axios with `VITE_API_URL`, attaches `Authorization: Bearer <token>`, and handles `401` responses.
   - `components/ProtectedRoute.jsx` enforces login and role checks on client routes.

2. **Express Backend (`backend/`):**
   - `server.js` configures CORS, JSON body parsing, request logging, route mounting, 404 handling, and centralized error handling.
   - `middleware/` handles logging, input validation, JWT verification, role authorization, and errors.
   - `routes/` maps REST endpoints to middleware chains and controller functions.
   - `controllers/` implements authentication, course CRUD, and enrollment/cancellation logic.
   - `utils/fileStorage.js` reads and writes `backend/data/*.json` asynchronously using `fs/promises` and a promise-based `withLock()` queue to prevent concurrent write race conditions.

## Folder Structure

```text
course-enrollment-system/
├── backend/
│   ├── data/                # Persistent JSON files (users, courses, enrollments)
│   ├── controllers/         # Route handler logic
│   ├── middleware/          # Logger, validation, auth, role, error handlers
│   ├── routes/              # Express Router definitions
│   ├── scripts/             # Idempotent admin & course seed scripts
│   ├── tests/               # Automated Node test suite (17 tests)
│   ├── utils/               # Async JSON file storage & write lock
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── components/      # Navbar, ProtectedRoute, CourseCard, Loading
│   │   ├── context/         # AuthContext
│   │   ├── pages/           # 9 application pages
│   │   └── services/        # Axios API client
│   ├── .env.example
│   ├── package.json
│   └── vercel.json
├── docs/                    # BTIN331 examination documentation
├── Course_Enrollment_System.postman_collection.json
└── README.md
```
