# API Testing Documentation

Automated tests are implemented in `backend/tests/api.test.js` using Node's built-in `node:test` runner and `node:assert/strict`. An importable Postman collection is also provided at `Course_Enrollment_System.postman_collection.json`.

**Production API Base URL:** `https://course-enrollment-management-system-it5m.onrender.com/api` (Render). The automated test suite runs against an isolated local test server and temporary JSON data; it does not modify or test production data. The Postman collection defaults to the production API base URL. **LOCAL DEVELOPMENT API Base URL:** `http://localhost:5000/api`.

## Documented API Test Cases

| # | Test Case Name | Method & Endpoint | Input | Expected Result | Actual Result |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | Student Registration | `POST /api/auth/register` | `{ name, email, password }` | `201 Created`, role=`student`, JWT returned, no `password` field | **Passed** (`201`) |
| 2 | Duplicate Email Registration | `POST /api/auth/register` | Existing student email | `409 Conflict`, duplicate prevented | **Passed** (`409`) |
| 3 | Successful Login & JWT | `POST /api/auth/login` | Valid email & password | `200 OK`, returns `token` and `user` | **Passed** (`200`) |
| 4 | Invalid Password Login | `POST /api/auth/login` | Valid email, wrong password | `401 Unauthorized` | **Passed** (`401`) |
| 5 | Protected Route Without JWT | `GET /api/auth/me` | No `Authorization` header | `401 Unauthorized` | **Passed** (`401`) |
| 6 | Student Accessing Admin Route | `POST /api/courses` | Student JWT + course payload | `403 Forbidden` | **Passed** (`403`) |
| 7 | Admin Creates Course | `POST /api/courses` | Admin JWT + valid course data | `201 Created`, `enrolledCount: 0` | **Passed** (`201`) |
| 8 | Student Enrolls in Course | `POST /api/enrollments` | Student JWT + `{ courseId }` | `201 Created`, `enrolledCount` incremented | **Passed** (`201`) |
| 9 | Duplicate Enrollment Blocked | `POST /api/enrollments` | Same student JWT + same `courseId` | `409 Conflict` | **Passed** (`409`) |
| 10 | Full Course Capacity Enforced | `POST /api/enrollments` | Two simultaneous requests for 1-seat course | One `201 Created`, one `409 Conflict`, `enrolledCount: 1` | **Passed** (`[201, 409]`) |
| 11 | Cancel & Restore Seat | `DELETE /api/enrollments/:id` | Owner student JWT | `200 OK`, `enrolledCount` decremented, `availability: true` | **Passed** (`200`) |
| 12 | Cross-Student Cancel Blocked | `DELETE /api/enrollments/:id` | Student 2 JWT on Student 1 enrollment | `403 Forbidden` | **Passed** (`403`) |
| 13 | Persistence Across Restart | `GET /api/courses`, `/api/enrollments` | Server restarted on same `DATA_DIR` | All courses and enrollments remain intact | **Passed** (`200`) |
| 14 | Keyword & Category Search | `GET /api/courses?search=Python&category=Data%20Science` | Query params `search` & `category` | `200 OK`, returns matching course(s) | **Passed** (`200`) |

## Running Tests

```powershell
cd backend
npm test
```
