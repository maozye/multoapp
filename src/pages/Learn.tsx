import {
  IonContent,
  IonPage,
  IonButton,
  IonGrid,
  IonRow,
  IonCol,
  IonText,
  useIonRouter,
} from '@ionic/react';
import { useProgress } from '../hooks/useProgress';
import { useUsers } from '../hooks/useUsers';
import HomeHeader from '../components/HomeHeader';
import '../styles/Learn.css';

const TABLES = [2, 3, 4, 5, 6, 7, 8, 9, 10];

const Learn: React.FC = () => {
  const router = useIonRouter();
  const { isUnlocked, resetProgress } = useProgress();
  const { activeUser } = useUsers();

  return (
    <IonPage>
      <HomeHeader showBack backHref="/" />
      <IonContent className="learn-content">
        <IonGrid className="learn-grid">
          {activeUser && (
            <IonRow className="ion-justify-content-center">
              <IonCol size="auto">
                <IonText>
                  <p className="learn-welcome">Welcome, {activeUser.name}!</p>
                </IonText>
              </IonCol>
            </IonRow>
          )}

          <IonRow className="ion-justify-content-center">
            <IonCol size="auto">
              <IonText>
                <h1 className="learn-title">Let's learn 🙂</h1>
              </IonText>
            </IonCol>
          </IonRow>

          {import.meta.env.DEV && (
            <IonRow className="ion-justify-content-center">
              <IonCol size="auto">
                <IonButton color="danger" fill="clear" onClick={resetProgress}>
                  [DEV] Reset Progress
                </IonButton>
              </IonCol>
            </IonRow>
          )}

          <IonRow className="ion-justify-content-center">
            <IonCol sizeSm="6" sizeMd="4">
              <IonGrid className="table-grid">
                <IonRow>
                  {TABLES.map((n) => {
                    const unlocked = isUnlocked(n);
                    return (
                      <IonCol key={n} size="4">
                        <IonButton
                          expand="block"
                          className="table-btn"
                          fill="outline"
                          disabled={!unlocked}
                          onClick={() => router.push(`/X${n}`)}
                        >
                          X{n}
                        </IonButton>
                      </IonCol>
                    );
                  })}
                </IonRow>
              </IonGrid>
            </IonCol>
          </IonRow>
        </IonGrid>
      </IonContent>
    </IonPage>
  );
};

export default Learn;
