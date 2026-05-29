import { useState } from 'react';
import {
  IonMenu,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonList,
  IonItem,
  IonLabel,
  IonIcon,
  IonMenuToggle,
  IonButtons,
  IonButton,
  IonAccordion,
  IonAccordionGroup,
  IonRange,
  IonAlert,
} from '@ionic/react';
import { closeOutline, addCircleOutline, peopleOutline, logoReddit, trashOutline } from 'ionicons/icons';
import { useUsers, User } from '../hooks/useUsers';
import { useDifficulty } from '../hooks/useDifficulty';
import '../styles/SideMenu.css';

interface Props {
  activeUser: User | null;
  onAddUser: () => void;
}

const SideMenu: React.FC<Props> = ({ activeUser, onAddUser }) => {
  const { users, setActiveUser, removeUser } = useUsers();
  const { sliderValue, setSliderValue } = useDifficulty();
  const [pendingDelete, setPendingDelete] = useState<User | null>(null);

  return (
    <IonMenu contentId="home-main" side="start">
      <IonHeader>
        <IonToolbar>
          {activeUser && (
            <IonTitle className="menu-header-title">Hi, {activeUser.name}!</IonTitle>
          )}
          <IonButtons slot="end">
            <IonMenuToggle>
              <IonButton fill="clear">
                <IonIcon slot="icon-only" icon={closeOutline} />
              </IonButton>
            </IonMenuToggle>
          </IonButtons>
        </IonToolbar>
      </IonHeader>
      <IonContent>
        <IonList lines="full">
          {users.length <= 1 ? (
            users.length < 5 && (
              <IonMenuToggle autoHide={false}>
                <IonItem button className="menu-item" onClick={onAddUser}>
                  <IonIcon slot="start" icon={addCircleOutline} />
                  <IonLabel>Add User</IonLabel>
                </IonItem>
              </IonMenuToggle>
            )
          ) : (
            <IonAccordionGroup>
              <IonAccordion value="select-user">
                <IonItem slot="header" className="menu-item">
                  <IonIcon slot="start" icon={peopleOutline} />
                  <IonLabel>Select User</IonLabel>
                </IonItem>
                <IonList slot="content" lines="none" className="accordion-user-list">
                  {users.map(user => (
                    <IonItem key={user.id} className="menu-item menu-item--sub">
                      <IonIcon slot="start" icon={logoReddit} />
                      <IonLabel onClick={() => setActiveUser(user)} style={{ cursor: 'pointer' }}>{user.name}</IonLabel>
                      <IonButton
                        slot="end"
                        fill="clear"
                        color="danger"
                        onClick={e => { e.stopPropagation(); setPendingDelete(user); }}
                      >
                        <IonIcon slot="icon-only" icon={trashOutline} />
                      </IonButton>
                    </IonItem>
                  ))}
                  {users.length < 5 && (
                    <IonItem button className="menu-item menu-item--sub" onClick={onAddUser}>
                      <IonIcon slot="start" icon={addCircleOutline} />
                      <IonLabel>Add User</IonLabel>
                    </IonItem>
                  )}
                </IonList>
              </IonAccordion>
            </IonAccordionGroup>
          )}

        </IonList>

        <div className="difficulty-slider">
          <p className="difficulty-label">Difficulty</p>
          <IonRange
            min={0}
            max={2}
            step={1}
            snaps
            ticks
            value={sliderValue}
            onIonChange={e => setSliderValue(e.detail.value as number)}
          />
          <div className="difficulty-stops">
            <span>Easy</span>
            <span>Medium</span>
            <span>Hard</span>
          </div>
        </div>
      </IonContent>
      <IonAlert
        isOpen={pendingDelete !== null}
        header="Are you sure?"
        message="All user progress will be deleted."
        buttons={[
          { text: 'Cancel', role: 'cancel', handler: () => setPendingDelete(null) },
          { text: 'Delete', role: 'destructive', handler: () => { removeUser(pendingDelete!.id); setPendingDelete(null); } },
        ]}
        onDidDismiss={() => setPendingDelete(null)}
      />
    </IonMenu>
  );
};

export default SideMenu;
