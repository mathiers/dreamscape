import { getAuthorizedBackupSession } from './backupAccount';
import { getDatabase } from '../database/database';
import type { Dream } from '../types/dream';

const DRIVE = 'https://www.googleapis.com/drive/v3';
const SHEETS = 'https://sheets.googleapis.com/v4/spreadsheets';
const BACKUP_NAME = 'Dreamscape Backup';

const HEADERS = [
  'id', 'title', 'content', 'dreamDate',
  'category', 'mood', 'vividness', 'tags',
  'reflection', 'createdAt', 'updatedAt',
  'syncStatus', 'deletedAt'
];

type BackupRow = (string | number)[];

async function request<T>(
  token: string,
  url: string,
  method = 'GET',
  body?: unknown
): Promise<T> {
  const response = await fetch(url, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    ...(body === undefined
      ? {}
      : { body: JSON.stringify(body) }),
  });

  if (!response.ok) {
    throw new Error(
      `Google backup request failed (${response.status}).`
    );
  }

  return response.json() as Promise<T>;
}

async function findSpreadsheet(token: string) {
  const query =
    "trashed = false and " +
    "mimeType = 'application/vnd.google-apps.spreadsheet' and " +
    "appProperties has { key='dreamscape' and value='backup-v1' }";

  const result = await request<{
    files?: { id: string; name: string }[];
    nextPageToken?: string;
  }>(
    token,
    `${DRIVE}/files?q=${encodeURIComponent(query)}` +
    '&fields=nextPageToken,files(id,name)&pageSize=100'
  );

  const files = result.files ?? [];

  if (files.length > 1 || result.nextPageToken) {
    throw new Error('Multiple backup spreadsheets found.');
  }

  return files[0]?.id ?? null;
}

async function createSpreadsheet(token: string) {
  const result = await request<{
    spreadsheetId: string;
  }>(token, SHEETS, 'POST', {
    properties: {
      title: BACKUP_NAME,
    },
    sheets: [{
      properties: {
        title: 'Dreams',
        gridProperties: {
          rowCount: 1000,
          columnCount: 13,
          frozenRowCount: 1,
        },
      },
    }],
  });

  await request(
    token,
    `${DRIVE}/files/${result.spreadsheetId}`,
    'PATCH',
    {
      appProperties: {
        dreamscape: 'backup-v1',
      },
    }
  );

  return result.spreadsheetId;
}

async function getLocalDreams() {
  const db = await getDatabase();

  return db.getAllAsync<Dream>(
    'SELECT * FROM dreams ORDER BY createdAt'
  );
}

function toRow(dream: Dream): BackupRow {
  return [
    dream.id,
    dream.title,
    dream.content,
    dream.dreamDate,
    dream.category,
    dream.mood,
    dream.vividness,
    dream.tags,
    dream.reflection,
    dream.createdAt,
    dream.updatedAt,
    'synced',
    dream.deletedAt ?? '',
  ];
}

function fromRow(row: BackupRow): Dream {
  const dream: Dream = {
    id: String(row[0] ?? ''),
    title: String(row[1] ?? ''),
    content: String(row[2] ?? ''),
    dreamDate: String(row[3] ?? ''),
    category: String(row[4] ?? 'Normal'),
    mood: String(row[5] ?? 'Neutral'),
    vividness: Number(row[6]),
    tags: String(row[7] ?? ''),
    reflection: String(row[8] ?? ''),
    createdAt: String(row[9] ?? ''),
    updatedAt: String(row[10] ?? ''),
    syncStatus: 'synced',
    deletedAt: row[12] ? String(row[12]) : null,
  };

  if (
    !dream.id ||
    !/^\d{4}-\d{2}-\d{2}$/.test(dream.dreamDate) ||
    !Number.isInteger(dream.vividness) ||
    dream.vividness < 1 ||
    dream.vividness > 10 ||
    !Number.isFinite(Date.parse(dream.createdAt)) ||
    !Number.isFinite(Date.parse(dream.updatedAt)) ||
    (dream.deletedAt !== null &&
      !Number.isFinite(Date.parse(dream.deletedAt)))
  ) {
    throw new Error('Invalid record in backup spreadsheet.');
  }

  return dream;
}

async function readCloudDreams(
  token: string,
  spreadsheetId: string
): Promise<Dream[]> {
  const result = await request<{
    values?: BackupRow[];
  }>(
    token,
    `${SHEETS}/${spreadsheetId}/values/Dreams!A:M` +
    '?valueRenderOption=UNFORMATTED_VALUE'
  );

  const rows = result.values ?? [];

  if (!rows.length) return [];

  if (JSON.stringify(rows[0]) !== JSON.stringify(HEADERS)) {
    throw new Error('Unrecognised backup spreadsheet format.');
  }

  const dreams = rows.slice(1).map(fromRow);

  if (new Set(dreams.map(d => d.id)).size !== dreams.length) {
    throw new Error('Duplicate IDs found in cloud backup.');
  }

  return dreams;
}

function mergeDreams(local: Dream[], cloud: Dream[]) {
  const merged = new Map<string, Dream>();

  for (const dream of [...local, ...cloud]) {
    const existing = merged.get(dream.id);

    if (
      !existing ||
      Date.parse(dream.updatedAt) >
        Date.parse(existing.updatedAt) ||
      (
        Date.parse(dream.updatedAt) ===
          Date.parse(existing.updatedAt) &&
        dream.deletedAt && !existing.deletedAt
      )
    ) {
      merged.set(dream.id, dream);
    }
  }

  return Array.from(merged.values());
}

async function writeCloudDreams(
  token: string,
  spreadsheetId: string,
  dreams: Dream[]
) {
  const values = [HEADERS, ...dreams.map(toRow)];

  const metadata = await request<{
    sheets: {
      properties: {
        sheetId: number;
        title: string;
        gridProperties: { rowCount: number };
      };
    }[];
  }>(
    token,
    `${SHEETS}/${spreadsheetId}?fields=sheets.properties`
  );

  const sheet = metadata.sheets.find(
    item => item.properties.title === 'Dreams'
  );

  if (!sheet) throw new Error('Backup worksheet is missing.');

  if (values.length > sheet.properties.gridProperties.rowCount) {
    await request(
      token,
      `${SHEETS}/${spreadsheetId}:batchUpdate`,
      'POST',
      {
        requests: [{
          updateSheetProperties: {
            properties: {
              sheetId: sheet.properties.sheetId,
              gridProperties: {
                rowCount: values.length + 100,
              },
            },
            fields: 'gridProperties.rowCount',
          },
        }],
      }
    );
  }

  await request(
    token,
    `${SHEETS}/${spreadsheetId}/values/Dreams!A1` +
    '?valueInputOption=RAW',
    'PUT',
    { values }
  );
}

async function mergeIntoLocal(dreams: Dream[]) {
  const db = await getDatabase();

  await db.withExclusiveTransactionAsync(async tx => {
    for (const dream of dreams) {
      await tx.runAsync(
        `INSERT INTO dreams (
          id, title, content, dreamDate, category,
          mood, vividness, tags, reflection,
          createdAt, updatedAt, syncStatus, deletedAt
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(id) DO UPDATE SET
          title = excluded.title,
          content = excluded.content,
          dreamDate = excluded.dreamDate,
          category = excluded.category,
          mood = excluded.mood,
          vividness = excluded.vividness,
          tags = excluded.tags,
          reflection = excluded.reflection,
          createdAt = excluded.createdAt,
          updatedAt = excluded.updatedAt,
          syncStatus = 'synced',
          deletedAt = excluded.deletedAt
        WHERE excluded.updatedAt > dreams.updatedAt
          OR (
            excluded.updatedAt = dreams.updatedAt
            AND (
              excluded.deletedAt IS NOT NULL
              OR dreams.deletedAt IS NULL
            )
          )`,
        [
          dream.id,
          dream.title,
          dream.content,
          dream.dreamDate,
          dream.category,
          dream.mood,
          dream.vividness,
          dream.tags,
          dream.reflection,
          dream.createdAt,
          dream.updatedAt,
          'synced',
          dream.deletedAt,
        ]
      );
    }
  });
}

let busy = false;

async function exclusive<T>(action: () => Promise<T>) {
  if (busy) {
    throw new Error('A backup operation is already running.');
  }

  busy = true;

  try {
    return await action();
  } finally {
    busy = false;
  }
}

export async function backupDreams() {
  return exclusive(async () => {
    const { token } = await getAuthorizedBackupSession();

    const spreadsheetId =
      await findSpreadsheet(token) ??
      await createSpreadsheet(token);

    const local = await getLocalDreams();
    const cloud = await readCloudDreams(token, spreadsheetId);
    const merged = mergeDreams(local, cloud);

    await writeCloudDreams(token, spreadsheetId, merged);
    await mergeIntoLocal(merged);

    return {
      spreadsheetId,
      count: merged.filter(d => !d.deletedAt).length,
      timestamp: new Date().toISOString(),
    };
  });
}

export async function restoreDreams() {
  return exclusive(async () => {
    const { token } = await getAuthorizedBackupSession();
    const spreadsheetId = await findSpreadsheet(token);

    if (!spreadsheetId) {
      throw new Error('No Dreamscape backup found.');
    }

    const cloud = await readCloudDreams(token, spreadsheetId);

    await mergeIntoLocal(cloud);

    return {
      spreadsheetId,
      count: cloud.filter(d => !d.deletedAt).length,
      timestamp: new Date().toISOString(),
    };
  });
}


