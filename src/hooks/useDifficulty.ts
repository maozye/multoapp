import { useDB } from '../context/DBContext';
import { Difficulty } from '../services/db';

const TIMER_MS: Record<Difficulty, number> = {
  easy:   10000,
  medium:  7000,
  hard:    5000,
};

const SLIDER_TO_DIFFICULTY: Difficulty[] = ['easy', 'medium', 'hard'];

export function useDifficulty() {
  const { db, updateDB } = useDB();

  const activeUser = db.users.find(u => u.id === db.activeUserId);
  const difficulty: Difficulty = activeUser?.difficulty ?? 'easy';
  const timerMs = TIMER_MS[difficulty];
  const sliderValue = SLIDER_TO_DIFFICULTY.indexOf(difficulty);

  const setSliderValue = (index: number) => {
    if (!activeUser) return;
    updateDB({
      ...db,
      users: db.users.map(u =>
        u.id === activeUser.id
          ? { ...u, difficulty: SLIDER_TO_DIFFICULTY[index] }
          : u
      ),
    });
  };

  return { difficulty, timerMs, sliderValue, setSliderValue };
}
