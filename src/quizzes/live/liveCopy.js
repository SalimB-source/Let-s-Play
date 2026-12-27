/**
 * Textes du quizz en direct. Gardés avec la page plutôt que dans le
 * dictionnaire du site : le français y est embarqué dans le paquet de départ,
 * et seuls les visiteurs de cette page ont besoin de ces phrases.
 */
const fr = {
  eyebrow: 'QUIZZ EN DIRECT', titleA: 'TOUS DANS', titleB: 'LA MÊME ROOM.',
  intro: 'Réunis jusqu’à 20 joueurs, votez pour le thème, et répondez tous en même temps. Le plus rapide et le plus malin monte sur le podium.',
  back: 'Tous les quizz',
  bannerTitle: 'Quizz Party', bannerText: 'Crée ta room, votez pour un thème, affrontez-vous en direct. De 1 à 20 joueurs.', bannerCta: 'Jouer en direct',
  createTitle: 'Créer une room', nameLabel: 'Nom de la room', namePlaceholder: 'Soirée Let’s Play',
  seatsLabel: 'Nombre de places', seatsValue: '{n} joueurs', seatsOne: '1 joueur (solo)',
  countLabel: 'Questions', publicLabel: 'Visible dans la liste', publicHint: 'Décoche pour une room accessible par code uniquement.',
  create: 'Créer la room', joinTitle: 'Rejoindre avec un code', codeLabel: 'Code de la room', join: 'Rejoindre',
  openTitle: 'Rooms ouvertes', openEmpty: 'Aucune room ouverte pour l’instant. Lance la première !',
  hostedBy: 'par {name}', playing: 'En cours', enter: 'Entrer',
  signIn: 'Se connecter', signUp: 'Créer un compte', signInTitle: 'Un compte pour jouer', signInText: 'Connecte-toi pour créer une room ou en rejoindre une. Tes amis verront ton pseudo et ton avatar.',
  signInRoom: 'On t’attend dans la room {code}', offline: 'Le quizz en direct est indisponible pour le moment.',
  loading: 'Entrée dans la room…', reconnecting: 'Connexion perdue, on te reconnecte…',
  roomCode: 'Code de la room', copyLink: 'Copier le lien', copied: 'Lien copié',
  host: 'Admin', you: 'Toi', kick: 'Exclure {name}', leave: 'Quitter',
  start: 'Lancer le quizz', startSolo: 'Jouer seul', players: 'Joueurs', winner: 'Vainqueur', statCorrect: 'Bonnes réponses', statBest: 'Meilleure série', statRank: 'Place', waitHost: '{name} va lancer la partie…', rulesTitle: 'Les règles',
  rules: ['Votez pour 1 thème parmi 5.', '{n} questions, 15 secondes chacune.', 'Une bonne réponse vaut 500 points, plus jusqu’à 500 si tu es rapide.', 'Enchaîne les bonnes réponses : jusqu’à +300.', 'La dernière question compte double.'],
  react: 'Réagir avec {emoji}',
  voteTitle: 'On joue sur quoi ?', voteHint: 'Tu peux changer d’avis jusqu’à la fin du chrono.', votes: '{n} voix',
  tieTitle: 'Égalité ! La roulette décide.', noVoteTitle: 'Aucun vote ! La roulette décide.', winTitle: 'Le thème est…', getReady: 'Prépare-toi',
  question: 'Question {n} sur {total}', final: 'Finale : points doublés', difficulty: { 1: 'Facile', 2: 'Moyen', 3: 'Difficile' },
  locked: 'Réponse verrouillée !', answeredCount: '{n} sur {total} ont répondu', keys: 'Astuce : touches 1–4',
  right: ['Bien joué !', 'Trop facile ?', 'En plein dans le mille !', 'Quel réflexe !'], wrong: ['Raté !', 'Pas cette fois…', 'Aïe !', 'C’était un piège !'], timeout: 'Trop tard !',
  ranking: 'Classement', points: 'PTS', place: '{n}e', first: '1er',
  soloTitle: 'Partie terminée !',
  rematch: 'Revanche', rematchHint: '5 nouveaux thèmes vous attendent.', waitRematch: '{name} peut lancer la revanche.', xp: '+{n} XP pour ta meilleure partie du jour',
  soundOn: 'Activer le son', soundOff: 'Couper le son', newRoom: 'Retour aux rooms',
  errors: {
    not_found: 'Cette room n’existe pas ou a été fermée. Vérifie le code.', full: 'Cette room est complète.', kicked: 'L’admin t’a retiré de cette room.',
    host_only: 'Seul l’admin peut faire ça.', no_themes: 'Pas assez de thèmes disponibles pour ce nombre de questions.', invalid: 'Ces réglages ne sont pas valides.',
    auth: 'Connecte-toi pour jouer.', offline: 'Le quizz en direct est indisponible pour le moment.', network: 'Connexion impossible. Vérifie ton réseau et réessaie.', not_member: 'Tu n’es plus dans cette room.',
  },
};

const en = {
  eyebrow: 'LIVE QUIZ', titleA: 'EVERYONE IN', titleB: 'THE SAME ROOM.',
  intro: 'Gather up to 20 players, vote for the theme, and answer at the same time. The fastest and sharpest makes the podium.',
  back: 'All quizzes',
  bannerTitle: 'Quiz Party', bannerText: 'Open a room, vote for a theme, play each other live. 1 to 20 players.', bannerCta: 'Play live',
  createTitle: 'Create a room', nameLabel: 'Room name', namePlaceholder: 'Let’s Play night',
  seatsLabel: 'Seats', seatsValue: '{n} players', seatsOne: '1 player (solo)',
  countLabel: 'Questions', publicLabel: 'Show in the list', publicHint: 'Untick for a room reachable by code only.',
  create: 'Create the room', joinTitle: 'Join with a code', codeLabel: 'Room code', join: 'Join',
  openTitle: 'Open rooms', openEmpty: 'No open room right now. Start the first one!',
  hostedBy: 'by {name}', playing: 'In progress', enter: 'Enter',
  signIn: 'Sign in', signUp: 'Create an account', signInTitle: 'You need an account to play', signInText: 'Sign in to create or join a room. Your friends will see your name and avatar.',
  signInRoom: 'Room {code} is waiting for you', offline: 'Live quiz is unavailable right now.',
  loading: 'Entering the room…', reconnecting: 'Connection lost, reconnecting…',
  roomCode: 'Room code', copyLink: 'Copy link', copied: 'Link copied',
  host: 'Host', you: 'You', kick: 'Remove {name}', leave: 'Leave',
  start: 'Start the quiz', startSolo: 'Play solo', players: 'Players', winner: 'Winner', statCorrect: 'Right answers', statBest: 'Best streak', statRank: 'Rank', waitHost: '{name} is about to start…', rulesTitle: 'The rules',
  rules: ['Vote for 1 theme out of 5.', '{n} questions, 15 seconds each.', 'A right answer is worth 500 points, plus up to 500 for speed.', 'Chain right answers for up to +300.', 'The last question counts double.'],
  react: 'React with {emoji}',
  voteTitle: 'What are we playing?', voteHint: 'You can change your mind until time runs out.', votes: '{n} votes',
  tieTitle: 'It’s a tie! The wheel decides.', noVoteTitle: 'No votes! The wheel decides.', winTitle: 'The theme is…', getReady: 'Get ready',
  question: 'Question {n} of {total}', final: 'Final: double points', difficulty: { 1: 'Easy', 2: 'Medium', 3: 'Hard' },
  locked: 'Answer locked in!', answeredCount: '{n} of {total} have answered', keys: 'Tip: keys 1–4',
  right: ['Well played!', 'Too easy?', 'Bullseye!', 'What a reflex!'], wrong: ['Missed!', 'Not this time…', 'Ouch!', 'That was a trap!'], timeout: 'Too late!',
  ranking: 'Ranking', points: 'PTS', place: '#{n}', first: '#1',
  soloTitle: 'Game over!',
  rematch: 'Rematch', rematchHint: '5 new themes are waiting.', waitRematch: '{name} can start the rematch.', xp: '+{n} XP for your best game today',
  soundOn: 'Turn sound on', soundOff: 'Turn sound off', newRoom: 'Back to rooms',
  errors: {
    not_found: 'This room does not exist or was closed. Check the code.', full: 'This room is full.', kicked: 'The host removed you from this room.',
    host_only: 'Only the host can do that.', no_themes: 'Not enough themes for this number of questions.', invalid: 'These settings are not valid.',
    auth: 'Sign in to play.', offline: 'Live quiz is unavailable right now.', network: 'Could not connect. Check your network and try again.', not_member: 'You are no longer in this room.',
  },
};

const ar = {
  eyebrow: 'مسابقة مباشرة', titleA: 'الجميع في', titleB: 'غرفة واحدة.',
  intro: 'اجمع حتى 20 لاعبًا، صوّتوا على الموضوع، وأجيبوا في الوقت نفسه. الأسرع والأذكى يصعد إلى منصة التتويج.',
  back: 'كل المسابقات',
  bannerTitle: 'حفلة الأسئلة', bannerText: 'أنشئ غرفتك، صوّتوا على موضوع، وتنافسوا مباشرة. من 1 إلى 20 لاعبًا.', bannerCta: 'العب مباشرة',
  createTitle: 'إنشاء غرفة', nameLabel: 'اسم الغرفة', namePlaceholder: 'سهرة Let’s Play',
  seatsLabel: 'عدد الأماكن', seatsValue: '{n} لاعبين', seatsOne: 'لاعب واحد (فردي)',
  countLabel: 'الأسئلة', publicLabel: 'ظاهرة في القائمة', publicHint: 'ألغِ التحديد لغرفة لا تُدخل إلا بالرمز.',
  create: 'أنشئ الغرفة', joinTitle: 'الانضمام برمز', codeLabel: 'رمز الغرفة', join: 'انضم',
  openTitle: 'الغرف المفتوحة', openEmpty: 'لا توجد غرفة مفتوحة الآن. كن أول من يبدأ!',
  hostedBy: 'من {name}', playing: 'جارية', enter: 'ادخل',
  signIn: 'تسجيل الدخول', signUp: 'إنشاء حساب', signInTitle: 'تحتاج إلى حساب للعب', signInText: 'سجّل الدخول لإنشاء غرفة أو الانضمام إليها. سيرى أصدقاؤك اسمك وصورتك.',
  signInRoom: 'الغرفة {code} في انتظارك', offline: 'المسابقة المباشرة غير متاحة حاليًا.',
  loading: 'جارٍ دخول الغرفة…', reconnecting: 'انقطع الاتصال، نعيد وصلك…',
  roomCode: 'رمز الغرفة', copyLink: 'نسخ الرابط', copied: 'تم نسخ الرابط',
  host: 'المشرف', you: 'أنت', kick: 'إخراج {name}', leave: 'مغادرة',
  start: 'ابدأ المسابقة', startSolo: 'العب وحدك', players: 'اللاعبون', winner: 'الفائز', statCorrect: 'إجابات صحيحة', statBest: 'أفضل سلسلة', statRank: 'المركز', waitHost: '{name} سيبدأ اللعبة…', rulesTitle: 'القواعد',
  rules: ['صوّتوا على موضوع واحد من 5.', '{n} أسئلة، 15 ثانية لكل سؤال.', 'الإجابة الصحيحة بـ 500 نقطة، وحتى 500 إضافية للسرعة.', 'واصل الإجابات الصحيحة: حتى +300.', 'السؤال الأخير نقاطه مضاعفة.'],
  react: 'تفاعل بـ {emoji}',
  voteTitle: 'بماذا نلعب؟', voteHint: 'يمكنك تغيير رأيك حتى نهاية الوقت.', votes: '{n} أصوات',
  tieTitle: 'تعادل! العجلة تقرر.', noVoteTitle: 'لا أصوات! العجلة تقرر.', winTitle: 'الموضوع هو…', getReady: 'استعد',
  question: 'السؤال {n} من {total}', final: 'النهائي: نقاط مضاعفة', difficulty: { 1: 'سهل', 2: 'متوسط', 3: 'صعب' },
  locked: 'تم تثبيت الإجابة!', answeredCount: 'أجاب {n} من {total}', keys: 'نصيحة: المفاتيح 1–4',
  right: ['أحسنت!', 'سهل جدًا؟', 'في الصميم!', 'يا لها من سرعة!'], wrong: ['خطأ!', 'ليس هذه المرة…', 'أوه!', 'كان فخًا!'], timeout: 'فات الأوان!',
  ranking: 'الترتيب', points: 'نقطة', place: 'المركز {n}', first: 'المركز 1',
  soloTitle: 'انتهت اللعبة!',
  rematch: 'إعادة', rematchHint: '5 مواضيع جديدة في انتظاركم.', waitRematch: 'يمكن لـ {name} بدء جولة جديدة.', xp: '+{n} XP لأفضل لعبة لك اليوم',
  soundOn: 'تشغيل الصوت', soundOff: 'كتم الصوت', newRoom: 'العودة إلى الغرف',
  errors: {
    not_found: 'هذه الغرفة غير موجودة أو أُغلقت. تحقق من الرمز.', full: 'هذه الغرفة ممتلئة.', kicked: 'أخرجك المشرف من هذه الغرفة.',
    host_only: 'المشرف وحده يستطيع ذلك.', no_themes: 'لا توجد مواضيع كافية لهذا العدد من الأسئلة.', invalid: 'هذه الإعدادات غير صالحة.',
    auth: 'سجّل الدخول للعب.', offline: 'المسابقة المباشرة غير متاحة حاليًا.', network: 'تعذر الاتصال. تحقق من الشبكة وحاول مجددًا.', not_member: 'لم تعد في هذه الغرفة.',
  },
};

export const LIVE_COPY = { fr, en, ar };
export const liveCopy = (lang) => LIVE_COPY[lang] || fr;

/** Remplace les `{clés}` d'un texte. */
export function fill(text, values = {}) {
  return String(text).replace(/\{(\w+)\}/g, (match, key) => (key in values ? String(values[key]) : match));
}
