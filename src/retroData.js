/*
 * Rubrique « Rétro » — articles sur les jeux, les consoles et l’émulation.
 *
 * Chaque article existe en français, en anglais et en arabe (même lot).
 * Les faits proviennent des dépôts et sites officiels des projets cités dans
 * `sources` ; les projets communautaires sont présentés comme tels, sans
 * affirmer d’approbation de Nintendo ni d’aucun constructeur.
 *
 * `media` : vidéos et images publiées par les développeurs eux-mêmes (chaîne
 * officielle ou dépôt du projet), avec leur crédit. Aucun média tiers.
 */

export const RETRO_ORDER = ['zelda-64-recompiled', 'emulateurs-2026'];

export const RETRO_ARTICLES = {
  'zelda-64-recompiled': {
    num: '01',
    date: '2026-12-20',
    readTime: { fr: '6 min', en: '6 min', ar: '6 دقائق' },
    thumb: {
      src: 'images/retro/zelda64recomp-deck-gyro.jpg',
      alt: {
        fr: 'Réglages de manette de Majora’s Mask dans le projet Zelda 64: Recompiled, sur Steam Deck.',
        en: 'Majora’s Mask controller settings in the Zelda 64: Recompiled project, on Steam Deck.',
        ar: 'إعدادات وحدة التحكم لـ Majora’s Mask في مشروع Zelda 64: Recompiled على Steam Deck.',
      },
      credit: { fr: 'Dépôt officiel Zelda64Recomp (GPL-3.0)', en: 'Official Zelda64Recomp repository (GPL-3.0)', ar: 'المستودع الرسمي لـ Zelda64Recomp (GPL-3.0)' },
    },
    media: [
      {
        type: 'video',
        id: 'yUmdQ5qA5b0',
        caption: {
          fr: 'Bande-annonce de la version 1.2 de Zelda 64: Recompiled, consacrée au support des mods.',
          en: 'Trailer for Zelda 64: Recompiled version 1.2, focused on mod support.',
          ar: 'الإعلان التشويقي للنسخة 1.2 من Zelda 64: Recompiled، المخصص لدعم التعديلات.',
        },
        credit: { fr: 'Chaîne YouTube de Wiseguy, développeur du projet', en: 'YouTube channel of Wiseguy, project developer', ar: 'قناة Wiseguy على YouTube، مطوّر المشروع' },
      },
      {
        type: 'image',
        src: 'images/retro/zelda64recomp-deck-gyro.jpg',
        alt: {
          fr: 'Capture des réglages de manette du Steam Deck pour Majora’s Mask, avec le réglage du gyroscope.',
          en: 'Steam Deck controller settings captured for Majora’s Mask, showing the gyro options.',
          ar: 'لقطة لإعدادات وحدة التحكم في Steam Deck لـ Majora’s Mask، تُظهر خيارات الجيروسكوب.',
        },
        caption: {
          fr: 'Réglages de la manette du Steam Deck dans le projet : le gyroscope sert à viser.',
          en: 'Steam Deck controller settings in the project: the gyroscope is used for aiming.',
          ar: 'إعدادات وحدة التحكم في Steam Deck داخل المشروع: يُستخدم الجيروسكوب في التصويب.',
        },
        credit: { fr: 'Dépôt officiel Zelda64Recomp (licence GPL-3.0)', en: 'Official Zelda64Recomp repository (GPL-3.0)', ar: 'المستودع الرسمي لـ Zelda64Recomp (رخصة GPL-3.0)' },
      },
    ],
    sources: [
      { label: 'Zelda64Recomp — dépôt officiel du projet', href: 'https://github.com/Zelda64Recomp/Zelda64Recomp' },
      { label: 'N64: Recompiled — la méthode expliquée par le projet', href: 'https://github.com/Zelda64Recomp/Zelda64Recomp' },
    ],
    fr: {
      category: 'RECOMPILATION · NINTENDO 64',
      title: 'ZELDA 64 : RECOMPILED',
      dek: 'Une recompilation statique fait tourner Majora’s Mask nativement sur PC, sans émulateur, avec des images par seconde et une largeur d’écran que la N64 ne permettait pas.',
      sections: [
        {
          h: ['QU’EST-CE QU’UNE', 'RECOMPILATION ?'],
          p: [
            'Un émulateur imite la console en temps réel, instruction après instruction. Une recompilation statique fait autre chose : elle traduit une fois pour toutes le code machine du jeu en code natif pour le processeur du PC. Le résultat est un programme Windows, Linux ou macOS ordinaire, qui ne ressemble pas à une console qui tourne dans une console.',
            'Le projet Zelda 64: Recompiled applique cette méthode à The Legend of Zelda: Majora’s Mask sur Nintendo 64. Il est développé par Wiseguy sur la base de N64: Recompiled, et utilise RT64 pour le rendu graphique. Le dépôt officiel indique qu’Ocarina of Time est prévu, sans date annoncée dans ce dépôt.',
          ],
        },
        {
          h: ['UNE MÉTHODE', 'QUI CHANGE TOUT.'],
          p: [
            'Parce que le programme comprend la logique du jeu, il peut en changer le cadre sans en changer le fond. La fréquence d’images n’est plus liée au rythme de la console : le dépôt cite les hautes fréquences, la sauvegarde automatique et les chargements instantanés parmi les apports du projet.',
            'Le format large et ultra-large est pris en charge, avec une visée au gyroscope et une double commande analogique à la manière des épisodes récents. Des options de contrôle supplémentaires permettent de reconfigurer les boutons. Les réglages restent ceux du jeu : seul le cadre technique change.',
          ],
        },
        {
          h: ['MODS, PAR', 'SIMPLE GLISSEMENT.'],
          p: [
            'La version 1.2 a fait du projet une plateforme de modification. Les mods s’installent en faisant glisser les fichiers sur la fenêtre du jeu avant le lancement, ou depuis le menu Install Mods. Ils s’activent et se désactivent dans le menu, et certains se règlent directement depuis lui. Un dépôt de mods est proposé sur Thunderstore, à télécharger manuellement.',
            'La bande-annonce officielle de cette version, publiée sur la chaîne de Wiseguy, présente cet axe. Le projet a aussi une version Linux et un Flatpak, utilisables sur le Steam Deck : il suffit de l’ajouter à Steam depuis le mode bureau.',
          ],
        },
        {
          h: ['LA RÈGLE DU JEU :', 'VOS PROPRES FICHIERS.'],
          p: [
            'Le projet ne contient aucun jeu. Il faut fournir sa propre copie de la version nord-américaine de Majora’s Mask, que le programme charge lui-même au premier lancement, sans étape d’extraction à faire à la main. Le dépôt précise qu’il n’accepte que cette version et qu’il n’est pas un émulateur capable de lancer n’importe quelle ROM.',
            'C’est aussi ce qui distingue ces projets d’une simple copie de fichier : le code est traduit une fois, et les données viennent de la cartouche que vous possédez. Les binaires publiés ne contiennent aucun élément protégé par le droit d’auteur.',
          ],
        },
        {
          h: ['POURQUOI ÇA COMPTE', 'POUR LA RÉTRO.'],
          p: [
            'La recompilation donne aux jeux anciens une seconde vie sans en changer l’âme : la logique, la physique et le rythme d’origine restent intacts, tandis que la fréquence d’images devient libre. Pour les jeux qui n’ont jamais été réédités, ou dont la version officielle ne tourne plus sur les machines actuelles, c’est souvent la façon la plus propre de les rejouer.',
            'Reste une évidence : le projet ne vaut que parce que les joueurs possèdent le jeu. Il ne remplace pas l’achat ; il permet de le jouer autrement.',
          ],
        },
      ],
    },
    en: {
      category: 'RECOMPILATION · NINTENDO 64',
      title: 'ZELDA 64: RECOMPILED',
      dek: 'A static recompilation runs Majora’s Mask natively on PC, with no emulator, at higher frame rates and wider screens than the N64 ever offered.',
      sections: [
        {
          h: ['WHAT IS A', 'RECOMPILATION?'],
          p: [
            'An emulator imitates the console in real time, instruction after instruction. A static recompilation does something else: it translates the game’s machine code once and for all into native code for the PC’s processor. The result is an ordinary Windows, Linux or macOS program, not a console running inside another machine.',
            'The Zelda 64: Recompiled project applies this method to The Legend of Zelda: Majora’s Mask on the Nintendo 64. It is developed by Wiseguy on top of N64: Recompiled and uses RT64 for rendering. The official repository says Ocarina of Time is planned, with no date given in that repository.',
          ],
        },
        {
          h: ['A METHOD THAT', 'CHANGES EVERYTHING.'],
          p: [
            'Because the program understands the game’s logic, it can change the frame around it without changing its core. The frame rate is no longer tied to the console’s pace: the repository lists high frame-rate support, autosaving and instant loading among the project’s features.',
            'Ultrawide and widescreen modes are supported, along with gyro aiming and a dual analog camera, as in the later series entries. Additional control options let you remap the buttons. The game’s rules stay the same; only the technical frame changes.',
          ],
        },
        {
          h: ['MODS, BY', 'SIMPLE DRAG AND DROP.'],
          p: [
            'Version 1.2 turned the project into a modding platform. Mods are installed by dragging files onto the game window before launch, or from the Install Mods button in the mod menu. They can be toggled on and off in that menu, and some can be configured there. A Thunderstore page hosts many of them and must be downloaded by hand.',
            'The official trailer for this release, published on Wiseguy’s channel, shows this direction. The project also ships a Linux build and a Flatpak, usable on the Steam Deck: add it to Steam from desktop mode.',
          ],
        },
        {
          h: ['THE RULE OF THE GAME:', 'YOUR OWN FILES.'],
          p: [
            'The project contains no game. You must supply your own copy of the North American version of Majora’s Mask, which the program loads itself on first launch, with no manual extraction step. The repository states that it accepts only that version and that it is not an emulator able to run any ROM.',
            'That is also what separates it from simply copying a file: the code is translated once, and the data comes from the cartridge you own. The published binaries contain no copyrighted material.',
          ],
        },
        {
          h: ['WHY IT MATTERS', 'FOR RETRO.'],
          p: [
            'Recompilation gives old games a second life without changing their soul: the logic, the physics and the original pacing stay intact while the frame rate becomes free. For games that were never re-released, or whose official version no longer runs well on current machines, it is often the cleanest way to play them.',
            'One thing stays obvious: the project only makes sense because players own the game. It does not replace the purchase; it changes how you play what you already bought.',
          ],
        },
      ],
    },
    ar: {
      category: 'إعادة التجميع · نينتندو 64',
      title: 'ZELDA 64: RECOMPILED',
      dek: 'إعادة التجميع الثابتة تشغّل Majora’s Mask مباشرةً على الحاسوب دون محاكٍ، بعدد إطارات أعلى وشاشة أعرض مما قدّمته N64 يوماً.',
      sections: [
        {
          h: ['ما هي', 'إعادة التجميع؟'],
          p: [
            'المحاكي يقلّد الجهاز في الزمن الحقيقي، تعليمة بعد تعليمة. أما إعادة التجميع الثابتة فتعمل بطريقة مختلفة: تترجم شيفرة الآلة الخاصة باللعبة مرة واحدة وإلى الأبد إلى شيفرة أصلية لمعالج الحاسوب. والنتيجة برنامج عادي على Windows أو Linux أو macOS، وليس جهازاً يعمل داخل جهاز آخر.',
            'يطبّق مشروع Zelda 64: Recompiled هذه الطريقة على لعبة The Legend of Zelda: Majora’s Mask لجهاز Nintendo 64. يطوّره Wiseguy على أساس N64: Recompiled، ويستخدم RT64 للعرض. ويذكر المستودع الرسمي أن Ocarina of Time مخطط لها، دون تاريخ محدد في هذا المستودع.',
          ],
        },
        {
          h: ['طريقة تغيّر', 'كل شيء.'],
          p: [
            'لأن البرنامج يفهم منطق اللعبة، يستطيع تغيير الإطار المحيط بها دون المساس بجوهرها. لم يعد عدد الإطارات مرتبطاً بإيقاع الجهاز: يذكر المستودع دعم الإطارات المرتفعة والحفظ التلقائي والتحميل الفوري من ميزات المشروع.',
            'يدعم المشروع الشاشات العريضة وفائقة العرض، مع التصويب بالجيروسكوب وكاميرا بعصا تناظرية مزدوجة، كما في الإصدارات الأحدث من السلسلة. وتتيح خيارات تحكم إضافية إعادة تعيين الأزرار. تبقى قواعد اللعبة كما هي؛ الذي يتغير هو الإطار التقني فقط.',
          ],
        },
        {
          h: ['التعديلات بالسحب', 'والإفلات.'],
          p: [
            'حوّلت النسخة 1.2 المشروع إلى منصة للتعديل. تُثبَّت التعديلات بسحب الملفات إلى نافذة اللعبة قبل التشغيل، أو من زر Install Mods في قائمة التعديلات. ويمكن تفعيلها وإيقافها من القائمة نفسها، وضبط بعضها منها. وتستضيف صفحة على Thunderstore عدداً كبيراً منها، ويجب تنزيلها يدوياً.',
            'يعرض الإعلان التشويقي الرسمي لهذه النسخة، المنشور على قناة Wiseguy، هذا التوجه. كما يوفّر المشروع نسخة Linux وحزمة Flatpak تعملان على Steam Deck: أضفها إلى Steam من وضع سطح المكتب.',
          ],
        },
        {
          h: ['قاعدة اللعبة:', 'ملفاتك أنت.'],
          p: [
            'لا يحتوي المشروع على أي لعبة. يجب أن تُوفّر نسختك الخاصة من النسخة الأمريكية الشمالية من Majora’s Mask، ويحمّلها البرنامج بنفسه عند أول تشغيل دون خطوة استخراج يدوية. ويوضح المستودع أنه لا يقبل إلا هذه النسخة، وأنه ليس محاكياً يشغّل أي ملف ROM.',
            'وهذا ما يميّزه عن مجرد نسخ ملف: الشيفرة تُترجم مرة واحدة، والبيانات تأتي من الخرطوشة التي تملكها. والملفات الثنائية المنشورة لا تحتوي على أي مادة محمية بحقوق النشر.',
          ],
        },
        {
          h: ['لماذا يهم', 'عشاق الريترو؟'],
          p: [
            'تمنح إعادة التجميع الألعاب القديمة حياة ثانية دون أن تغيّر جوهرها: المنطق والفيزياء والإيقاع الأصلي تبقى كما هي، بينما يصبح عدد الإطارات حراً. وللألعاب التي لم تُعَد طباعتها أبداً، أو التي لم تعد نسختها الرسمية تعمل جيداً على الأجهزة الحالية، غالباً ما تكون هذه أنظف طريقة للعبها.',
            'ويبقى أمر واضح: المشروع لا يكتسب معناه إلا لأن اللاعبين يملكون اللعبة. إنه لا يُغني عن الشراء؛ بل يغيّر طريقة لعب ما اشتريته.',
          ],
        },
      ],
    },
  },

  'emulateurs-2026': {
    num: '02',
    date: '2026-12-20',
    readTime: { fr: '7 min', en: '7 min', ar: '7 دقائق' },
    thumb: {
      src: 'images/retro/retroarch-store-banner.png',
      alt: {
        fr: 'Visuel officiel de RetroArch, avec des captures de jeux sur téléphone et le logo du projet.',
        en: 'Official RetroArch artwork, with game screenshots on a phone and the project logo.',
        ar: 'صورة RetroArch الرسمية، تضم لقطات ألعاب على هاتف وشعار المشروع.',
      },
      credit: { fr: 'Dépôt officiel RetroArch, fiche Android (GPL-3.0)', en: 'Official RetroArch repository, Android store listing (GPL-3.0)', ar: 'المستودع الرسمي لـ RetroArch، صفحة أندرويد (GPL-3.0)' },
    },
    media: [],
    sources: [
      { label: 'RetroArch — site officiel', href: 'https://www.retroarch.com/' },
      { label: 'DuckStation — site officiel', href: 'https://www.duckstation.org/' },
      { label: 'PCSX2 — site officiel', href: 'https://pcsx2.net/' },
      { label: 'Dolphin — site officiel', href: 'https://dolphin-emu.org/' },
      { label: 'PPSSPP — site officiel', href: 'https://www.ppsspp.org/' },
    ],
    fr: {
      category: 'ÉMULATION · GUIDE',
      title: 'ÉMULATEURS 2026',
      dek: 'Un frontal polyvalent ou un émulateur dédié par console : voici comment choisir, ce que chaque outil fait bien, et les réserves à garder en tête avant de lancer la moindre ROM.',
      sections: [
        {
          h: ['DEUX APPROCHES,', 'UN MÊME BUT.'],
          p: [
            'D’un côté, RetroArch : un logiciel unique, gratuit et libre, qui charge des « cores » — des moteurs d’émulation — pour une grande liste de systèmes, du NES à la PlayStation 1 et au-delà. Une seule interface, une seule configuration de manette, des shaders, des sauvegardes d’état et des succès RetroAchievements.',
            'De l’autre, les émulateurs dédiés : un logiciel par machine, souvent plus précis et plus simple à régler, parce que ses développeurs ne visent qu’un seul système. Le choix dépend donc de ce que vous voulez jouer, pas d’une préférence de principe.',
          ],
        },
        {
          h: ['LE CHOIX PAR', 'CONSOLE.'],
          p: [
            'DuckStation pour la PlayStation 1, avec mise à l’échelle, réglages d’affichage et une précision très proche de la référence. PCSX2 pour la PlayStation 2 : vingt ans de développement, une liste de compatibilité qui compte plus de 2 500 titres testés et des options de rendu que la console n’a jamais eues.',
            'Dolphin pour la GameCube et la Wii : la version 2606 a ajouté la prise en charge du Game Boy Player et des succès RetroAchievements sur Wii, et il gère les jeux d’arcade Triforce. PPSSPP pour la PSP, sur ordinateur comme sur téléphone, avec le multijoueur ad hoc ajouté par la version 1.20.',
          ],
        },
        {
          h: ['LES AUTRES', 'SYSTÈMES.'],
          p: [
            'Pour la Game Boy et la Game Boy Advance, mGBA reste un choix sobre et précis. Pour la NES et la SNES, Mesen est l’un des émulateurs les plus réputés pour sa précision. Pour la Nintendo 64, RMG offre une interface autonome simple. Et pour la Nintendo 3DS, Azahar, héritier du projet Citra, continue le développement après l’arrêt de ce dernier.',
            'Pour la PlayStation 3, RPCS3 reste le projet de référence, mais il demande une machine puissante et une vérification jeu par jeu : sa liste de compatibilité doit être consultée avant tout achat de matériel.',
          ],
        },
        {
          h: ['LES RÉSERVES', 'À GARDER.'],
          p: [
            'Les émulateurs sont des logiciels légaux. Les jeux et les fichiers système, eux, doivent provenir de vos propres consoles et de vos propres supports. PCSX2 a besoin d’un BIOS extrait de votre machine. Les jeux téléchargés depuis des sites de partage ne sont ni légaux ni recommandés, et leurs « packs » cachent souvent des logiciels malveillants.',
            'Les versions changent vite, et certains projets publient des builds de développement instables : téléchargez toujours depuis la page officielle de chaque projet, et ne confondez pas une version stable avec une version de test.',
          ],
        },
        {
          h: ['ET DEMAIN ?', 'LE PAYSAGE BOUGE.'],
          p: [
            'De nouveaux projets progressent sans cesse : Vita3K suit la PlayStation Vita avec des builds automatisées régulières, et les émulateurs existants gagnent des fonctions comme le multijoueur en ligne ou la prise en charge des succès. Pour la plupart des joueurs, commencer par un seul système bien réglé donne une meilleure expérience qu’une bibliothèque entière mal configurée.',
            'Notre conseil : choisissez la console que vous possédez déjà, installez son émulateur dédié, puis, si vous voulez une seule interface pour tout, ajoutez RetroArch.',
          ],
        },
      ],
    },
    en: {
      category: 'EMULATION · GUIDE',
      title: 'EMULATORS 2026',
      dek: 'One all-in-one frontend or a dedicated emulator for each console: how to choose, what each tool does well, and the caveats to keep in mind before loading any ROM.',
      sections: [
        {
          h: ['TWO APPROACHES,', 'ONE GOAL.'],
          p: [
            'On one side, RetroArch: a single free, open-source program that loads “cores” — emulation engines — for a long list of systems, from the NES to the PlayStation 1 and beyond. One interface, one controller setup, shaders, save states and RetroAchievements.',
            'On the other, dedicated emulators: one program per machine, often more accurate and simpler to set up, because their developers target a single system. The right choice depends on what you want to play, not on a matter of principle.',
          ],
        },
        {
          h: ['CHOOSING BY', 'CONSOLE.'],
          p: [
            'DuckStation for the PlayStation 1, with upscaling, display options and accuracy close to the reference. PCSX2 for the PlayStation 2: twenty years of development, a compatibility list with more than 2,500 tested titles and rendering options the console never had.',
            'Dolphin for the GameCube and Wii: version 2606 added Game Boy Player support and RetroAchievements on Wii, and it handles the Triforce arcade games. PPSSPP for the PSP, on computers and phones alike, with the ad hoc multiplayer added in version 1.20.',
          ],
        },
        {
          h: ['THE OTHER', 'SYSTEMS.'],
          p: [
            'For the Game Boy and Game Boy Advance, mGBA remains a restrained and accurate choice. For the NES and SNES, Mesen is one of the most respected emulators for accuracy. For the Nintendo 64, RMG offers a simple standalone interface. For the Nintendo 3DS, Azahar, the heir to the Citra project, continues development after Citra was discontinued.',
            'For the PlayStation 3, RPCS3 remains the reference project, but it needs a powerful computer and checks game by game: its compatibility list should be read before buying any hardware.',
          ],
        },
        {
          h: ['THE CAVEATS', 'TO KEEP.'],
          p: [
            'Emulators are legal software. Games and system files must come from your own consoles and your own media. PCSX2 needs a BIOS dumped from your own machine. Games downloaded from file-sharing sites are neither legal nor recommended, and their “packs” often hide malware.',
            'Versions change quickly, and some projects publish unstable development builds: always download from each project’s official page, and do not confuse a stable release with a test build.',
          ],
        },
        {
          h: ['WHAT COMES', 'NEXT?'],
          p: [
            'New projects keep moving forward: Vita3K follows the PlayStation Vita with regular automated builds, and existing emulators keep gaining features such as online multiplayer or achievement support. For most players, starting with one well-configured system beats a whole library set up badly.',
            'Our advice: pick the console you already own, install its dedicated emulator, and if you want a single interface for everything, add RetroArch.',
          ],
        },
      ],
    },
    ar: {
      category: 'المحاكاة · دليل',
      title: 'المحاكيات 2026',
      dek: 'واجهة شاملة واحدة، أو محاكٍ مخصص لكل جهاز: كيف تختار، وما الذي يجيده كل أداة، وما الذي يجب أن تحذره قبل تشغيل أي ملف ROM.',
      sections: [
        {
          h: ['نهجان،', 'وهدف واحد.'],
          p: [
            'من جهة، RetroArch: برنامج واحد مجاني ومفتوح المصدر يحمّل «أنوية» — محركات محاكاة — لقائمة طويلة من الأجهزة، من NES حتى PlayStation 1 وما بعده. واجهة واحدة، وإعداد واحد للتحكم، ومظللات، وحفظ للحالة، وإنجازات RetroAchievements.',
            'ومن جهة أخرى، المحاكيات المخصصة: برنامج لكل جهاز، غالباً أدق وأبسط في الإعداد، لأن مطوريها يستهدفون جهازاً واحداً. والاختيار الأنسب يتوقف على اللعبة التي تريد لعبها، لا على تفضيل مبدئي.',
          ],
        },
        {
          h: ['الاختيار حسب', 'الجهاز.'],
          p: [
            'DuckStation لجهاز PlayStation 1، مع رفع الدقة وخيارات العرض ودقة قريبة من المرجع. وPCSX2 لجهاز PlayStation 2: عشرون عاماً من التطوير، وقائمة توافق تضم أكثر من 2500 عنوان مختبر، وخيارات عرض لم تملكها الوحدة يوماً.',
            'وDolphin لأجهزة GameCube وWii: أضافت النسخة 2606 دعم Game Boy Player وإنجازات RetroAchievements على Wii، ويتعامل مع ألعاب Triforce الأركيدية. وPPSSPP لجهاز PSP، على الحاسوب والهاتف معاً، مع اللعب الجماعي عبر Ad hoc الذي أضافته النسخة 1.20.',
          ],
        },
        {
          h: ['الأنظمة', 'الأخرى.'],
          p: [
            'بالنسبة إلى Game Boy وGame Boy Advance، يبقى mGBA خياراً متزناً ودقيقاً. وبالنسبة إلى NES وSNES، يُعد Mesen من أكثر المحاكيات احتراماً للدقة. وبالنسبة إلى Nintendo 64، يقدم RMG واجهة مستقلة بسيطة. وبالنسبة إلى Nintendo 3DS، يواصل Azahar، وريث مشروع Citra، التطوير بعد توقف Citra.',
            'أما PlayStation 3 فيبقى RPCS3 المشروع المرجعي، لكنه يحتاج إلى حاسوب قوي وفحص لكل لعبة: ينبغي الاطلاع على قائمة توافقه قبل شراء أي عتاد.',
          ],
        },
        {
          h: ['التحفظات', 'التي يجب تذكرها.'],
          p: [
            'المحاكيات برامج قانونية. أما الألعاب وملفات النظام فيجب أن تأتي من أجهزتك وأقراصك الخاصة. يحتاج PCSX2 إلى ملف BIOS مستخرج من جهازك. والألعاب المنزّلة من مواقع مشاركة الملفات ليست قانونية ولا يُنصح بها، و«حزمها» كثيراً ما تخفي برمجيات خبيثة.',
            'والإصدارات تتغير بسرعة، وبعض المشاريع تنشر نسخاً تجريبية غير مستقرة: نزّل دائماً من الصفحة الرسمية لكل مشروع، ولا تخلط بين الإصدار المستقر ونسخة الاختبار.',
          ],
        },
        {
          h: ['وماذا غداً؟', 'المشهد يتحرك.'],
          p: [
            'تتقدم مشاريع جديدة باستمرار: يتابع Vita3K جهاز PlayStation Vita عبر نسخ آلية منتظمة، وتكتسب المحاكيات القائمة ميزات مثل اللعب الجماعي عبر الإنترنت ودعم الإنجازات. ولمعظم اللاعبين، البدء بجهاز واحد مضبوط جيداً أفضل من مكتبة كاملة سيئة الإعداد.',
            'نصيحتنا: اختر الجهاز الذي تملكه، وثبّت محاكيه المخصص، ثم أضف RetroArch إن أردت واجهة واحدة لكل شيء.',
          ],
        },
      ],
    },
  },
};
