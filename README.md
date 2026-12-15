# Course Enrollment Management System

**Course:** Backend Development (`BTIN331`)  
**Problem Statement:** 22  

A full-stack Course Enrollment Management System built with **Node.js**, **Express.js**, **JSON File Storage**, and **React.js (Vite)**. Students can browse available courses, search/filter courses, view course details, enroll in courses, and cancel their enrollments. Administrators can manage courses (CRUD), monitor seat capacity, and view/manage all student enrollment records.

**Production backend:** [https://course-enrollment-management-system-it5m.onrender.com](https://course-enrollment-management-system-it5m.onrender.com)

**Production API Base URL:** `https://course-enrollment-management-system-it5m.onrender.com/api`

---

## Features

### Student Features
- Register a new student account (passwords hashed with `bcrypt`).
- Login with email and password (`JWT` authentication).
- Browse and search all available courses by keyword and category.
- View individual course details (description, instructor, duration, available seats).
- Enroll in an available course (prevents duplicate enrollment and enforces seat capacity).
- View enrolled courses and cancel own enrollments (automatically restores seat availability).
- Role-protected navigation and logout.

### Admin Features
- Secure admin login (first admin initialized via environment variables and `seedAdmin.js`; public registration never grants admin privileges).
- Admin dashboard with total courses, enrolled students, total enrollments, and seat availability overview.
- Full Course CRUD (create, read, update, delete courses).
- View and manage all student enrollment records.

---

## Technologies Used

- **Frontend:** React.js (Vite), JavaScript, HTML, CSS, Axios, React Router DOM
- **Backend:** Node.js, Express.js, JavaScript
- **Storage:** Asynchronous JSON File Storage (`fs/promises`) with serialized write locking (`backend/utils/fileStorage.js`)
- **Security & Middleware:** `bcrypt`, `jsonwebtoken`, `dotenv`, `cors`, custom logger, validation, auth, role, and error-handling middleware
- **Testing:** Node built-in test runner (`node:test`) and Postman

---

## Project Folder Structure

```text
course-enrollment-system/
├── backend/
│   ├── data/
│   │   ├── users.json
│   │   ├── courses.json
│   │   └── enrollments.json
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── courseController.js
│   │   └── enrollmentController.js
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   ├── roleMiddleware.js
│   │   ├── logger.js
│   │   ├── validate.js
│   │   └── errorMiddleware.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── courseRoutes.js
│   │   └── enrollmentRoutes.js
│   ├── scripts/
│   │   └── seedAdmin.js
│   ├── tests/
│   │   └── api.test.js
│   ├── utils/
│   │   └── fileStorage.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── CourseCard.jsx
│   │   │   ├── Loading.jsx
│   │   │   ├── Navbar.jsx
│   │   │   └── ProtectedRoute.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── pages/
│   │   │   ├── AdminDashboard.jsx
│   │   │   ├── CourseDetails.jsx
│   │   │   ├── Home.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── ManageCourses.jsx
│   │   │   ├── ManageEnrollments.jsx
│   │   │   ├── MyEnrollments.jsx
│   │   │   ├── Register.jsx
│   │   │   └── StudentDashboard.jsx
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   ├── vercel.json
│   └── vite.config.js
├── .gitignore
├── Course_Enrollment_System.postman_collection.json
└── README.md
```

---

## JSON File Storage Architecture

All application data is persisted locally in `backend/data/`:
- `users.json` — stores registered students and seeded admin accounts (`_id`, `name`, `email`, `password` [bcrypt hash], `role`, `createdAt`).
- `courses.json` — stores course records (`_id`, `title`, `description`, `instructor`, `duration`, `category`, `capacity`, `enrolledCount`, `availability`, `createdAt`).
- `enrollments.json` — stores student enrollments (`_id`, `studentId`, `courseId`, `enrollmentDate`, `status`).

`backend/utils/fileStorage.js`:
- Automatically creates `backend/data/` and missing `.json` files on startup.
- Uses `fs/promises` for asynchronous reads and writes.
- Handles empty or invalid JSON files safely by resetting to `[]`.
- Provides `withLock()` (a serialized promise queue) so concurrent enrollment/cancellation requests cannot exceed course capacity.

---

## REST API Documentation

### Health APIs
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/` | Public | API status message |
| `GET` | `/api/health` | Public | Health check with storage mode and timestamp |

### Authentication APIs
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Register a new student account |
| `POST` | `/api/auth/login` | Public | Authenticate user and return JWT |
| `GET` | `/api/auth/me` | Private | Get currently authenticated user |

### Course APIs
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/courses` | Public | List all courses (supports `?search=` and `?category=`) |
| `GET` | `/api/courses/:id` | Public | Get single course details |
| `POST` | `/api/courses` | Admin | Create a new course |
| `PUT` | `/api/courses/:id` | Admin | Update course details |
| `DELETE` | `/api/courses/:id` | Admin | Delete a course and its enrollments |

### Enrollment APIs
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/enrollments` | Student | Enroll logged-in student in a course |
| `GET` | `/api/enrollments/my` | Student | View logged-in student's enrollments |
| `GET` | `/api/enrollments` | Admin | View all enrollment records |
| `DELETE` | `/api/enrollments/:id` | Student (owner) / Admin | Cancel an enrollment and restore seat availability |

---

## Installation & Running Locally

### 1. Backend Setup
```bash
cd backend
npm install
```

Create `backend/.env` from `backend/.env.example` for **LOCAL DEVELOPMENT**:
```env
PORT=5000
JWT_SECRET=your_secret_key
JWT_EXPIRES_IN=1d
CLIENT_URL=http://localhost:5173
ADMIN_NAME=Administrator
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=change_this_password
```

Initialize the first admin account:
```bash
npm run seed
```

Start the backend server:
```bash
npm run dev
```

Run automated backend API tests (17 scenarios):
```bash
npm test
```

### 2. Frontend Setup
```bash
cd frontend
npm install
```

Create `frontend/.env` for **LOCAL DEVELOPMENT** (override the production value from `.env.example`):
```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend development server:
```bash
npm run dev
```

Build for production:
```bash
npm run build
```

---

## Demo Credentials (Local Setup)

- **Admin:** Configured via `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `backend/.env` after running `npm run seed` (default example in `.env.example`: `admin@example.com`).
- **Student:** Register any new account from the **Register** page (e.g., `student@college.edu`) or via `POST /api/auth/register`.

---

## Postman Testing

Import `Course_Enrollment_System.postman_collection.json` into Postman to test authentication, role-based access control, course CRUD, and enrollment capacity workflows.

---

## Examination Documentation (`docs/`)

- [Architecture Overview](docs/architecture.md)
- [REST API Documentation](docs/api-documentation.md)
- [Middleware Guide](docs/middleware.md)
- [Protected Enrollment Request Flow](docs/request-flow.md)
- [Authentication & Authorization](docs/authentication.md)
- [API Testing Report](docs/testing.md)
- [Practical Viva Q&A](docs/practical-viva.md)

---

## Deployment Instructions

### 1. GitHub
Initialize a Git repository at the project root, verify `.env` is ignored by `.gitignore`, commit your code, and push to GitHub.

### 2. Backend (Render)
- Use `backend/render.yaml` or create a Web Service with Root Directory `backend`, Build Command `npm install`, and Start Command `npm run seed && npm start`.
- Set environment variables: `JWT_SECRET`, `JWT_EXPIRES_IN`, `CLIENT_URL` (your Vercel URL), `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`.

### 3. Frontend (Vercel)
- Import the GitHub repository with Root Directory `frontend` and Framework Preset `Vite` (`frontend/vercel.json` handles React Router SPA rewrites).
- Set the production environment variable `VITE_API_URL=https://course-enrollment-management-system-it5m.onrender.com/api`.
- The frontend uses this centralized API base URL for authentication, courses, and enrollment requests.

---

## Known Limitations

- **Local JSON File Persistence:** Data is stored in `backend/data/*.json` on the local filesystem. On cloud hosting platforms with ephemeral/temporary filesystems (such as Render's free tier), uploaded or newly created JSON records may reset when the container restarts unless a persistent disk is attached.
- **Single-Process Locking:** The `withLock()` queue serializes writes within a single Node.js process and is designed for local/single-instance practical demonstrations.
