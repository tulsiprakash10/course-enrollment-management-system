# Practical Viva Preparation Guide (BTIN331)

## Project Overview
The **Course Enrollment Management System** (Problem Statement 22) is a full-stack web application built with **React + Vite** on the frontend and **Node.js + Express** on the backend, using **JSON file storage** (`backend/data/*.json`) for persistence.

**Deployed production API Base URL:** `https://course-enrollment-management-system-it5m.onrender.com/api` (Render). **LOCAL DEVELOPMENT API Base URL:** `http://localhost:5000/api`.

## Likely Viva Questions & Answers

**1. Why did you use Express middleware?**  
Middleware lets us separate cross-cutting concerns—logging (`logger.js`), input validation (`validate.js`), JWT authentication (`authMiddleware.js`), role checks (`roleMiddleware.js`), and error handling (`errorMiddleware.js`)—instead of duplicating that code in every controller.

**2. What is the difference between HTTP 401 and 403?**  
- `401 Unauthorized` means the user is not authenticated (missing, invalid, or expired JWT).  
- `403 Forbidden` means the user *is* authenticated, but does not have permission (e.g., a student trying to create a course or cancel another student's enrollment).

**3. How do you store passwords securely?**  
We never store plain-text passwords. During registration (`authController.js`) and admin seeding (`seedAdmin.js`), passwords are hashed with `bcrypt.hash(password, 10)`. During login, `bcrypt.compare()` checks the entered password against the stored hash. Password fields are always stripped before sending JSON responses.

**4. How do you prevent duplicate enrollments and overbooking?**  
Inside `enrollmentController.js`, `enrollInCourse` runs inside `withLock()` (a serialized promise queue in `fileStorage.js`). It checks whether `(studentId, courseId)` already exists (`409` if duplicate) and whether `enrolledCount < capacity` (`409` if full). Because `withLock()` serializes concurrent writes, two simultaneous requests cannot both claim the last seat.

**5. How does the React frontend send the JWT on protected requests?**  
In `frontend/src/services/api.js`, an Axios request interceptor reads the JWT from `localStorage` and attaches `Authorization: Bearer <token>` to every outgoing API request.

**6. What happens if a user refreshes a React Router page or accesses an admin route as a student?**  
- Client-side `ProtectedRoute.jsx` checks `AuthContext` and redirects unauthenticated users to `/login` or unauthorized roles to their own dashboard.  
- On the backend, every admin route is independently protected by `protect` and `authorizeRoles('admin')`, so API calls cannot bypass security.
