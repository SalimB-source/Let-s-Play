import React, { useContext, useEffect, useMemo, useState } from 'react';
import { AuthContext } from '../auth/AuthContext';
import { connexionSablierEnAttente } from '../games/rpgConnexionRoute';
import { useLocation, useNavigate } from 'react-router-dom';
import { useLanguage } from '../i18n/LanguageContext';
import { useFriends } from '../friends/FriendsContext';
import { describeFriendsError, fill, friendsText } from '../friends/friendsCopy';
import { AddTab, RequestsTab } from '../friends/FriendsTabs';
import { useMessages } from '../messages/MessagesContext';
import { useCalls } from '../messages/CallsContext';
import { callsText } from '../messages/callsCopy';
import { describeMessagesError, messagesText } from '../messages/messagesCopy';
import { InboxView, ThreadView } from '../messages/MessagesTabs';
import useMediaQuery from '../lib/useMediaQuery';
import { SOCIAL_MOBILE_MEDIA } from '../lib/phoneLayout';
import { socialText } from './socialCopy';
import LetsTalkLogo, { LetsTalkMark } from './LetsTalkLogo';

/**
 * Fenêtre sociale unifiée — amis + messagerie dans la même fenêtre, ancrée
 * en bas à droite.
 * ---------------------------------------------------------------------------
 * Le panneau, ouvert depuis les autres accès à la messagerie, possède trois
 * onglets et un bouton flottant permanent :
 *
 *   - **Messages** : la liste unique amis + discussions (`InboxView`) —
 *     chaque ligne est un ami, discussion ouverte au clic, présence et accès
 *     profil sur la ligne ; sur bureau, la discussion ouverte s'affiche
 *     ensuite dans le panneau (`MessagesTabs`) ; sur mobile, la **page
 *     dédiée** `/messages` (alias `/messagerie`) : l'onglet et toute
 *     ouverture de discussion y naviguent, le pop-up ne concerne plus rien ;
 *   - **Demandes** / **Ajouter** : le module ami (`FriendsTabs`, données de
 *     `FriendsContext`) — l'ancien onglet « Amis » a fusionné avec la liste
 *     des discussions, les deux listes étaient redondantes.
 *
 * La fenêtre n'est ouverte que pour un joueur connecté (compte ou persona de
 * démo). L'ouverture est pilotée par les deux contextes : les boutons « Mes
 * amis » / « Messages » du hub et les boutons « Message » des profils la
 * rouvrent sur le bon onglet (`openDock('messages')`, `openThread`).
 * Échap remonte de la discussion puis ferme la fenêtre.
 *
 * Sur la page de messagerie (`/messages`), la fenêtre s'efface entièrement :
 * c'est la page qui porte la messagerie, rien ne flotte par-dessus.
 *
 * Dans le Sablier (`/jeu/sablier-de-bab-el*`), lorsqu’elle est ouverte,
 * elle reste **visible au-dessus du jeu** sur ordinateur
 * (`social-dock--sablier`) : la messagerie est le canal des défis du duel en
 * ligne, et le jeu — une couche plein écran — la couvrait entièrement. Sur
 * téléphone, au contraire, la fenêtre du site s’efface sur ces routes : la
 * messagerie du jeu vit dans le jeu lui-même — son onglet au menu, son voile
 * au-dessus de la table et du salon (`src/games/RpgMessageriePanel.jsx`) — et
 * la fenêtre du site n’aurait fait que mener hors de la partie.
 */

/**
 * Les routes du Sablier de Bab El (hub du jeu et salon du duel en ligne).
 * Le jeu est une couche plein écran au-dessus du site (z-index 1500) : sans
 * ce repérage, la messagerie restait peinte dessous — invisible et
 * incliquable — alors que c’est elle qui lance et reçoit les défis du duel
 * en ligne (la carte « Défi du Sablier » des discussions). Sur ces routes,
 * la fenêtre sociale monte au-dessus du jeu (`social-dock--sablier`, voir
 * `social.css`), et les barres du jeu portent leur propre bouton
 * « Messagerie » (`src/games/RpgMessagerieBouton.jsx`).
 *
 * Le lanceur flottant « Let’s Talk » n’apparaît sur aucun écran dans le jeu
 * (`launcherVisible` ci-dessous) : il recouvrait la table, et la messagerie du
 * jeu a déjà son onglet et son voile. Au téléphone, la fenêtre elle-même
 * n’existe pas non plus sur ces routes (`dockVisible`).
 */
export function estRouteSablier(pathname) {
  return /^\/jeu\/sablier-de-bab-el(\/|$)/.test(pathname || '');
}

function CloseIcon({ size = 14 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  );
}
function RefreshIcon({ size = 14 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M20 12a8 8 0 1 1-2.6-5.9" />
      <path d="M20 4v5h-5" />
    </svg>
  );
}

export default function SocialDock() {
  const auth = useContext(AuthContext);
  const friends = useFriends();
  const messages = useMessages();
  const calls = useCalls();
  const { lang } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();
  const t = socialText(lang);
  const ft = friendsText(lang);
  const mt = messagesText(lang);
  const ct = callsText(lang);
  // Mobile : toute la fenêtre sociale (amis + messagerie) vit sur la page
  // /messages — pas de pop-up : l'expérience est plein écran, avec de vrais
  // onglets et un historique de navigation (le bouton retour du téléphone
  // fonctionne).
  const isMobile = useMediaQuery(SOCIAL_MOBILE_MEDIA);
  // Sur la page sociale, le lanceur flottant disparaît : la page se suffit
  // à elle-même.
  const onSocialRoute = /^\/(messages|messagerie)(\/|$)/.test(location.pathname || '');
  // Dans le Sablier, la fenêtre sociale passe au-dessus de la couche plein
  // écran du jeu : voir `estRouteSablier` ci-dessus et `social.css`.
  const onSablierRoute = estRouteSablier(location.pathname);
  const connexionEnAttente = auth && connexionSablierEnAttente(location.pathname, auth);

  const {
    enabled: friendsEnabled, status: friendsStatus, error: friendsError,
    friends: friendsList, incoming, outgoing, onlineCount, pendingCount,
    dockOpen: friendsOpen, dockTab, openDock, closeDock: closeFriendsDock,
    accept, decline, cancel, search, isOnline, relationWith,
    refresh: refreshFriends,
  } = friends;

  const {
    enabled: messagesEnabled, mode, status: messagesStatus, error: messagesError,
    conversations, blockedConversations, unreadTotal, unreadFor, threadFor,
    dockOpen: messagesOpen, activePeerId, openThread, backToInbox,
    closeDock: closeMessagesDock,
    send, deleteMessage, clearConversation, markRead, block, unblock, report,
    canMessage, isBlocked, reportedReason, refresh: refreshMessages,
  } = messages;

  const enabled = friendsEnabled || messagesEnabled;
  const open = enabled && !isMobile && (friendsOpen || messagesOpen);
  const inThread = Boolean(activePeerId);
  // Onglet actif : une discussion ouverte occupe tout le panneau ; sinon,
  // l'onglet mémorisé par le contexte amis (« messages » inclus), ou
  // « messages » si la fenêtre a été ouverte uniquement côté messagerie.
  const tab = inThread || dockTab === 'messages' || (!friendsOpen && messagesOpen)
    ? 'messages'
    : dockTab;

  const closeAll = () => {
    closeFriendsDock();
    closeMessagesDock();
  };

  // Sur mobile, tout clic sur un onglet social ouvre la
  // page dédiée (pas de pop-up) : l'historique de navigation fonctionne,
  // le bouton retour du téléphone ferme la page, et l'utilisateur n'est
  // jamais « piégé » dans un overlay sans retour visible.
  const goSocial = (tabId, peerId) => {
    const params = new URLSearchParams();
    if (tabId && tabId !== 'messages') params.set('tab', tabId);
    const search = params.toString();
    let path;
    if (peerId) {
      path = `/messages/${encodeURIComponent(peerId)}`;
    } else if (tabId && tabId !== 'messages') {
      path = '/messages';
    } else {
      path = '/messages';
    }
    navigate(`${path}${search ? `?${search}` : ''}`);
  };

  const selectTab = (tabId) => {
    if (isMobile) {
      // Mobile : tous les onglets mènent vers la page sociale (paramètre ?tab=).
      if (activePeerId) backToInbox();
      goSocial(tabId);
      return;
    }
    openDock(tabId);
  };
  // Retour à la liste des discussions : on reste sur l'onglet Messages
  // (utile quand la discussion a été rouverte depuis le stockage local).
  const backFromThread = () => {
    if (isMobile) {
      // Sur la page, le bouton retour du fil utilise la navigation du
      // routeur (comportement déjà en place pour la page dans MessagesPage).
      navigate('/messages');
      backToInbox();
      return;
    }
    backToInbox();
    openDock('messages');
  };

  // Sur mobile, si la fenêtre sociale a été laissée ouverte dans le stockage
  // local (état « bureau »), on redirige vers la page au lieu de rouvrir le
  // pop-up plein écran.
  useEffect(() => {
    if (connexionEnAttente || !isMobile || !enabled || (!friendsOpen && !messagesOpen)) return;
    if (onSocialRoute) {
      // Déjà sur la page : on ferme juste le pop-up.
      closeFriendsDock();
      closeMessagesDock();
      return;
    }
    const target = activePeerId ? `/messages/${encodeURIComponent(activePeerId)}` : '/messages';
    closeFriendsDock();
    closeMessagesDock();
    backToInbox();
    navigate(target);
  }, [connexionEnAttente, isMobile, enabled, friendsOpen, messagesOpen, onSocialRoute, activePeerId, closeFriendsDock, closeMessagesDock, backToInbox, navigate]);

  // Le lanceur reste disponible, y compris pour les visiteurs : /messages
  // leur présente l'invitation à se connecter. Le panneau reste réservé aux
  // joueurs connectés. Dans le Sablier, aucun lanceur, quel que soit l'écran :
  // le jeu a sa propre messagerie (onglet du menu, barre du duel, salon).
  // À l'inscription, le bouton flottant recouvrait « Créer un compte ».
  const onGuestAuthRoute = !enabled && /^\/(auth|register)(\/|$)/.test(location.pathname || '');
  const launcherVisible = !connexionEnAttente && !onSocialRoute && !onGuestAuthRoute && !onSablierRoute;
  const dockVisible = !connexionEnAttente && !onSocialRoute && !(onSablierRoute && isMobile) && open;
  const toggleLauncher = () => {
    if (!enabled || isMobile) { goSocial('messages'); return; }
    if (open) closeAll();
    else openDock('messages');
  };
  useEffect(() => {
    if (typeof document === 'undefined') return undefined;
    const { classList } = document.body;
    const set = (name, on) => (on ? classList.add(name) : classList.remove(name));
    set('has-friends-dock', launcherVisible || dockVisible);
    set('has-messages-dock', launcherVisible || dockVisible);
    set('friends-dock-open', dockVisible && open);
    set('messages-dock-open', dockVisible && open);
    set('social-dock-open', dockVisible && open);
    return () => {
      set('has-friends-dock', false);
      set('has-messages-dock', false);
      set('friends-dock-open', false);
      set('messages-dock-open', false);
      set('social-dock-open', false);
    };
  }, [dockVisible, launcherVisible, open]);

  // Discussion laissée ouverte (persistée) alors que la fenêtre rouvre sur un
  // onglet amis : la demande explicite gagne (raccourci « Ouvrir la liste
  // d'amis » du hub). Le rechargement d'un état où la fenêtre était ouverte
  // sur la discussion (les deux drapeaux persistés) n'est pas concerné.
  useEffect(() => {
    if (open && inThread && dockTab !== 'messages' && !messagesOpen) backToInbox();
  }, [open, inThread, dockTab, messagesOpen, backToInbox]);

  // Échap : remonte à la liste des discussions, puis ferme la fenêtre.
  useEffect(() => {
    if (!dockVisible || !open || typeof document === 'undefined') return undefined;
    const onKey = (event) => {
      if (event.key !== 'Escape') return;
      if (activePeerId) { backToInbox(); openDock('messages'); }
      else { closeFriendsDock(); closeMessagesDock(); }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [dockVisible, open, activePeerId, backToInbox, openDock, closeFriendsDock, closeMessagesDock]);

  // Discussion ouverte : les messages reçus passent en lus tout de suite.
  const activeUnread = activePeerId ? unreadFor(activePeerId) : 0;
  useEffect(() => {
    if (open && inThread && activeUnread > 0) markRead(activePeerId);
  }, [open, inThread, activeUnread, activePeerId, markRead]);

  const [refreshing, setRefreshing] = useState(false);
  const refreshAll = async () => {
    setRefreshing(true);
    try {
      await Promise.allSettled([refreshFriends(), refreshMessages()]);
    } finally {
      setTimeout(() => setRefreshing(false), 500);
    }
  };

  const subtitle = useMemo(() => (
    unreadTotal > 0
      ? fill(t.subtitle, { online: onlineCount, unread: unreadTotal })
      : fill(ft.subtitle, { online: onlineCount, total: friendsList.length })
  ), [t, ft, onlineCount, unreadTotal, friendsList.length]);

  if (!dockVisible && !launcherVisible) return null;

  const peerProfile = activePeerId ? friends.profileFor(activePeerId) : null;
  const activeEntry = activePeerId
    ? (conversations.find((entry) => entry.peerId === activePeerId)
      || blockedConversations.find((entry) => entry.peerId === activePeerId))
    : null;
  const resolvedProfile = activeEntry?.profile || peerProfile || { id: activePeerId, name: String(activePeerId || '').slice(0, 8), avatar: null };

  // Contenu de l'onglet « Messages » (liste des discussions) ; la discussion
  // ouverte est rendue directement dans le panneau, en dessous des onglets.
  let messagesBody;
  if (messagesStatus === 'unavailable') {
    messagesBody = <p className="messages-empty messages-unavailable">{mt.unavailable}</p>;
  } else if (messagesStatus === 'loading' || messagesStatus === 'idle') {
    messagesBody = <p className="messages-empty" aria-busy="true">{mt.loading}</p>;
  } else if (messagesStatus === 'error' && conversations.length === 0) {
    messagesBody = (
      <div className="messages-empty">
        <p className="messages-inline-error" role="alert">{describeMessagesError(messagesError, mt)}</p>
        <button type="button" className="messages-action messages-action-primary" onClick={() => refreshMessages()}>{mt.refresh}</button>
      </div>
    );
  } else {
    messagesBody = (
      <InboxView
        t={mt}
        ft={ft}
        friends={friendsList}
        lang={lang}
        conversations={conversations}
        blocked={blockedConversations}
        isOnline={isOnline}
        profileLabel={ft.profileShort}
        onOpen={openThread}
        onUnblock={unblock}
      />
    );
  }

  // Contenu des onglets « Demandes » / « Ajouter » : l'état du module amis
  // protège les deux. La liste des amis elle-même n'a plus d'onglet : elle
  // vit dans la boîte de réception (`InboxView`), ci-dessus.
  let friendsBody = null;
  if (tab === 'requests' || tab === 'add') {
    if (friendsStatus === 'unavailable') {
      friendsBody = <p className="friends-empty friends-unavailable">{ft.unavailable}</p>;
    } else if (friendsStatus === 'loading' || friendsStatus === 'idle') {
      friendsBody = <p className="friends-empty" aria-busy="true">{ft.loading}</p>;
    } else if (friendsStatus === 'error' && friendsList.length === 0) {
      friendsBody = (
        <div className="friends-empty">
          <p className="friends-inline-error" role="alert">{describeFriendsError(friendsError, ft)}</p>
          <button type="button" className="friends-action friends-action-primary" onClick={() => refreshFriends()}>{ft.refresh}</button>
        </div>
      );
    } else if (tab === 'requests') {
      friendsBody = <RequestsTab incoming={incoming} outgoing={outgoing} t={ft} lang={lang} accept={accept} decline={decline} cancel={cancel} />;
    } else {
      friendsBody = <AddTab t={ft} lang={lang} search={search} isOnline={isOnline} relationWith={relationWith} />;
    }
  }

  let body;
  if (inThread) {
    body = (
      <div className="messages-body is-thread">
        <ThreadView
          peerId={activePeerId}
          t={mt}
          ft={ft}
          ct={ct}
          lang={lang}
          thread={threadFor(activePeerId)}
          profile={resolvedProfile}
          online={isOnline(activePeerId)}
          blocked={isBlocked(activePeerId)}
          reported={reportedReason(activePeerId)}
          canWrite={canMessage(activePeerId)}
          onBack={backFromThread}
          onCall={calls.startCall}
          callBlocker={calls.blockerFor}
          callWarning={calls.warningFor}
          onSend={send}
          onDelete={deleteMessage}
          onClear={clearConversation}
          onBlock={block}
          onUnblock={unblock}
          onReport={(reason, note) => report(activePeerId, reason, note)}
        />
      </div>
    );
  } else if (tab === 'requests' || tab === 'add') {
    body = <div className="friends-body">{friendsBody}</div>;
  } else {
    body = <div className="messages-body">{messagesBody}</div>;
  }

  const tabs = [
    { id: 'messages', label: t.tabMessages, count: unreadTotal, alert: unreadTotal > 0 },
    { id: 'requests', label: ft.tabRequests, count: pendingCount, alert: pendingCount > 0 },
    { id: 'add', label: ft.tabAdd },
  ];

  return (
    <div className={`social-dock${open ? ' is-open' : ''}${onSablierRoute ? ' social-dock--sablier' : ''}`}>
      {open && (
        <section className="social-panel" role="dialog" aria-label={t.title} aria-modal="false">
          {!inThread && (
            <header className="social-panel-head">
              <div className="social-panel-title">
                <span className="social-panel-kicker">
                  <LetsTalkLogo className="social-panel-logo" title={t.title} />
                </span>
                <span className="social-panel-sub">{subtitle}</span>
              </div>
              <div className="social-panel-tools">
                <button
                  type="button"
                  className={`social-tool${refreshing ? ' is-spinning' : ''}`}
                  aria-label={ft.refresh}
                  title={ft.refresh}
                  disabled={refreshing}
                  onClick={refreshAll}
                >
                  <RefreshIcon />
                </button>
                <button type="button" className="social-tool" aria-label={ft.close} title={ft.close} onClick={closeAll}>
                  <CloseIcon />
                </button>
              </div>
            </header>
          )}
          {inThread && (
            <span className="social-panel-tools social-panel-tools-float">
              <button type="button" className="social-tool" aria-label={ft.close} title={ft.close} onClick={closeAll}>
                <CloseIcon />
              </button>
            </span>
          )}
          {!inThread && (
            <nav className="social-tabs" aria-label={t.title}>
              {tabs.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`social-tab${item.id === 'messages' ? ' social-tab--messages lets-talk-label' : ''}${tab === item.id ? ' is-active' : ''}${item.alert ? ' has-alert' : ''}`}
                  onClick={() => selectTab(item.id)}
                  aria-pressed={tab === item.id}
                >
                  {item.id === 'messages' && <LetsTalkMark className="social-tab-mark" />}
                  {item.label}
                  {item.count != null && item.count > 0 && <span className="social-tab-count">{item.count}</span>}
                </button>
              ))}
            </nav>
          )}
          {body}
          {mode === 'demo' && <footer className="social-panel-foot">{t.demoNote}</footer>}
        </section>
      )}
      {launcherVisible && (
        <div className="social-launcher-wrap">
          <button type="button" className={`social-launcher${unreadTotal || pendingCount ? ' has-alert' : ''}`}
            onClick={toggleLauncher} aria-label={[open ? t.launcherClose : t.launcherOpen, unreadTotal > 0 ? fill(t.subtitle, { online: onlineCount, unread: unreadTotal }) : '', pendingCount > 0 ? `${ft.tabRequests} : ${pendingCount}` : ''].filter(Boolean).join(' · ')} aria-expanded={open}>
            <LetsTalkLogo className="social-launcher-logo" typing={unreadTotal > 0} />
            <LetsTalkMark className="social-launcher-mark" />
            {unreadTotal > 0 && <span className="social-launcher-badge social-launcher-badge-unread" aria-label={fill(t.subtitle, { online: onlineCount, unread: unreadTotal })}>{unreadTotal > 99 ? '99+' : unreadTotal}</span>}
            {pendingCount > 0 && <span className="social-launcher-badge social-launcher-badge-requests" aria-label={ft.tabRequests}>{pendingCount > 99 ? '99+' : pendingCount}</span>}
          </button>
        </div>
      )}
    </div>
  );
}
