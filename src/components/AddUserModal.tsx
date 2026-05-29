import { useState, useRef, useEffect } from 'react';
import {
  IonModal,
  IonContent,
  IonInput,
  IonButton,
  IonText,
} from '@ionic/react';
import '../styles/AddUserModal.css';

interface Props {
  isOpen: boolean;
  onDismiss: () => void;
  onAdd: (name: string) => void;
}

const AddUserModal: React.FC<Props> = ({ isOpen, onDismiss, onAdd }) => {
  const [name, setName] = useState('');
  const modalRef = useRef<HTMLIonModalElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const vv = window.visualViewport;
    if (!vv) return;

    const handleResize = () => {
      if (!modalRef.current) return;
      const keyboardOpen = window.innerHeight - vv.height > 150;
      modalRef.current.setCurrentBreakpoint(keyboardOpen ? 1 : 0.4);
    };

    vv.addEventListener('resize', handleResize);
    return () => vv.removeEventListener('resize', handleResize);
  }, [isOpen]);

  const handleAdd = () => {
    if (!name.trim()) return;
    onAdd(name.trim());
    setName('');
  };

  return (
    <IonModal
      ref={modalRef}
      isOpen={isOpen}
      onDidDismiss={onDismiss}
      breakpoints={[0, 0.4, 1]}
      initialBreakpoint={0.4}
      keyboardClose={false}
      handleBehavior="cycle"
    >
      <IonContent className="add-user-content">
        <div className="add-user-modal">
          <IonText>
            <p className="add-user-prompt">What's your name, champion? 🏆</p>
          </IonText>
          <IonInput
            className="add-user-input"
            value={name}
            placeholder="Your name"
            onIonInput={e => setName(e.detail.value ?? '')}
            onKeyDown={e => e.key === 'Enter' && handleAdd()}
          />
          <IonButton
            className="add-user-btn"
            expand="block"
            color="success"
            onClick={handleAdd}
          >
            Add User
          </IonButton>
        </div>
      </IonContent>
    </IonModal>
  );
};

export default AddUserModal;
