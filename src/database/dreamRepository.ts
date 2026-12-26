import { getRegisteredAccountId } from '../services/registration';
import * as Crypto from 'expo-crypto';
import { getDatabase } from './database';
import type { Dream, DreamInput } from '../types/dream';

export const GUEST_DREAM_LIMIT = 2;

export async function getDreamAllowance() {
  const db = await getDatabase();
  const accountId = await getRegisteredAccountId();

  const row = await db.getFirstAsync<{ total: number }>(
    'SELECT COUNT(*) AS total FROM dreams'
  );

  const total = row?.total ?? 0;
  const registered = !!accountId;

  return {
    registered,
    total,
    remaining: registered
      ? null
      : Math.max(0, GUEST_DREAM_LIMIT - total),
  };
}

export async function createDream(input: DreamInput) {
  const db = await getDatabase();
  const registered = !!(await getRegisteredAccountId());
  const id = Crypto.randomUUID();
  const now = new Date().toISOString();

  const result = await db.runAsync(
    `INSERT INTO dreams (
      id, title, content, dreamDate, category,
      mood, vividness, tags, reflection,
      createdAt, updatedAt, syncStatus
    )
    SELECT ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?
    WHERE ? = 1 OR (
      SELECT COUNT(*) FROM dreams
    ) < ?`,
    [
      id,
      input.title.trim() || 'Untitled Dream',
      input.content.trim(),
      input.dreamDate,
      input.category,
      input.mood,
      input.vividness,
      input.tags,
      input.reflection,
      now,
      now,
      'pending',
      registered ? 1 : 0,
      GUEST_DREAM_LIMIT,
    ]
  );

  if (result.changes === 0) {
    throw new Error(
      'Your two-dream guest trial is complete. Sign in with Google to continue recording.'
    );
  }

  return id;
}

export async function getDreams(): Promise<Dream[]> {
  const db = await getDatabase();

  return db.getAllAsync<Dream>(
    `SELECT * FROM dreams
     WHERE deletedAt IS NULL
     ORDER BY dreamDate DESC, createdAt DESC`
  );
}

export async function getDream(id: string) {
  const db = await getDatabase();

  return db.getFirstAsync<Dream>(
    `SELECT * FROM dreams
     WHERE id = ? AND deletedAt IS NULL`,
    [id]
  );
}

export async function updateDream(
  id: string,
  input: DreamInput
) {
  const db = await getDatabase();

  await db.runAsync(
    `UPDATE dreams SET
      title = ?, content = ?, dreamDate = ?,
      category = ?, mood = ?, vividness = ?,
      tags = ?, reflection = ?, updatedAt = ?,
      syncStatus = 'pending'
     WHERE id = ? AND deletedAt IS NULL`,
    [
      input.title.trim() || 'Untitled Dream',
      input.content.trim(),
      input.dreamDate,
      input.category,
      input.mood,
      input.vividness,
      input.tags,
      input.reflection,
      new Date().toISOString(),
      id
    ]
  );
}

export async function deleteDream(id: string) {
  const db = await getDatabase();
  const now = new Date().toISOString();

  await db.runAsync(
    `UPDATE dreams SET
      deletedAt = ?,
      updatedAt = ?,
      syncStatus = 'pending'
     WHERE id = ?`,
    [now, now, id]
  );
}

export async function searchDreams(query: string) {
  const db = await getDatabase();
  const term = `%${query.trim()}%`;

  return db.getAllAsync<Dream>(
    `SELECT * FROM dreams
     WHERE deletedAt IS NULL
     AND (
       title LIKE ? OR content LIKE ?
       OR tags LIKE ? OR category LIKE ?
       OR mood LIKE ?
     )
     ORDER BY dreamDate DESC, createdAt DESC`,
    [term, term, term, term, term]
  );
}

export async function getPendingDreams() {
  const db = await getDatabase();

  return db.getAllAsync<Dream>(
    `SELECT * FROM dreams
     WHERE syncStatus = 'pending'`
  );
}

