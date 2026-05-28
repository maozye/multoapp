import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonButtons,
  IonMenuButton,
  IonButton,
  IonIcon,
} from '@ionic/react';
import { useIonRouter } from '@ionic/react';
import { arrowBack } from 'ionicons/icons';
import multoLogo from '../assets/Multo_Logo.webp';
import '../styles/HomeHeader.css';

interface Props {
  showBack?: boolean;
  backHref?: string;
}

const HomeHeader: React.FC<Props> = ({ showBack = false, backHref }) => {
  const router = useIonRouter();

  const handleBack = () => {
    if (backHref) {
      router.push(backHref, 'back');
    } else {
      router.goBack();
    }
  };

  return (
    <IonHeader className="ion-no-border">
      <IonToolbar className="home-toolbar">
        <IonButtons slot="start">
          {showBack ? (
            <IonButton fill="clear" onClick={handleBack}>
              <IonIcon slot="icon-only" icon={arrowBack} />
            </IonButton>
          ) : (
            <IonMenuButton />
          )}
        </IonButtons>
        <IonTitle>
          <div className="header-brand">
            <img src={multoLogo} alt="Multo" className="header-logo" />
          </div>
        </IonTitle>
      </IonToolbar>
    </IonHeader>
  );
};

export default HomeHeader;
