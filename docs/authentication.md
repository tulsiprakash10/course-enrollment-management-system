# Authentication and Authorization

The production authentication endpoints use the Render API base URL `https://course-enrollment-management-system-it5m.onrender.com/api` (for example, `POST /auth/register`). **LOCAL DEVELOPMENT API Base URL:** `http://localhost:5000/api`.

## 1. Student Registration (`POST /api/auth/register`)
1. `validateRegister` verifies `name` (>= 2 chars), valid `email`, and `password` (>= 6 chars).
2. `authController.register` checks `users.json` for an existing account with the normalized lowercase email (`409 Conflict` if found).
3. Password is hashed using `bcrypt.hash(password, 10)` — plain-text passwords are never stored.
4. Role is explicitly set to `'student'` (public registration can never create an admin).
5. A JWT is signed and returned alongside the user object (without `password`).

## 2. Admin Initialization (`backend/scripts/seedAdmin.js`)
- The first admin account is created from `ADMIN_NAME`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` in `backend/.env`.
- Password is hashed with `bcrypt.hash(adminPassword, 10)` and saved with `role: 'admin'`.

## 3. Login (`POST /api/auth/login`)
1. `validateLogin` validates email and password presence.
2. Controller finds the user by email in `users.json`.
3. `bcrypt.compare(password, user.password)` verifies the password (`401 Unauthorized` on mismatch).
4. `jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn })` generates the JWT.
5. Returns `200 OK` with `{ success: true, token, user }` (password omitted).

## 4. JWT Verification & Role-Based Access (`401` vs `403`)
- **`401 Unauthorized` (`protect` middleware):** Returned when the `Authorization: Bearer <token>` header is missing, malformed, expired, or the user ID in the token does not exist.
- **`403 Forbidden` (`authorizeRoles` middleware / ownership check):** Returned when the user is authenticated (`401` passed) but lacks the required role (e.g., a `student` calling `POST /api/courses` or `GET /api/enrollments`), or tries to cancel another student's enrollment.
