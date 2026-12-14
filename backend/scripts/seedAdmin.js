const dotenv = require('dotenv');
const bcrypt = require('bcrypt');
const { ensureDataFiles, readData, writeData, withLock, generateId } = require('../utils/fileStorage');
const { seedCourses } = require('./seedCourses');

dotenv.config();

const seedAdmin = async () => {
  try {
    const adminName = process.env.ADMIN_NAME || 'Administrator';
    const adminEmail = process.env.ADMIN_EMAIL;
    const adminPassword = process.env.ADMIN_PASSWORD;

    if (!adminEmail || !adminPassword) {
      console.error('Error: ADMIN_EMAIL and ADMIN_PASSWORD must be set in .env');
      process.exit(1);
    }

    await ensureDataFiles();
    const normalizedEmail = adminEmail.trim().toLowerCase();

    await withLock(async () => {
      const users = await readData('users');
      const existingAdmin = users.find((u) => u.email === normalizedEmail);

      if (existingAdmin) {
        console.log(`Admin account already exists for ${normalizedEmail}`);
        return;
      }

      const hashedPassword = await bcrypt.hash(adminPassword, 10);

      users.push({
        _id: generateId(),
        name: adminName.trim(),
        email: normalizedEmail,
        password: hashedPassword,
        role: 'admin',
        createdAt: new Date().toISOString()
      });

      await writeData('users', users);
      console.log(`Admin account initialized successfully for ${normalizedEmail}`);
    });

    await seedCourses();
    process.exit(0);
  } catch (error) {
    console.error('Failed to seed admin:', error.message);
    process.exit(1);
  }
};

seedAdmin();
