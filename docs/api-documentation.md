# REST API Documentation

**Production API Base URL:** `https://course-enrollment-management-system-it5m.onrender.com/api`

**LOCAL DEVELOPMENT API Base URL:** `http://localhost:5000/api`
Endpoint paths below are relative to the API base URL (for example, `POST /auth/register`). The production API is hosted on Render; localhost is for local development only. All responses are JSON. Protected endpoints require header: `Authorization: Bearer <jwt_token>`.

## Health Endpoints

| Method | Endpoint | Purpose | Auth | Role | Status Codes |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `GET` | `https://course-enrollment-management-system-it5m.onrender.com/` (backend root) | Confirm API server is running | Public | None | `200` |
| `GET` | `/health` | Health check with storage mode & timestamp | Public | None | `200` |

## Authentication Endpoints (`/auth`)

| Method | Endpoint | Purpose | Auth | Role | Status Codes |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `POST` | `/auth/register` | Register a new student account (`bcrypt` hash) | Public | None | `201`, `400`, `409` |
| `POST` | `/auth/login` | Verify credentials and issue JWT | Public | None | `200`, `400`, `401` |
| `GET` | `/auth/me` | Return currently authenticated user profile | Required | Student / Admin | `200`, `401` |

## Course Endpoints (`/courses`)

| Method | Endpoint | Purpose | Auth | Role | Status Codes |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `GET` | `/courses` | List courses (supports `?search=` and `?category=`) | Public | None | `200` |
| `GET` | `/courses/:id` | Get single course details by ID | Public | None | `200`, `400`, `404` |
| `POST` | `/courses` | Create a new course | Required | Admin | `201`, `400`, `401`, `403` |
| `PUT` | `/courses/:id` | Update course details, capacity, or availability | Required | Admin | `200`, `400`, `401`, `403`, `404` |
| `DELETE` | `/courses/:id` | Delete a course and its enrollment records | Required | Admin | `200`, `400`, `401`, `403`, `404` |

## Enrollment Endpoints (`/enrollments`)

| Method | Endpoint | Purpose | Auth | Role | Status Codes |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `POST` | `/enrollments` | Enroll logged-in student in a course | Required | Student | `201`, `400`, `401`, `403`, `404`, `409` |
| `GET` | `/enrollments/my` | Get logged-in student's enrollments | Required | Student | `200`, `401`, `403` |
| `GET` | `/enrollments` | Get all student enrollment records | Required | Admin | `200`, `401`, `403` |
| `DELETE` | `/enrollments/:id` | Cancel enrollment & restore seat availability | Required | Student (owner) / Admin | `200`, `400`, `401`, `403`, `404` |

## HTTP Status Codes Used

- `200 OK`: Request succeeded.
- `201 Created`: New user, course, or enrollment created.
- `400 Bad Request`: Validation error (missing/invalid fields or capacity below enrolled count).
- `401 Unauthorized`: Missing, invalid, or expired JWT, or invalid login credentials.
- `403 Forbidden`: Authenticated user lacks the required role or ownership.
- `404 Not Found`: Course, enrollment, or route not found.
- `409 Conflict`: Duplicate email, duplicate enrollment, or course is full/unavailable.
- `500 Internal Server Error`: Unexpected server error handled by `errorHandler`.
