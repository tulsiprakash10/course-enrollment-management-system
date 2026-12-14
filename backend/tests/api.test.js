const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const os = require('node:os');
const bcrypt = require('bcrypt');

let tempDataDir;
let server;
let baseUrl;

let adminToken;
let student1Token;
let student2Token;
let createdCourseId;
let fullCourseId;
let deletableCourseId;
let enrollment1Id;

const request = async (urlPath, options = {}) => {
  const res = await fetch(`${baseUrl}${urlPath}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {})
    }
  });
  const data = await res.json();
  return { status: res.status, data };
};

describe('Course Enrollment Management System (JSON Storage) - 17 Scenarios', () => {
  before(async () => {
    tempDataDir = await fs.mkdtemp(path.join(os.tmpdir(), 'course-enroll-test-'));
    process.env.DATA_DIR = tempDataDir;
    process.env.JWT_SECRET = 'test_jwt_secret_for_json_storage';
    process.env.JWT_EXPIRES_IN = '1d';

    const { ensureDataFiles, readData, writeData, generateId } = require('../utils/fileStorage');
    await ensureDataFiles();

    // Seed an admin account into temp JSON storage
    const hashedPassword = await bcrypt.hash('Admin@123456', 10);
    const users = await readData('users');
    users.push({
      _id: generateId(),
      name: 'Administrator',
      email: 'admin@example.com',
      password: hashedPassword,
      role: 'admin',
      createdAt: new Date().toISOString()
    });
    await writeData('users', users);

    const app = require('../server');
    await new Promise((resolve) => {
      server = app.listen(0, () => {
        const { port } = server.address();
        baseUrl = `http://127.0.0.1:${port}`;
        resolve();
      });
    });
  });

  after(async () => {
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
    if (tempDataDir) {
      await fs.rm(tempDataDir, { recursive: true, force: true });
    }
  });

  it('1. Student registration succeeds and never exposes password', async () => {
    const { status, data } = await request('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        name: 'Aarav Sharma',
        email: 'aarav@student.edu',
        password: 'Password123'
      })
    });

    assert.equal(status, 201);
    assert.equal(data.success, true);
    assert.equal(data.user.role, 'student');
    assert.equal(data.user.password, undefined);
    assert.ok(data.token);
    student1Token = data.token;
  });

  it('2. Duplicate email registration is prevented (409)', async () => {
    const { status, data } = await request('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        name: 'Aarav Duplicate',
        email: 'aarav@student.edu',
        password: 'Password123'
      })
    });

    assert.equal(status, 409);
    assert.equal(data.success, false);
  });

  it('3. Successful login for student and admin returns JWT', async () => {
    const studentLogin = await request('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({
        email: 'aarav@student.edu',
        password: 'Password123'
      })
    });
    assert.equal(studentLogin.status, 200);
    assert.ok(studentLogin.data.token);

    const adminLogin = await request('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({
        email: 'admin@example.com',
        password: 'Admin@123456'
      })
    });
    assert.equal(adminLogin.status, 200);
    assert.equal(adminLogin.data.user.role, 'admin');
    adminToken = adminLogin.data.token;
  });

  it('4. Incorrect password login is rejected (401)', async () => {
    const { status, data } = await request('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({
        email: 'aarav@student.edu',
        password: 'WrongPassword'
      })
    });

    assert.equal(status, 401);
    assert.equal(data.success, false);
  });

  it('5. Accessing a protected route without a token is rejected (401)', async () => {
    const unauth = await request('/api/auth/me');
    assert.equal(unauth.status, 401);

    const auth = await request('/api/auth/me', {
      headers: { Authorization: `Bearer ${student1Token}` }
    });
    assert.equal(auth.status, 200);
    assert.equal(auth.data.user.email, 'aarav@student.edu');
  });

  it('6. Student attempting to access an admin route is forbidden (403)', async () => {
    const createAttempt = await request('/api/courses', {
      method: 'POST',
      headers: { Authorization: `Bearer ${student1Token}` },
      body: JSON.stringify({
        title: 'Blocked Course',
        description: 'Should fail',
        instructor: 'Nobody',
        duration: '4 weeks',
        category: 'Test',
        capacity: 10
      })
    });
    assert.equal(createAttempt.status, 403);

    const allEnrollmentsAttempt = await request('/api/enrollments', {
      headers: { Authorization: `Bearer ${student1Token}` }
    });
    assert.equal(allEnrollmentsAttempt.status, 403);
  });

  it('7. Admin creates courses successfully (201)', async () => {
    const res1 = await request('/api/courses', {
      method: 'POST',
      headers: { Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({
        title: 'Backend Development with Node.js',
        description: 'Express, REST APIs, JWT auth, and JSON file storage.',
        instructor: 'Prof. Mehta',
        duration: '8 weeks',
        category: 'Web Development',
        capacity: 2
      })
    });
    assert.equal(res1.status, 201);
    createdCourseId = res1.data.course._id;

    const res2 = await request('/api/courses', {
      method: 'POST',
      headers: { Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({
        title: 'Cloud Computing Lab',
        description: 'Single-seat practical lab.',
        instructor: 'Dr. Nair',
        duration: '4 weeks',
        category: 'Cloud',
        capacity: 1
      })
    });
    assert.equal(res2.status, 201);
    fullCourseId = res2.data.course._id;

    const res3 = await request('/api/courses', {
      method: 'POST',
      headers: { Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({
        title: 'Temporary Course',
        description: 'Will be deleted by admin.',
        instructor: 'Prof. Rao',
        duration: '2 weeks',
        category: 'General',
        capacity: 5
      })
    });
    assert.equal(res3.status, 201);
    deletableCourseId = res3.data.course._id;
  });

  it('8. Admin updates a course successfully (200)', async () => {
    const updateRes = await request(`/api/courses/${createdCourseId}`, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({ duration: '10 weeks', capacity: 3 })
    });
    assert.equal(updateRes.status, 200);
    assert.equal(updateRes.data.course.duration, '10 weeks');
    assert.equal(updateRes.data.course.capacity, 3);
  });

  it('9. Admin deletes a course successfully (200)', async () => {
    const delRes = await request(`/api/courses/${deletableCourseId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    assert.equal(delRes.status, 200);

    const checkDeleted = await request(`/api/courses/${deletableCourseId}`);
    assert.equal(checkDeleted.status, 404);
  });

  it('10. Student views available courses and searches courses (200)', async () => {
    const allRes = await request('/api/courses');
    assert.equal(allRes.status, 200);
    assert.equal(allRes.data.count, 2);

    const searchRes = await request('/api/courses?search=Node.js');
    assert.equal(searchRes.status, 200);
    assert.equal(searchRes.data.count, 1);

    const detailsRes = await request(`/api/courses/${createdCourseId}`);
    assert.equal(detailsRes.status, 200);
    assert.equal(detailsRes.data.course.title, 'Backend Development with Node.js');
  });

  it('11. Student enrolls in a course successfully (201)', async () => {
    const enrollRes = await request('/api/enrollments', {
      method: 'POST',
      headers: { Authorization: `Bearer ${student1Token}` },
      body: JSON.stringify({ courseId: createdCourseId })
    });
    assert.equal(enrollRes.status, 201);
    enrollment1Id = enrollRes.data.enrollment._id;
  });

  it('12. Duplicate enrollment is prevented (409)', async () => {
    const dupRes = await request('/api/enrollments', {
      method: 'POST',
      headers: { Authorization: `Bearer ${student1Token}` },
      body: JSON.stringify({ courseId: createdCourseId })
    });
    assert.equal(dupRes.status, 409);
  });

  it('13. Full course capacity is prevented even under simultaneous requests (409)', async () => {
    const s2Reg = await request('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        name: 'Priya Verma',
        email: 'priya@student.edu',
        password: 'Password123'
      })
    });
    student2Token = s2Reg.data.token;

    // Fire two simultaneous enrollment requests for a 1-seat course
    const [r1, r2] = await Promise.all([
      request('/api/enrollments', {
        method: 'POST',
        headers: { Authorization: `Bearer ${student1Token}` },
        body: JSON.stringify({ courseId: fullCourseId })
      }),
      request('/api/enrollments', {
        method: 'POST',
        headers: { Authorization: `Bearer ${student2Token}` },
        body: JSON.stringify({ courseId: fullCourseId })
      })
    ]);

    const statuses = [r1.status, r2.status].sort();
    assert.deepEqual(statuses, [201, 409]);

    const courseCheck = await request(`/api/courses/${fullCourseId}`);
    assert.equal(courseCheck.data.course.enrolledCount, 1);
    assert.equal(courseCheck.data.course.availability, false);
  });

  it('14 & 15. Student cancels enrollment and seat availability is restored', async () => {
    // Find which student enrolled in fullCourseId and cancel, or test on createdCourseId
    const cancelRes = await request(`/api/enrollments/${enrollment1Id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${student1Token}` }
    });
    assert.equal(cancelRes.status, 200);

    const courseCheck = await request(`/api/courses/${createdCourseId}`);
    assert.equal(courseCheck.data.course.enrolledCount, 0);
    assert.equal(courseCheck.data.course.availability, true);
  });

  it('16. Student attempting to cancel another student enrollment is forbidden (403)', async () => {
    // Student 1 enrolls again in createdCourseId
    const reEnroll = await request('/api/enrollments', {
      method: 'POST',
      headers: { Authorization: `Bearer ${student1Token}` },
      body: JSON.stringify({ courseId: createdCourseId })
    });
    assert.equal(reEnroll.status, 201);
    const newEnrollmentId = reEnroll.data.enrollment._id;

    // Student 2 tries to cancel Student 1's enrollment
    const forbiddenCancel = await request(`/api/enrollments/${newEnrollmentId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${student2Token}` }
    });
    assert.equal(forbiddenCancel.status, 403);
  });

  it('17. Data persists across backend restart', async () => {
    // Close the running server
    await new Promise((resolve) => server.close(resolve));

    // Clear module cache to simulate a fresh backend process restart
    for (const key of Object.keys(require.cache)) {
      if (key.includes(`${path.sep}backend${path.sep}`)) {
        delete require.cache[key];
      }
    }

    const restartedApp = require('../server');
    await new Promise((resolve) => {
      server = restartedApp.listen(0, () => {
        const { port } = server.address();
        baseUrl = `http://127.0.0.1:${port}`;
        resolve();
      });
    });

    // Verify courses, users, and enrollments are still present after restart
    const coursesRes = await request('/api/courses');
    assert.equal(coursesRes.status, 200);
    assert.equal(coursesRes.data.count, 2);

    const myEnrollmentsRes = await request('/api/enrollments/my', {
      headers: { Authorization: `Bearer ${student1Token}` }
    });
    assert.equal(myEnrollmentsRes.status, 200);
    assert.ok(myEnrollmentsRes.data.count >= 1);

    const adminEnrollmentsRes = await request('/api/enrollments', {
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    assert.equal(adminEnrollmentsRes.status, 200);
    assert.equal(adminEnrollmentsRes.data.count, 2);
  });

  it('18. Sample course seeder is idempotent and keyword/category search works together', async () => {
    const { seedCourses } = require('../scripts/seedCourses');
    const firstSeed = await seedCourses();
    assert.equal(firstSeed, 12);

    const secondSeed = await seedCourses();
    assert.equal(secondSeed, 0);

    const pythonSearch = await request('/api/courses?search=Python');
    assert.equal(pythonSearch.status, 200);
    assert.ok(pythonSearch.data.count >= 2);

    const figmaSearch = await request('/api/courses?search=Figma');
    assert.equal(figmaSearch.status, 200);
    assert.equal(figmaSearch.data.courses[0].title, 'UI/UX Design Fundamentals');

    const sqlSearch = await request('/api/courses?search=SQL');
    assert.equal(sqlSearch.status, 200);
    assert.equal(sqlSearch.data.courses[0].title, 'Database Management Systems');

    const combinedSearch = await request('/api/courses?search=Python&category=Data%20Science');
    assert.equal(combinedSearch.status, 200);
    assert.equal(combinedSearch.data.count, 1);
    assert.equal(combinedSearch.data.courses[0].title, 'Data Analytics with Python');
  });
});
