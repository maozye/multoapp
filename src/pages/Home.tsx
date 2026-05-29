import {
  IonPage,
  IonContent,
  IonFooter,
  IonToolbar,
  IonTitle,
  IonButton,
  IonText,
  IonRefresher,
  IonRefresherContent,
} from '@ionic/react';
import { useState } from 'react';
import { useIonRouter } from '@ionic/react';
import SideMenu from '../components/SideMenu';
import HomeHeader from '../components/HomeHeader';
import AddUserModal from '../components/AddUserModal';
import { useUsers } from '../hooks/useUsers';
import appIllustration from '../assets/Multo_Logo.webp';
import '../styles/Home.css';

const Home: React.FC = () => {
  const router = useIonRouter();
  const { activeUser, addAndActivateUser } = useUsers();
  const [modalOpen, setModalOpen] = useState(false);

  const handleStartLearning = () => {
    if (activeUser) {
      router.push('/learn');
    } else {
      setModalOpen(true);
    }
  };

  const handleUserAdded = (name: string) => {
    addAndActivateUser(name);
    setModalOpen(false);
    router.push('/learn');
  };

  return (
    <>
      <SideMenu activeUser={activeUser} onAddUser={() => setModalOpen(true)} />

      <IonPage id="home-main">
        <HomeHeader />

        <IonContent className="home-content" scrollY={true}>
          <IonRefresher slot="fixed" onIonRefresh={e => e.detail.complete()}>
            <IonRefresherContent />
          </IonRefresher>
          <div className="home-hero">
            <img src={appIllustration} alt="" className="hero-illustration" />

            <div className="hero-math-badges">
              <div className="math-badge blue">×</div>
              <div className="math-badge purple">÷</div>
              <div className="math-badge pink">+</div>
              <div className="math-badge yellow">−</div>
            </div>

            <IonText>
              <h1 className="hero-title">
                Level up your<br /><span>times tables</span>
              </h1>
              <p className="hero-subtitle">
                Practice every day and become a maths superstar 🌟
              </p>
            </IonText>

            <IonButton
              className="cta-btn"
              expand="block"
              size="large"
              onClick={handleStartLearning}
            >
              Start Learning 🚀
            </IonButton>
          </div>
        </IonContent>

        <IonFooter className="home-footer ion-no-border">
          <IonToolbar>
            <IonTitle size="small" className="footer-text">
              Multo — level up your times tables ✨
            </IonTitle>
          </IonToolbar>
        </IonFooter>
      </IonPage>

      <AddUserModal
        isOpen={modalOpen}
        onDismiss={() => setModalOpen(false)}
        onAdd={handleUserAdded}
      />
    </>
  );
};

export default Home;
