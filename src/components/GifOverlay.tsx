import { useEffect } from 'react';
import { IonModal, IonContent, IonText, IonImg } from '@ionic/react';
import '../styles/GifOverlay.css';

interface Props {
  type: 'success' | 'fail' | null;
  url: string | null;
  onDismiss: () => void;
}

const CONFIG = {
  success: { emoji: '⭐', label: 'Correct!', className: 'gif-success' },
  fail:    { emoji: '😅', label: 'Try again!', className: 'gif-fail' },
};

const GifOverlay: React.FC<Props> = ({ type, url, onDismiss }) => {
  const isOpen = !!type && !!url;

  useEffect(() => {
    if (!isOpen) return;
    const timer = setTimeout(onDismiss, 5000);
    return () => clearTimeout(timer);
  }, [isOpen, onDismiss]);

  const cfg = type ? CONFIG[type] : null;

  return (
    <IonModal
      isOpen={isOpen}
      className="gif-modal"
      backdropDismiss={false}
    >
      <IonContent className={`gif-content ${cfg?.className ?? ''}`}>
        <div className="gif-inner">
          <IonText>
            <p className="gif-label">{cfg?.emoji} {cfg?.label}</p>
          </IonText>
          {url && <IonImg src={url} className="gif-image" alt={type ?? ''} />}
        </div>
      </IonContent>
    </IonModal>
  );
};

export default GifOverlay;
