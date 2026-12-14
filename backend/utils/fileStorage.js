const fs = require('fs/promises');
const path = require('path');
const crypto = require('crypto');

const getDataDir = () => process.env.DATA_DIR || path.join(__dirname, '..', 'data');

const COLLECTIONS = ['users', 'courses', 'enrollments'];

const getFilePath = (collectionName) => {
  if (!COLLECTIONS.includes(collectionName)) {
    throw new Error(`Unknown collection: ${collectionName}`);
  }
  return path.join(getDataDir(), `${collectionName}.json`);
};

// Serialized promise queue to prevent concurrent read-modify-write race conditions
let writeLock = Promise.resolve();

const withLock = (fn) => {
  const next = writeLock.then(() => fn());
  writeLock = next.catch(() => {});
  return next;
};

const ensureDataFiles = async () => {
  const dataDir = getDataDir();
  await fs.mkdir(dataDir, { recursive: true });

  for (const name of COLLECTIONS) {
    const filePath = getFilePath(name);
    try {
      const content = await fs.readFile(filePath, 'utf8');
      if (!content.trim()) {
        await fs.writeFile(filePath, '[]\n', 'utf8');
      } else {
        JSON.parse(content);
      }
    } catch (error) {
      if (error.code === 'ENOENT' || error instanceof SyntaxError) {
        await fs.writeFile(filePath, '[]\n', 'utf8');
      } else {
        throw error;
      }
    }
  }
};

const readData = async (collectionName) => {
  await ensureDataFiles();
  const filePath = getFilePath(collectionName);

  try {
    const raw = await fs.readFile(filePath, 'utf8');
    if (!raw.trim()) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    if (error instanceof SyntaxError) {
      console.warn(`Warning: Invalid JSON in ${collectionName}.json, resetting to []`);
      await fs.writeFile(filePath, '[]\n', 'utf8');
      return [];
    }
    throw error;
  }
};

const writeData = async (collectionName, data) => {
  await ensureDataFiles();
  const filePath = getFilePath(collectionName);
  const payload = JSON.stringify(data, null, 2) + '\n';
  await fs.writeFile(filePath, payload, 'utf8');
};

const generateId = () => crypto.randomUUID();

module.exports = {
  ensureDataFiles,
  readData,
  writeData,
  withLock,
  generateId
};
