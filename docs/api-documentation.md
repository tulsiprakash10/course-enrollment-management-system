# REST API Documentation

Base URL (local): `http://localhost:5000`  
All responses are JSON. Protected endpoints require header: `Authorization: Bearer <jwt_token>`.

## Health Endpoints

| Method | Endpoint | Purpose | Auth | Role | Status Codes |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `GET` | `/` | Confirm API server is running | Public | None | `200` |
| `GET` | `/api/health` | Health check with storage mode & timestamp | Public | None | `200` |

## Authentication Endpoints (`/api/auth`)

| Method | Endpoint | Purpose | Auth | Role | Status Codes |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Register a new student account (`bcrypt` hash) | Public | None | `201`, `400`, `409` |
| `POST` | `/api/auth/login` | Verify credentials and issue JWT | Public | None | `200`, `400`, `401` |
| `GET` | `/api/auth/me` | Return currently authenticated user profile | Required | Student / Admin | `200`, `401` |

## Course Endpoints (`/api/courses`)

| Method | Endpoint | Purpose | Auth | Role | Status Codes |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/courses` | List courses (supports `?search=` and `?category=`) | Public | None | `200` |
| `GET` | `/api/courses/:id` | Get single course details by ID | Public | None | `200`, `400`, `404` |
| `POST` | `/api/courses` | Create a new course | Required | Admin | `201`, `400`, `401`, `403` |
| `PUT` | `/api/courses/:id` | Update course details, capacity, or availability | Required | Admin | `200`, `400`, `401`, `403`, `404` |
| `DELETE` | `/api/courses/:id` | Delete a course and its enrollment records | Required | Admin | `200`, `400`, `401`, `403`, `404` |

## Enrollment Endpoints (`/api/enrollments`)

| Method | Endpoint | Purpose | Auth | Role | Status Codes |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/enrollments` | Enroll logged-in student in a course | Required | Student | `201`, `400`, `401`, `403`, `404`, `409` |
| `GET` | `/api/enrollments/my` | Get logged-in student's enrollments | Required | Student | `200`, `401`, `403` |
| `GET` | `/api/enrollments` | Get all student enrollment records | Required | Admin | `200`, `401`, `403` |
| `DELETE` | `/api/enrollments/:id` | Cancel enrollment & restore seat availability | Required | Student (owner) / Admin | `200`, `400`, `401`, `403`, `404` |

## HTTP Status Codes Used

- `200 OK`: Request succeeded.
- `201 Created`: New user, course, or enrollment created.
- `400 Bad Request`: Validation error (missing/invalid fields or capacity below enrolled count).
- `401 Unauthorized`: Missing, invalid, or expired JWT, or invalid login credentials.
- `403 Forbidden`: Authenticated user lacks the required role or ownership.
- `404 Not Found`: Course, enrollment, or route not found.
- `409 Conflict`: Duplicate email, duplicate enrollment, or course is full/unavailable.
- `500 Internal Server Error`: Unexpected server error handled by `errorHandler`.
