import { useDB } from '../context/DBContext';

const ALL_TABLES = [2, 3, 4, 5, 6, 7, 8, 9, 10];

export function useProgress() {
  const { db, updateDB } = useDB();

  const activeUser = db.users.find(u => u.id === db.activeUserId);
  const completed: number[] = activeUser?.completedTables ?? [];

  const isUnlocked = (table: number) => {
    if (table === 2) return true;
    const prev = ALL_TABLES[ALL_TABLES.indexOf(table) - 1];
    return completed.includes(prev);
  };

  const completeTable = (table: number) => {
    if (!activeUser || completed.includes(table)) return;
    updateDB({
      ...db,
      users: db.users.map(u =>
        u.id === activeUser.id
          ? { ...u, completedTables: [...u.completedTables, table] }
          : u
      ),
    });
  };

  const resetProgress = () => {
    if (!activeUser) return;
    updateDB({
      ...db,
      users: db.users.map(u =>
        u.id === activeUser.id ? { ...u, completedTables: [] } : u
      ),
    });
  };

  return { completed, isUnlocked, completeTable, resetProgress };
}
