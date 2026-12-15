# Middleware Implementation

Express middleware functions process requests sequentially before reaching route controllers and handle errors centrally after routes.

**Production API Base URL:** `https://course-enrollment-management-system-it5m.onrender.com/api` (Render). **LOCAL DEVELOPMENT API Base URL:** `http://localhost:5000/api`.

## Implemented Middleware

1. **Logging Middleware (`backend/middleware/logger.js`)**
   - **Purpose:** Logs an ISO timestamp, HTTP method (`GET`, `POST`, etc.), and `req.originalUrl` for every incoming request.
   - **Registration:** Global (`app.use(logger)`).

2. **Validation Middleware (`backend/middleware/validate.js`)**
   - **Purpose:** Validates request bodies and URL parameters before controllers execute, returning `400 Bad Request` on invalid data.
   - **Exports:** `validateRegister`, `validateLogin`, `validateCourse`, `validateCourseUpdate`, `validateEnrollment`, `validateIdParam`.
   - **Registration:** Per-route on `POST`, `PUT`, `GET /:id`, and `DELETE /:id`.

3. **Authentication Middleware (`backend/middleware/authMiddleware.js` — `protect`)**
   - **Purpose:** Extracts the Bearer token from `Authorization`, verifies it with `jwt.verify(token, process.env.JWT_SECRET)`, loads the user from `users.json` (excluding `password`), and attaches `req.user`. Returns `401` if missing/invalid/expired.
   - **Registration:** Per-route on all protected endpoints.

4. **Authorization Middleware (`backend/middleware/roleMiddleware.js` — `authorizeRoles`)**
   - **Purpose:** Higher-order middleware `authorizeRoles(...allowedRoles)` that checks `req.user.role`. Returns `403 Forbidden` if the user's role is not permitted.
   - **Registration:** Immediately after `protect` on role-restricted routes (`admin` or `student`).

5. **Error-Handling Middleware (`backend/middleware/errorMiddleware.js` — `notFound`, `errorHandler`)**
   - **Purpose:** `notFound` catches unmatched routes (`404`); `errorHandler` catches forwarded errors and returns consistent `{ success: false, message }` JSON responses.
   - **Registration:** Registered **after** all API routes in `server.js`.

## Middleware Registration Order in `server.js`

```text
1. cors(...)          -> Enable cross-origin requests from frontend
2. express.json()     -> Parse incoming JSON request bodies
3. logger             -> Log method, URL, and timestamp
4. /api/auth          -> Auth routes (with validate*, protect)
5. /api/courses       -> Course routes (with protect, authorizeRoles, validate*)
6. /api/enrollments   -> Enrollment routes (with protect, authorizeRoles, validate*)
7. notFound           -> Catch unknown routes (404)
8. errorHandler       -> Centralized JSON error response
```
