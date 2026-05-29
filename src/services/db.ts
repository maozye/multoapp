import { Filesystem, Directory, Encoding } from '@capacitor/filesystem';
import { Capacitor } from '@capacitor/core';
import initialData from '../data/db.json';

export type Difficulty = 'easy' | 'medium' | 'hard';

export interface UserRecord {
  id: string;
  name: string;
  completedTables: number[];
  difficulty: Difficulty;
  quizBestTimes?: Record<number, number[]>;
}

export interface AppDB {
  users: UserRecord[];
  activeUserId: string | null;
}

const FILE_NAME = 'db.json';
const STORAGE_KEY = 'multiapp_db';

// Web: reads from localStorage
// Native: initDB() syncs db.json → localStorage on startup, then readDB() reads from there
export function readDB(): AppDB {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : (structuredClone(initialData) as AppDB);
  } catch {
    return structuredClone(initialData) as AppDB;
  }
}

// Web: writes to localStorage only
// Native: writes to localStorage + db.json in Documents directory
export function writeDB(db: AppDB): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(db));

  if (Capacitor.isNativePlatform()) {
    Filesystem.writeFile({
      path: FILE_NAME,
      data: JSON.stringify(db, null, 2),
      directory: Directory.Documents,
      encoding: Encoding.UTF8,
      recursive: true,
    }).catch(console.error);
  }
}

// Native only: syncs db.json → localStorage on app startup
export async function initDB(): Promise<void> {
  if (!Capacitor.isNativePlatform()) return;

  try {
    const result = await Filesystem.readFile({
      path: FILE_NAME,
      directory: Directory.Documents,
      encoding: Encoding.UTF8,
    });
    localStorage.setItem(STORAGE_KEY, result.data as string);
  } catch {
    // File doesn't exist yet — localStorage is the source of truth
  }
}
