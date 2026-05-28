import { createContext, useContext, useState, ReactNode } from 'react';
import { readDB, writeDB, AppDB } from '../services/db';

interface DBContextValue {
  db: AppDB;
  updateDB: (next: AppDB) => void;
}

const DBContext = createContext<DBContextValue | null>(null);

export const DBProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [db, setDB] = useState<AppDB>(readDB);

  const updateDB = (next: AppDB) => {
    setDB(next);
    writeDB(next);
  };

  return <DBContext.Provider value={{ db, updateDB }}>{children}</DBContext.Provider>;
};

export function useDB() {
  const ctx = useContext(DBContext);
  if (!ctx) throw new Error('useDB must be used within DBProvider');
  return ctx;
}
