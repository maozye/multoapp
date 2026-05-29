import { useDB } from '../context/DBContext';
import { UserRecord } from '../services/db';

export type User = Pick<UserRecord, 'id' | 'name'>;

export function useUsers() {
  const { db, updateDB } = useDB();

  const users: User[] = db.users;
  const activeUser: User | null = db.users.find(u => u.id === db.activeUserId) ?? null;

  const addUser = (name: string): User => {
    const newUser: UserRecord = { id: Date.now().toString(), name, completedTables: [], difficulty: 'easy' };
    updateDB({ ...db, users: [...db.users, newUser] });
    return newUser;
  };

  const addAndActivateUser = (name: string): User => {
    const newUser: UserRecord = { id: Date.now().toString(), name, completedTables: [], difficulty: 'easy' };
    updateDB({ ...db, users: [...db.users, newUser], activeUserId: newUser.id });
    return newUser;
  };

  const removeUser = (id: string) => {
    const remaining = db.users.filter(u => u.id !== id);
    const activeUserId = db.activeUserId === id
      ? (remaining[0]?.id ?? null)
      : db.activeUserId;
    updateDB({ ...db, users: remaining, activeUserId });
  };

  const setActiveUser = (user: User) => {
    updateDB({ ...db, activeUserId: user.id });
  };

  return { users, activeUser, addUser, addAndActivateUser, removeUser, setActiveUser };
}
