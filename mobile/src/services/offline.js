import * as SQLite from 'expo-sqlite';

let dbPromise = null;

async function getDb() {
  if (!dbPromise) {
    dbPromise = SQLite.openDatabaseAsync('sehatai.db');
  }
  return dbPromise;
}

export async function initDB() {
  const db = await getDb();
  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS cached_responses (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      question TEXT,
      response TEXT,
      language TEXT,
      created_at TEXT
    );
    CREATE TABLE IF NOT EXISTS messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      session_id TEXT,
      role TEXT,
      content TEXT,
      language TEXT,
      created_at TEXT
    );
  `);
}

export async function cacheResponse(question, response, language) {
  const db = await getDb();
  await db.runAsync(
    'INSERT INTO cached_responses (question, response, language, created_at) VALUES (?, ?, ?, ?)',
    [question, response, language, new Date().toISOString()]
  );
}

export async function getCachedResponse(question) {
  const db = await getDb();
  const row = await db.getFirstAsync(
    'SELECT * FROM cached_responses WHERE question LIKE ? LIMIT 1',
    [`%${question}%`]
  );
  return row ?? null;
}

export async function saveMessage(sessionId, role, content, language) {
  const db = await getDb();
  await db.runAsync(
    'INSERT INTO messages (session_id, role, content, language, created_at) VALUES (?, ?, ?, ?, ?)',
    [sessionId, role, content, language, new Date().toISOString()]
  );
}

export async function getMessages(sessionId) {
  const db = await getDb();
  return await db.getAllAsync(
    'SELECT * FROM messages WHERE session_id = ? ORDER BY created_at ASC',
    [sessionId]
  );
}
