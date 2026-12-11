import type { SQLiteDatabase } from 'expo-sqlite';

export type Person = {
  personId: number;
  name: string;
  age: number;
};

const DATABASE_VERSION = 1;

/**
 * Creates the schema on first launch and applies future migrations.
 * Called by `SQLiteProvider` before any screen can use the database.
 */
export async function migrateDbIfNeeded(db: SQLiteDatabase) {
  const result = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  let currentDbVersion = result?.user_version ?? 0;

  if (currentDbVersion >= DATABASE_VERSION) {
    return;
  }

  if (currentDbVersion === 0) {
    await db.execAsync(`
      PRAGMA journal_mode = 'wal';
      CREATE TABLE IF NOT EXISTS people (
        personId INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        age INTEGER NOT NULL
      );
    `);
    currentDbVersion = 1;
  }

  // if (currentDbVersion === 1) { ...next migration... }

  await db.execAsync(`PRAGMA user_version = ${DATABASE_VERSION}`);
}

export function getPeople(db: SQLiteDatabase) {
  return db.getAllAsync<Person>('SELECT * FROM people ORDER BY personId DESC');
}

export function getPerson(db: SQLiteDatabase, personId: number) {
  return db.getFirstAsync<Person>('SELECT * FROM people WHERE personId = ?', personId);
}

export function createPerson(db: SQLiteDatabase, name: string, age: number) {
  return db.runAsync('INSERT INTO people (name, age) VALUES (?, ?)', name, age);
}

export function updatePerson(db: SQLiteDatabase, personId: number, name: string, age: number) {
  return db.runAsync('UPDATE people SET name = ?, age = ? WHERE personId = ?', name, age, personId);
}

export function deletePerson(db: SQLiteDatabase, personId: number) {
  return db.runAsync('DELETE FROM people WHERE personId = ?', personId);
}
