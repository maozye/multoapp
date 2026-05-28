import { useState, useCallback, useEffect, useRef } from 'react';
import { useParams, Redirect } from 'react-router-dom';
import {
  IonContent,
  IonPage,
  IonText,
  IonGrid,
  IonRow,
  IonCol,
  IonButton,
  IonCard,
  IonCardContent,
} from '@ionic/react';
import { IonIcon, useIonRouter } from '@ionic/react';
import { playCircleOutline, stopCircleOutline } from 'ionicons/icons';
import GifOverlay from '../components/GifOverlay';
import HomeHeader from '../components/HomeHeader';
import QuizModal from '../components/QuizModal';
import { useGifs } from '../hooks/useGifs';
import { useProgress } from '../hooks/useProgress';
import { useDifficulty } from '../hooks/useDifficulty';
import '../styles/Table.css';

interface Params {
  table: string;
}

const RING_SIZE = 320;
const RING_STROKE = 7;
const RING_RADIUS = (RING_SIZE - RING_STROKE) / 2;
export const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

function getMirror(num: number): number | null {
  const str = String(num);
  if (str.length < 2) return null;
  const mirrored = parseInt(str.split('').reverse().join(''), 10);
  return mirrored === num ? null : mirrored;
}

function buildQuestion(n: number) {
  const factor = Math.ceil(Math.random() * 10);
  const correct = n * factor;
  const maxAnswer = n * 10;
  const used = new Set<number>([correct]);

  // Close: adjacent multiple (factor ±1 or ±2)
  const closeDeltas = Math.random() < 0.5 ? [1, -1, 2, -2] : [-1, 1, -2, 2];
  for (const d of closeDeltas) {
    const f = factor + d;
    const candidate = n * f;
    if (f >= 1 && f <= 10 && !used.has(candidate)) {
      used.add(candidate);
      break;
    }
  }

  // Mirror: reversed digits, within maxAnswer
  const mirror = getMirror(correct);
  if (mirror !== null && mirror >= 1 && mirror <= maxAnswer && !used.has(mirror)) {
    used.add(mirror);
  }

  // Distant: any product from X1–X10 tables, within maxAnswer, far from correct
  const distantPool: number[] = [];
  for (let a = 1; a <= 10; a++) {
    for (let b = 1; b <= 10; b++) {
      const candidate = a * b;
      if (candidate <= maxAnswer && !used.has(candidate) && Math.abs(candidate - correct) >= n) {
        distantPool.push(candidate);
      }
    }
  }
  distantPool.sort(() => Math.random() - 0.5);
  if (distantPool.length > 0) used.add(distantPool[0]);

  // Fallback: fill remaining slots with unused multiples of n
  let attempts = 0;
  while (used.size < 4 && attempts < 50) {
    attempts++;
    used.add(n * Math.ceil(Math.random() * 10));
  }

  return {
    factor,
    correct,
    options: Array.from(used).sort(() => Math.random() - 0.5),
  };
}

const Table: React.FC = () => {
  const { table } = useParams<Params>();
  const router = useIonRouter();
  const n = parseInt(table.replace('X', ''), 10);
  const valid = [2, 3, 4, 5, 6, 7, 8, 9, 10].includes(n);

  const { isUnlocked, completeTable } = useProgress();
  const { timerMs } = useDifficulty();
  const { successGif, failGif } = useGifs();
  const [active, setActive] = useState(false);
  const [quizOpen, setQuizOpen] = useState(false);
  const [question, setQuestion] = useState(() => buildQuestion(valid ? n : 2));
  const [picked, setPicked] = useState<number | null>(null);
  const [questionKey, setQuestionKey] = useState(0);
  const [timerKey, setTimerKey] = useState(0);
  const [timedOut, setTimedOut] = useState(false);
  const [blinkOn, setBlinkOn] = useState(false);
  const [gifState, setGifState] = useState<{ type: 'success' | 'fail'; url: string } | null>(null);
  const [streak, setStreak] = useState(0);
  const gifActiveRef = useRef(false);

  const advanceQuestion = useCallback(() => {
    setQuestion(buildQuestion(n));
    setPicked(null);
    setTimedOut(false);
    setBlinkOn(false);
    setGifState(null);
    gifActiveRef.current = false;
    setQuestionKey(k => k + 1);
    setTimerKey(k => k + 1);
  }, [n]);

  const handleToggle = useCallback(() => {
    if (!active) {
      setActive(true);
      setQuestion(buildQuestion(n));
      setPicked(null);
      setTimedOut(false);
      setBlinkOn(false);
      setGifState(null);
      gifActiveRef.current = false;
      setQuestionKey(k => k + 1);
      setTimerKey(k => k + 1);
    } else {
      setActive(false);
      setPicked(null);
      setTimedOut(false);
      setBlinkOn(false);
      setGifState(null);
      setStreak(0);
      gifActiveRef.current = false;
    }
  }, [active, n]);

  useEffect(() => {
    if (!valid || !active) return;
    const timer = setTimeout(() => setTimedOut(true), timerMs);
    return () => clearTimeout(timer);
  }, [timerKey, valid, active]);

  useEffect(() => {
    if (!timedOut) return;
    if (!gifActiveRef.current) setStreak(0);
    const interval = setInterval(() => setBlinkOn(v => !v), 400);
    return () => clearInterval(interval);
  }, [timedOut]);

  useEffect(() => {
    setActive(false);
    setPicked(null);
    setTimedOut(false);
    setBlinkOn(false);
    setGifState(null);
    setStreak(0);
    gifActiveRef.current = false;
  }, [n]);

  const handleGifDismiss = useCallback(() => {
    if (!gifState) return;
    if (gifState.type === 'success') {
      advanceQuestion();
    } else {
      setGifState(null);
      gifActiveRef.current = false;
      setTimedOut(true);
    }
  }, [gifState, advanceQuestion]);

  const handleAnswer = useCallback((option: number) => {
    if (gifActiveRef.current) return;
    if (timedOut) {
      if (option === question.correct) advanceQuestion();
      return;
    }
    if (picked !== null) return;
    setPicked(option);

    if (option === question.correct) {
      setStreak(s => s + 1);
      const url = successGif();
      if (url) {
        gifActiveRef.current = true;
        setGifState({ type: 'success', url });
      } else {
        setTimeout(advanceQuestion, 800);
      }
    } else {
      setStreak(0);
      const url = failGif();
      if (url) {
        gifActiveRef.current = true;
        setGifState({ type: 'fail', url });
      }
    }
  }, [timedOut, picked, question.correct, advanceQuestion, successGif, failGif]);

  if (!valid || !isUnlocked(n)) return <Redirect to="/learn" />;

  const fillForOption = (option: number): 'outline' | 'solid' | 'clear' => {
    if (timedOut && option === question.correct) return blinkOn ? 'outline' : 'clear';
    if (timedOut) return 'outline';
    if (picked === null) return 'outline';
    if (option === question.correct) return 'solid';
    if (option === picked) return 'solid';
    return 'outline';
  };

  const colorForOption = (option: number) => {
    if (timedOut && option === question.correct) return blinkOn ? 'success' : 'primary';
    if (timedOut) return 'primary';
    if (picked === null) return 'primary';
    if (option === question.correct) return 'success';
    if (option === picked) return 'danger';
    return 'medium';
  };

  return (
    <IonPage>
      <HomeHeader showBack backHref="/learn" />

      <IonContent className="table-content" scrollY={true}>
        <IonGrid className="table-page-grid">

          <IonRow className="ion-justify-content-center">
            <IonCol size="auto">
              <IonText>
                <h1 className="table-title">
                  The {table} table — let's go!
                </h1>
              </IonText>
            </IonCol>
          </IonRow>

          <IonRow className="ion-justify-content-center">
            <IonCol size="auto">
              <IonText color="medium">
                <p className="table-subtitle">
                  Tap the right answer before time runs out!
                </p>
              </IonText>
            </IonCol>
          </IonRow>

          <IonRow className="ion-justify-content-center">
            <IonCol sizeXs="8" sizeSm="5" sizeMd="3">
              <IonButton
                expand="block"
                color={active ? 'danger' : 'success'}
                className="toggle-btn"
                onClick={handleToggle}
              >
                <IonIcon slot="start" icon={active ? stopCircleOutline : playCircleOutline} />
                {active ? 'STOP' : 'START'}
              </IonButton>
            </IonCol>
          </IonRow>

          {active && (
            <>
              <IonRow className="ion-justify-content-center">
                <IonCol sizeXs="10" sizeSm="6" sizeMd="4">
                  <IonCard className="question-card">
                    <IonCardContent>
                      <IonText>
                        <p className="question-text">
                          {n} × {question.factor} = ?
                        </p>
                      </IonText>
                    </IonCardContent>
                  </IonCard>
                </IonCol>
              </IonRow>

              {/* Timer ring + answer buttons */}
              <IonRow className="ion-justify-content-center">
                <IonCol size="auto">
                  <div className="ring-container">
                    <svg
                      key={questionKey}
                      className="timer-svg"
                      width={RING_SIZE}
                      height={RING_SIZE}
                    >
                      <circle
                        cx={RING_SIZE / 2}
                        cy={RING_SIZE / 2}
                        r={RING_RADIUS}
                        className="ring-bg"
                      />
                      <circle
                        cx={RING_SIZE / 2}
                        cy={RING_SIZE / 2}
                        r={RING_RADIUS}
                        className="ring-progress"
                        style={{
                          strokeDasharray: RING_CIRCUMFERENCE,
                          animationPlayState: picked !== null ? 'paused' : 'running',
                          animationDuration: `${timerMs / 1000}s`,
                        }}
                      />
                    </svg>

                    <IonGrid className="ring-buttons">
                      <IonRow>
                        {question.options.map((option) => (
                          <IonCol key={option} size="6">
                            <IonButton
                              expand="block"
                              fill={fillForOption(option)}
                              color={colorForOption(option)}
                              className="answer-btn"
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

              {streak > 0 && (
                <IonRow className="ion-justify-content-center">
                  <IonCol size="auto">
                    <IonText color="warning">
                      <p className="streak-counter">🔥 {streak} in a row!</p>
                    </IonText>
                  </IonCol>
                </IonRow>
              )}

              <IonRow className="ion-justify-content-center">
                <IonCol sizeXs="10" sizeSm="6" sizeMd="4">
                  <IonButton
                    expand="block"
                    color="success"
                    className="test-btn"
                    onClick={() => setQuizOpen(true)}
                  >
                    Feeling ready? Test yourself! 🚀
                  </IonButton>
                </IonCol>
              </IonRow>
            </>
          )}

        </IonGrid>
      </IonContent>
      <GifOverlay
        type={gifState?.type ?? null}
        url={gifState?.url ?? null}
        onDismiss={handleGifDismiss}
      />
      <QuizModal
        isOpen={quizOpen}
        n={n}
        onDismiss={() => {
          setQuizOpen(false);
          setActive(false);
          setPicked(null);
          setTimedOut(false);
          setBlinkOn(false);
          setGifState(null);
          setStreak(0);
          gifActiveRef.current = false;
        }}
        onComplete={() => {
          setQuizOpen(false);
          router.push(n < 10 ? `/X${n + 1}` : '/learn');
        }}
        completeTable={completeTable}
      />
    </IonPage>
  );
};

export default Table;
