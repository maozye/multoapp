import { useState, useEffect, useCallback, useRef } from 'react';
import {
  IonModal,
  IonContent,
  IonText,
  IonGrid,
  IonRow,
  IonCol,
  IonButton,
  IonCard,
  IonCardContent,
  IonProgressBar,
  IonIcon,
} from '@ionic/react';
import { closeOutline } from 'ionicons/icons';
import Confetti from 'react-confetti';
import { useDifficulty } from '../hooks/useDifficulty';
import { useProgress } from '../hooks/useProgress';
import '../styles/QuizModal.css';
const RING_SIZE = 320;
const RING_STROKE = 7;
const RING_RADIUS = (RING_SIZE - RING_STROKE) / 2;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;
const TABLES = [2, 3, 4, 5, 6, 7, 8, 9, 10];
const QUIZ_LENGTH = 20;

interface QuizQuestion {
  tableN: number;
  factor: number;
  correct: number;
  options: number[];
}

function getMirror(num: number): number | null {
  const str = String(num);
  if (str.length < 2) return null;
  const mirrored = parseInt(str.split('').reverse().join(''), 10);
  return mirrored === num ? null : mirrored;
}

function buildQuizQuestion(tableN: number, fixedFactor?: number): QuizQuestion {
  const factor = fixedFactor ?? Math.ceil(Math.random() * 10);
  const correct = tableN * factor;
  const maxAnswer = tableN * 10;
  const used = new Set<number>([correct]);

  const closeDeltas = Math.random() < 0.5 ? [1, -1, 2, -2] : [-1, 1, -2, 2];
  for (const d of closeDeltas) {
    const f = factor + d;
    const candidate = tableN * f;
    if (f >= 1 && f <= 10 && !used.has(candidate)) {
      used.add(candidate);
      break;
    }
  }

  const mirror = getMirror(correct);
  if (mirror !== null && mirror >= 1 && mirror <= maxAnswer && !used.has(mirror)) {
    used.add(mirror);
  }

  const distantPool: number[] = [];
  for (let a = 1; a <= 10; a++) {
    for (let b = 1; b <= 10; b++) {
      const candidate = a * b;
      if (
        candidate <= maxAnswer &&
        !used.has(candidate) &&
        Math.abs(candidate - correct) >= tableN
      ) {
        distantPool.push(candidate);
      }
    }
  }
  distantPool.sort(() => Math.random() - 0.5);
  if (distantPool.length > 0) used.add(distantPool[0]);

  let attempts = 0;
  while (used.size < 4 && attempts < 50) {
    attempts++;
    used.add(tableN * Math.ceil(Math.random() * 10));
  }

  return {
    tableN,
    factor,
    correct,
    options: Array.from(used).sort(() => Math.random() - 0.5),
  };
}

function buildQuizQuestions(n: number): QuizQuestion[] {
  const factors = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].sort(() => Math.random() - 0.5);
  const currentQs = factors.map(f => buildQuizQuestion(n, f));

  const prevTables = TABLES.filter(t => t < n);
  const prevQs: QuizQuestion[] = Array.from({ length: 10 }, () => {
    const t =
      prevTables.length > 0
        ? prevTables[Math.floor(Math.random() * prevTables.length)]
        : n;
    return buildQuizQuestion(t);
  });

  return [...currentQs, ...prevQs].sort(() => Math.random() - 0.5);
}

interface Props {
  isOpen: boolean;
  n: number;
  onDismiss: () => void;
  onComplete: () => void;
}

function formatTime(ms: number): string {
  const s = ms / 1000;
  const m = Math.floor(s / 60);
  const rem = s % 60;
  if (m === 0) return `${rem.toFixed(1)}s`;
  return `${m}:${rem < 10 ? '0' : ''}${rem.toFixed(0)}`;
}

const QuizModal: React.FC<Props> = ({ isOpen, n, onDismiss, onComplete }) => {
  const { timerMs } = useDifficulty();
  const { savePerfectQuiz, getQuizBestTimes } = useProgress();
  const startTimeRef = useRef<number>(0);
  const bestTimes = getQuizBestTimes(n);
  const [phase, setPhase] = useState<'playing' | 'results'>('playing');
  const [questions, setQuestions] = useState<QuizQuestion[]>(() => buildQuizQuestions(n));
  const [currentIndex, setCurrentIndex] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [questionKey, setQuestionKey] = useState(0);
  const [timerKey, setTimerKey] = useState(0);
  const [timedOut, setTimedOut] = useState(false);
  const [blinkOn, setBlinkOn] = useState(false);

  const initQuiz = useCallback(() => {
    setQuestions(buildQuizQuestions(n));
    setPhase('playing');
    setCurrentIndex(0);
    setCorrectCount(0);
    setPicked(null);
    setTimedOut(false);
    setBlinkOn(false);
    setQuestionKey(k => k + 1);
    setTimerKey(k => k + 1);
    startTimeRef.current = Date.now();
  }, [n]);

  useEffect(() => {
    if (isOpen) initQuiz();
  }, [isOpen]);

  const question = questions[currentIndex] as QuizQuestion | undefined;

  const advanceQuestion = useCallback(() => {
    const nextIndex = currentIndex + 1;
    if (nextIndex >= QUIZ_LENGTH) {
      setPhase('results');
    } else {
      setCurrentIndex(nextIndex);
      setPicked(null);
      setTimedOut(false);
      setBlinkOn(false);
      setQuestionKey(k => k + 1);
      setTimerKey(k => k + 1);
    }
  }, [currentIndex]);

  const handleAnswer = useCallback(
    (option: number) => {
      if (!question) return;
      if (timedOut) {
        if (option === question.correct) advanceQuestion();
        return;
      }
      if (picked !== null) return;
      setPicked(option);
      if (option === question.correct) {
        const newCount = correctCount + 1;
        setCorrectCount(newCount);
        if (currentIndex + 1 >= QUIZ_LENGTH && newCount === QUIZ_LENGTH) {
          savePerfectQuiz(n, Date.now() - startTimeRef.current);
        }
        setTimeout(advanceQuestion, 800);
      }
    },
    [timedOut, picked, question, advanceQuestion, correctCount, currentIndex, n, savePerfectQuiz]
  );

  useEffect(() => {
    if (!isOpen || phase !== 'playing') return;
    const timer = setTimeout(() => setTimedOut(true), timerMs);
    return () => clearTimeout(timer);
  }, [timerKey, isOpen, phase, timerMs]);

  useEffect(() => {
    if (!timedOut) return;
    const interval = setInterval(() => setBlinkOn(v => !v), 400);
    return () => clearInterval(interval);
  }, [timedOut]);

  const perfect = correctCount === QUIZ_LENGTH;

  const fillForOption = (option: number): 'outline' | 'solid' | 'clear' => {
    if (!question) return 'outline';
    if (timedOut && option === question.correct) return blinkOn ? 'outline' : 'clear';
    if (timedOut) return 'outline';
    if (picked === null) return 'outline';
    if (option === question.correct) return 'solid';
    if (option === picked) return 'solid';
    return 'outline';
  };

  const colorForOption = (option: number) => {
    if (!question) return 'primary';
    if (timedOut && option === question.correct) return blinkOn ? 'success' : 'primary';
    if (timedOut) return 'primary';
    if (picked === null) return 'primary';
    if (option === question.correct) return 'success';
    if (option === picked) return 'danger';
    return 'medium';
  };

  return (
    <IonModal isOpen={isOpen} className="quiz-modal" backdropDismiss={false}>
      <IonContent className="quiz-content" scrollY={true}>

        {phase === 'playing' && question && (
          <IonGrid className="quiz-grid">

            <IonRow className="ion-align-items-center quiz-header-row">
              <IonCol size="auto">
                <IonButton fill="clear" size="small" onClick={onDismiss}>
                  <IonIcon icon={closeOutline} />
                </IonButton>
              </IonCol>
              <IonCol>
                <IonProgressBar value={currentIndex / QUIZ_LENGTH} color="primary" />
              </IonCol>
              <IonCol size="auto">
                <IonText>
                  <span className="quiz-progress-label">{currentIndex + 1} / 20</span>
                </IonText>
              </IonCol>
            </IonRow>

            <IonRow className="ion-justify-content-center">
              <IonCol sizeXs="10" sizeSm="6" sizeMd="4">
                <IonCard className="quiz-question-card">
                  <IonCardContent>
                    <IonText>
                      <p className="quiz-question-text">
                        {question.tableN} × {question.factor} = ?
                      </p>
                    </IonText>
                  </IonCardContent>
                </IonCard>
              </IonCol>
            </IonRow>

            <IonRow className="ion-justify-content-center">
              <IonCol size="auto">
                <div className="quiz-ring-container">
                  <svg
                    key={questionKey}
                    className="quiz-timer-svg"
                    viewBox={`0 0 ${RING_SIZE} ${RING_SIZE}`}
                  >
                    <circle
                      cx={RING_SIZE / 2}
                      cy={RING_SIZE / 2}
                      r={RING_RADIUS}
                      className="quiz-ring-bg"
                    />
                    <circle
                      cx={RING_SIZE / 2}
                      cy={RING_SIZE / 2}
                      r={RING_RADIUS}
                      className="quiz-ring-progress"
                      style={{
                        strokeDasharray: RING_CIRCUMFERENCE,
                        animationPlayState: picked !== null ? 'paused' : 'running',
                        animationDuration: `${timerMs / 1000}s`,
                      }}
                    />
                  </svg>
                  <IonGrid className="quiz-ring-buttons">
                    <IonRow>
                      {question.options.map(option => (
                        <IonCol key={option} size="6">
                          <IonButton
                            expand="block"
                            fill={fillForOption(option)}
                            color={colorForOption(option)}
                            className="quiz-answer-btn"
                            onClick={() => handleAnswer(option)}
                          >
                            {option}
                          </IonButton>
                        </IonCol>
                      ))}
                    </IonRow>
                  </IonGrid>
                </div>
              </IonCol>
            </IonRow>

          </IonGrid>
        )}

        {phase === 'results' && (
          <div className="quiz-results">
            <IonButton
              fill="clear"
              className="quiz-results-close"
              onClick={onDismiss}
            >
              <IonIcon icon={closeOutline} />
            </IonButton>
            {perfect && (
              <Confetti
                width={window.innerWidth}
                height={window.innerHeight}
                recycle={false}
                numberOfPieces={300}
              />
            )}
            <div className="quiz-results-inner">
              <IonText>
                <p className="quiz-score-emoji">
                  {perfect ? '🎉' : correctCount >= 15 ? '😊' : '😅'}
                </p>
                <h1 className="quiz-score">{correctCount} / 20</h1>
                <p className="quiz-score-label">
                  {perfect
                    ? 'Perfect score! You nailed it!'
                    : 'Correct answers. Keep practicing!'}
                </p>
              </IonText>

              {bestTimes.length > 0 && (
                <div className="quiz-podium">
                  <p className="quiz-podium-title">🏆 Best Times</p>
                  <div className="quiz-podium-bars">
                    <div className="podium-place">
                      <span className="podium-medal">🥈</span>
                      <span className="podium-time">{bestTimes[1] ? formatTime(bestTimes[1]) : '—'}</span>
                      <div className="podium-bar podium-bar--second" />
                    </div>
                    <div className="podium-place">
                      <span className="podium-medal">🥇</span>
                      <span className="podium-time">{bestTimes[0] ? formatTime(bestTimes[0]) : '—'}</span>
                      <div className="podium-bar podium-bar--first" />
                    </div>
                    <div className="podium-place">
                      <span className="podium-medal">🥉</span>
                      <span className="podium-time">{bestTimes[2] ? formatTime(bestTimes[2]) : '—'}</span>
                      <div className="podium-bar podium-bar--third" />
                    </div>
                  </div>
                </div>
              )}

              {!perfect && (
                <IonButton
                  expand="block"
                  color="primary"
                  className="quiz-action-btn"
                  onClick={initQuiz}
                >
                  Try Again
                </IonButton>
              )}

              {perfect && n < 10 && (
                <IonButton
                  expand="block"
                  color="success"
                  className="quiz-action-btn"
                  onClick={onComplete}
                >
                  Let's go to the next level X{n + 1}! 🚀
                </IonButton>
              )}

              {perfect && n >= 10 && (
                <IonButton
                  expand="block"
                  color="success"
                  className="quiz-action-btn"
                  onClick={onDismiss}
                >
                  You've mastered all tables! 🏆
                </IonButton>
              )}
            </div>
          </div>
        )}

      </IonContent>
    </IonModal>
  );
};

export default QuizModal;
