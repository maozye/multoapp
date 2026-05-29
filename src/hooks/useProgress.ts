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

  const savePerfectQuiz = (tableN: number, timeMs: number) => {
    if (!activeUser) return;
    const updatedCompleted = activeUser.completedTables.includes(tableN)
      ? activeUser.completedTables
      : [...activeUser.completedTables, tableN];
    const existingTimes: number[] = activeUser.quizBestTimes?.[tableN] ?? [];
    const top3 = [...existingTimes, timeMs].sort((a, b) => a - b).slice(0, 3);
    updateDB({
      ...db,
      users: db.users.map(u =>
        u.id === activeUser.id
          ? { ...u, completedTables: updatedCompleted, quizBestTimes: { ...u.quizBestTimes, [tableN]: top3 } }
          : u
      ),
    });
  };

  const getQuizBestTimes = (tableN: number): number[] =>
    activeUser?.quizBestTimes?.[tableN] ?? [];

  return { completed, isUnlocked, completeTable, resetProgress, savePerfectQuiz, getQuizBestTimes };
}
