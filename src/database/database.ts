import * as SQLite from 'expo-sqlite';

let databasePromise: Promise<SQLite.SQLiteDatabase> | null = null;

async function initializeDatabase() {
  const db = await SQLite.openDatabaseAsync('dreamscape.db');

  await db.execAsync(`
    PRAGMA journal_mode = WAL;

    CREATE TABLE IF NOT EXISTS dreams (
      id TEXT PRIMARY KEY NOT NULL,
      title TEXT NOT NULL,
      content TEXT NOT NULL,
      dreamDate TEXT NOT NULL,
      category TEXT NOT NULL DEFAULT 'Normal',
      mood TEXT NOT NULL DEFAULT 'Neutral',
      vividness INTEGER NOT NULL DEFAULT 5
        CHECK(vividness BETWEEN 1 AND 10),
      tags TEXT NOT NULL DEFAULT '',
      reflection TEXT NOT NULL DEFAULT '',
      createdAt TEXT NOT NULL,
      updatedAt TEXT NOT NULL,
      syncStatus TEXT NOT NULL DEFAULT 'pending',
      deletedAt TEXT
    );

    CREATE INDEX IF NOT EXISTS idx_dream_date
      ON dreams(dreamDate);

    CREATE INDEX IF NOT EXISTS idx_dream_sync
      ON dreams(syncStatus);
  `);

  return db;
}

export function getDatabase() {
  if (!databasePromise) {
    databasePromise = initializeDatabase().catch(error => {
      databasePromise = null;
      throw error;
    });
  }

  return databasePromise;
}
