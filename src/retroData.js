/*
 * Rubrique « Rétro » — articles sur les jeux, les consoles et l’émulation.
 *
 * Chaque article existe en français, en anglais et en arabe (même lot).
 * Les faits proviennent des sites officiels des projets et éditeurs cités dans
 * `sources` ; les projets communautaires sont présentés comme tels, sans
 * affirmer d’approbation de Nintendo ni d’aucun constructeur.
 */

export const RETRO_ORDER = ['zelda-64-recompiled', 'emulateurs-2026', 'ocarina-reborn-pc'];

export const RETRO_ARTICLES = {
  'zelda-64-recompiled': {
    num: '01',
    date: '2026-12-20',
    readTime: { fr: '4 min', en: '4 min', ar: '4 دقائق' },
    sources: [
      { label: 'Zelda64Recomp — dépôt officiel du projet', href: 'https://github.com/Zelda64Recomp/Zelda64Recomp' },
    ],
    fr: {
      category: 'RECOMPILATION · NINTENDO 64',
      title: 'ZELDA 64 : RECOMPILED',
      dek: 'Une recompilation statique fait tourner Majora’s Mask nativement sur PC, sans émulateur, avec des images par seconde et une largeur d’écran que la N64 ne permettait pas.',
      sections: [
        {
          h: ['QU’EST-CE QU’UNE', 'RECOMPILATION ?'],
          p: [
            'Un émulateur imite la console en temps réel, instruction après instruction. Une recompilation statique fait autre chose : elle traduit une fois pour toutes le code machine du jeu en code natif pour le processeur du PC. Le résultat est un programme Windows, Linux ou macOS ordinaire.',
            'Le projet Zelda 64: Recompiled applique cette méthode à The Legend of Zelda: Majora’s Mask sur N64, avec la mention « Ocarina of Time » à venir dans la présentation officielle. Il s’appuie sur N64: Recompiled et sur RT64 pour le rendu.',
          ],
        },
        {
          h: ['CE QUE LE PROJET', 'APPORTE.'],
          p: [
            'Le dépôt officiel liste le support des hautes fréquences d’images, du format large et ultra-large, d’une visée au gyroscope, d’une double commande analogique à la manière des épisodes récents, de la sauvegarde automatique et des chargements instantanés. Des mods peuvent être ajoutés à la main depuis le menu.',
            'Une version Linux et un Flatpak sont proposés, y compris pour le Steam Deck. Les pilotes graphiques doivent gérer Direct3D 12, Vulkan 1.2 ou Metal, selon le système.',
          ],
        },
        {
          h: ['LA RÈGLE DU JEU :', 'VOS PROPRES FICHIERS.'],
          p: [
            'Le projet ne contient aucun jeu. Il faut fournir sa propre copie de la version nord-américaine de Majora’s Mask, que le programme lit au premier lancement. Le dépôt précise qu’il n’accepte qu’une seule version du jeu et qu’il n’est pas un émulateur capable de lancer n’importe quelle ROM.',
            'C’est aussi ce qui distingue ces projets de la simple copie de ROM : le code est traduit, les données restent celles de la cartouche que vous possédez.',
          ],
        },
        {
          h: ['POURQUOI ÇA COMPTE', 'POUR LA RÉTRO.'],
          p: [
            'La recompilation donne aux jeux anciens une seconde vie sans en changer l’âme : la logique, la physique et le rythme d’origine restent intacts, la fréquence d’images devient libre. Pour les jeux dont le port officiel n’existe pas ou n’a jamais été réédité, c’est souvent la façon la plus propre de les rejouer aujourd’hui.',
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
            'An emulator imitates the console in real time, instruction after instruction. A static recompilation does something else: it translates the game’s machine code once, into native code for the PC’s processor. The result is an ordinary Windows, Linux or macOS program.',
            'The Zelda 64: Recompiled project applies this method to The Legend of Zelda: Majora’s Mask on N64, with Ocarina of Time mentioned as coming later in the official presentation. It relies on N64: Recompiled and on RT64 for rendering.',
          ],
        },
        {
          h: ['WHAT THE PROJECT', 'ADDS.'],
          p: [
            'The official repository lists high frame-rate support, widescreen and ultrawide modes, gyro aiming, dual analog camera control, autosaving and instant loading. Mods can be added by hand from the in-game menu.',
            'A Linux build and a Flatpak are offered, including for the Steam Deck. Graphics drivers must support Direct3D 12, Vulkan 1.2 or Metal, depending on the system.',
          ],
        },
        {
          h: ['THE RULE OF THE GAME:', 'YOUR OWN FILES.'],
          p: [
            'The project contains no game. You must supply your own copy of the North American version of Majora’s Mask, which the program reads on first launch. The repository states that it accepts only one version of the game and that it is not an emulator able to run any ROM.',
            'That is also what separates these projects from simply copying a ROM: the code is translated, and the data comes from the cartridge you own.',
          ],
        },
        {
          h: ['WHY IT MATTERS', 'FOR RETRO.'],
          p: [
            'Recompilation gives old games a second life without changing their soul: the logic, physics and original pacing stay intact while the frame rate becomes free. For games with no official port, or none re-released, it is often the cleanest way to play them today.',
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
            'المحاكي يقلّد الجهاز في الزمن الحقيقي، تعليمة بعد تعليمة. أما إعادة التجميع الثابتة فتعمل بطريقة مختلفة: تترجم شيفرة الآلة الخاصة باللعبة مرة واحدة إلى شيفرة أصلية لمعالج الحاسوب. والنتيجة برنامج عادي على Windows أو Linux أو macOS.',
            'يطبّق مشروع Zelda 64: Recompiled هذه الطريقة على لعبة The Legend of Zelda: Majora’s Mask لجهاز N64، مع ذكر Ocarina of Time كإضافة قادمة في العرض الرسمي. ويعتمد على N64: Recompiled وعلى RT64 للعرض.',
          ],
        },
        {
          h: ['ماذا يضيف', 'المشروع؟'],
          p: [
            'يذكر المستودع الرسمي دعم عدد إطارات مرتفع، والشاشات العريضة وفائقة العرض، والتصويب بالجيروسكوب، وتحكم الكاميرا بعصا تناظرية مزدوجة، والحفظ التلقائي والتحميل الفوري. ويمكن إضافة تعديلات يدوياً من القائمة داخل اللعبة.',
            'تُتاح نسخة Linux وحزمة Flatpak، بما فيها Steam Deck. وتحتاج تعريفات الرسوميات إلى Direct3D 12 أو Vulkan 1.2 أو Metal، بحسب النظام.',
          ],
        },
        {
          h: ['قاعدة اللعبة:', 'ملفاتك أنت.'],
          p: [
            'لا يحتوي المشروع على أي لعبة. يجب أن تُوفّر نسختك الخاصة من النسخة الأمريكية الشمالية من Majora’s Mask، ويقرؤها البرنامج عند أول تشغيل. ويوضح المستودع أنه لا يقبل سوى نسخة واحدة من اللعبة، وأنه ليس محاكياً يشغّل أي ملف ROM.',
            'وهذا أيضاً ما يميّز هذه المشاريع عن مجرد نسخ ملف ROM: الشيفرة تُترجم، والبيانات تأتي من الخرطوشة التي تملكها.',
          ],
        },
        {
          h: ['لماذا يهم', 'عشاق الريترو؟'],
          p: [
            'تمنح إعادة التجميع الألعاب القديمة حياة ثانية دون أن تغيّر جوهرها: المنطق والفيزياء والإيقاع الأصلي تبقى كما هي، بينما يصبح عدد الإطارات حراً. وللألعاب التي لا يوجد لها إصدار رسمي أو لم تُعَد طباعتها، غالباً ما تكون هذه أنظف طريقة للعبها اليوم.',
          ],
        },
      ],
    },
  },

  'emulateurs-2026': {
    num: '02',
    date: '2026-12-20',
    readTime: { fr: '5 min', en: '5 min', ar: '5 دقائق' },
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
      dek: 'Un frontal polyvalent ou un émulateur dédié par console : voici comment choisir, et les réserves à garder en tête avant de lancer la moindre ROM.',
      sections: [
        {
          h: ['DEUX APPROCHES,', 'UN MÊME BUT.'],
          p: [
            'D’un côté, RetroArch : un logiciel unique, gratuit et libre, qui charge des « cores » — des moteurs d’émulation — pour une grande liste de systèmes, du NES à la PlayStation 1 et au-delà. Il offre shaders, sauvegardes d’état et succès RetroAchievements.',
            'De l’autre, les émulateurs dédiés : souvent plus précis pour une seule machine et plus simples à régler. Leur choix dépend du système visé.',
          ],
        },
        {
          h: ['LE CHOIX PAR', 'CONSOLE.'],
          p: [
            'DuckStation pour la PlayStation 1, avec mise à l’échelle, réglages d’affichage et bonne précision. PCSX2 pour la PlayStation 2, avec une longue histoire de développement et une liste de compatibilité très fournie. Dolphin pour la GameCube et la Wii : la version 2606 a ajouté la prise en charge du Game Boy Player et des succès RetroAchievements sur Wii. PPSSPP pour la PSP, sur ordinateur comme sur téléphone.',
          ],
        },
        {
          h: ['LES RÉSERVES', 'À GARDER.'],
          p: [
            'Les émulateurs sont des logiciels légaux. Les jeux et les fichiers de système, eux, doivent provenir de vos propres consoles et de vos propres supports. PCSX2 a besoin d’un BIOS extrait de votre machine ; les jeux téléchargés depuis des sites de partage ne sont ni légaux ni recommandés, et leurs « packs » cachent souvent des logiciels malveillants.',
            'Les versions changent vite : vérifiez toujours la page officielle de chaque projet avant d’installer.',
          ],
        },
        {
          h: ['ET LES PROJETS', 'À SURVEILLER ?'],
          p: [
            'Le paysage bouge. Azahar, héritier de Citra, poursuit l’émulation de la Nintendo 3DS ; Vita3K suit la PlayStation Vita ; RPCS3 reste le projet de référence pour la PlayStation 3, mais demande un ordinateur puissant et une vérification de chaque jeu. Pour la plupart des joueurs, commencer par un seul système bien réglé donne une meilleure expérience qu’une bibliothèque entière mal configurée.',
          ],
        },
      ],
    },
    en: {
      category: 'EMULATION · GUIDE',
      title: 'EMULATORS 2026',
      dek: 'One all-in-one frontend or a dedicated emulator for each console: how to choose, and the caveats to keep in mind before loading any ROM.',
      sections: [
        {
          h: ['TWO APPROACHES,', 'ONE GOAL.'],
          p: [
            'On one side, RetroArch: a single free, open-source program that loads “cores” — emulation engines — for a long list of systems, from the NES to the PlayStation 1 and beyond. It offers shaders, save states and RetroAchievements.',
            'On the other, dedicated emulators: often more accurate for one machine and simpler to set up. The right choice depends on the system you want to play.',
          ],
        },
        {
          h: ['CHOOSING BY', 'CONSOLE.'],
          p: [
            'DuckStation for the PlayStation 1, with upscaling, display options and strong accuracy. PCSX2 for the PlayStation 2, with a long development history and a very large compatibility list. Dolphin for the GameCube and Wii: version 2606 added Game Boy Player support and RetroAchievements on Wii. PPSSPP for the PSP, on computers and phones alike.',
          ],
        },
        {
          h: ['THE CAVEATS', 'TO KEEP.'],
          p: [
            'Emulators are legal software. Games and system files must come from your own consoles and your own media. PCSX2 needs a BIOS dumped from your own machine. Games downloaded from file-sharing sites are neither legal nor recommended, and their “packs” often hide malware.',
            'Versions change quickly: always check each project’s official page before installing.',
          ],
        },
        {
          h: ['PROJECTS TO', 'WATCH?'],
          p: [
            'The landscape keeps moving. Azahar, the heir to Citra, continues Nintendo 3DS emulation; Vita3K follows the PlayStation Vita; RPCS3 remains the reference project for the PlayStation 3, but it demands a powerful computer and game-by-game checks. For most players, starting with one well-configured system beats a whole library set up badly.',
          ],
        },
      ],
    },
    ar: {
      category: 'المحاكاة · دليل',
      title: 'المحاكيات 2026',
      dek: 'واجهة شاملة واحدة، أو محاكٍ مخصص لكل جهاز: كيف تختار، وما الذي يجب أن تحذره قبل تشغيل أي ملف ROM.',
      sections: [
        {
          h: ['نهجان،', 'وهدف واحد.'],
          p: [
            'من جهة، RetroArch: برنامج واحد مجاني ومفتوح المصدر يحمّل «أنوية» — محركات محاكاة — لقائمة طويلة من الأجهزة، من NES حتى PlayStation 1 وما بعده. ويوفّر المظللات وحفظ الحالة وإنجازات RetroAchievements.',
            'ومن جهة أخرى، المحاكيات المخصصة: غالباً أدق لجهاز واحد وأبسط في الإعداد. والاختيار الأنسب يتوقف على الجهاز الذي تريد لعبه.',
          ],
        },
        {
          h: ['الاختيار حسب', 'الجهاز.'],
          p: [
            'DuckStation لجهاز PlayStation 1، مع رفع الدقة وخيارات العرض ودقة جيدة. وPCSX2 لجهاز PlayStation 2، بتاريخ تطوير طويل وقائمة توافق واسعة جداً. وDolphin لأجهزة GameCube وWii: أضافت النسخة 2606 دعم Game Boy Player وإنجازات RetroAchievements على Wii. وPPSSPP لجهاز PSP، على الحاسوب والهاتف معاً.',
          ],
        },
        {
          h: ['التحفظات', 'التي يجب تذكرها.'],
          p: [
            'المحاكيات برامج قانونية. أما الألعاب وملفات النظام فيجب أن تأتي من أجهزتك وأقراصك الخاصة. يحتاج PCSX2 إلى ملف BIOS مستخرج من جهازك. والألعاب المنزّلة من مواقع مشاركة الملفات ليست قانونية ولا يُنصح بها، و«حزمها» كثيراً ما تخفي برمجيات خبيثة.',
            'والإصدارات تتغير بسرعة: تحقّق دائماً من الصفحة الرسمية لكل مشروع قبل التثبيت.',
          ],
        },
        {
          h: ['مشاريع تستحق', 'المتابعة؟'],
          p: [
            'المشهد يتحرك باستمرار. يواصل Azahar، وريث Citra، محاكاة Nintendo 3DS؛ ويتابع Vita3K جهاز PlayStation Vita؛ ويبقى RPCS3 المشروع المرجعي لجهاز PlayStation 3، لكنه يتطلب حاسوباً قوياً وفحصاً لكل لعبة. ولمعظم اللاعبين، البدء بجهاز واحد مضبوط جيداً أفضل من مكتبة كاملة سيئة الإعداد.',
          ],
        },
      ],
    },
  },

  'ocarina-reborn-pc': {
    num: '03',
    date: '2026-12-20',
    readTime: { fr: '5 min', en: '5 min', ar: '5 دقائق' },
    sources: [
      { label: 'ProjectReLink — dépôt officiel du projet', href: 'https://github.com/pixl27/ProjectReLink' },
      { label: 'Zelda64Recomp — dépôt officiel du projet', href: 'https://github.com/Zelda64Recomp/Zelda64Recomp' },
    ],
    fr: {
      category: 'RECOMPILATION · NINTENDO SWITCH 2',
      title: 'OCARINA OF TIME SUR PC',
      dek: 'Ocarina Reborn, Project ReLink et d’autres projets communautaires compilent le remake Switch 2 sur votre PC. Aucun jeu n’est fourni : le fichier et la compilation viennent de vous.',
      sections: [
        {
          h: ['UN REMAKE,', 'UN PORT NATIF.'],
          p: [
            'Le remake de The Legend of Zelda: Ocarina of Time sur Nintendo Switch 2 a relancé l’intérêt pour une recompilation native. Plusieurs équipes indépendantes ont produit des versions Windows qui ne passent pas par un émulateur : le code ARM64 du jeu est traduit en C puis compilé pour le PC, et les appels graphiques sont convertis vers Vulkan.',
            'Parmi elles, Ocarina Reborn, Project ReLink et des projets comme Hookshot ou Ocarina Recomp. Ce sont des projets communautaires, non officiels, sans lien avec Nintendo.',
          ],
        },
        {
          h: ['CE QU’IL FAUT', 'POUR JOUER.'],
          p: [
            'Chaque projet demande sa propre copie légale du jeu, au format .nup ou en dossiers romfs et exefs, et une version précise de la mise à jour. Le programme vérifie cette copie avant d’installer quoi que ce soit, puis compile le jeu sur votre machine : comptez de trente minutes à deux heures selon le processeur.',
            'Côté matériel, on demande en général Windows 10 ou 11 en 64 bits, un processeur compatible AVX2, une carte graphique compatible Vulkan 1.3 avec les mesh shaders (certaines versions annoncent des cartes NVIDIA RTX, AMD RX 6000 ou Intel Arc), 16 Go de RAM et une soixantaine de gigaoctets libres pendant l’installation. Les premiers lancements peuvent aussi saccader le temps de compiler les shaders.',
          ],
        },
        {
          h: ['CE QUE LES TESTS', 'MONTRENT.'],
          p: [
            'Les retours publics décrivent des performances variables : sur des configurations haut de gamme, certains ont relevé une cinquantaine à une soixantaine d’images par seconde dans le village Kokiri, parfois davantage avec les options de mise à l’échelle. Mais la plupart des projets sont encore en développement précoce : certaines zones, les combats de boss ou les longues sessions n’ont pas toujours été testés, et les cartes AMD ou Intel le sont moins souvent que les NVIDIA.',
          ],
        },
        {
          h: ['LA PRUDENCE', 'AVANT TOUT.'],
          p: [
            'Ne partagez jamais les fichiers générés, ni les sauvegardes, qui peuvent contenir des données du jeu. Lisez les notes de version avant chaque mise à jour, car un projet en développement peut casser une sauvegarde. Et gardez en tête le principe qui unit tous ces projets : ils ne vendent ni ne distribuent le jeu. Sans votre propre copie, il n’y a rien à compiler.',
          ],
        },
      ],
    },
    en: {
      category: 'RECOMPILATION · NINTENDO SWITCH 2',
      title: 'OCARINA OF TIME ON PC',
      dek: 'Ocarina Reborn, Project ReLink and other community projects compile the Switch 2 remake on your PC. No game is provided: the game file and the build come from you.',
      sections: [
        {
          h: ['A REMAKE,', 'A NATIVE PORT.'],
          p: [
            'The remake of The Legend of Zelda: Ocarina of Time on the Nintendo Switch 2 revived interest in native recompilation. Several independent teams have produced Windows versions that do not run through an emulator: the game’s ARM64 code is translated into C, compiled for the PC, and its graphics calls are converted to Vulkan.',
            'Among them are Ocarina Reborn, Project ReLink, and projects such as Hookshot or Ocarina Recomp. These are unofficial community projects, with no link to Nintendo.',
          ],
        },
        {
          h: ['WHAT YOU NEED', 'TO PLAY.'],
          p: [
            'Each project requires its own legal copy of the game, as a .nup file or as romfs and exefs folders, and a specific update version. The program checks that copy before installing anything, then compiles the game on your machine: expect thirty minutes to two hours depending on the processor.',
            'On the hardware side, projects generally ask for 64-bit Windows 10 or 11, an AVX2-capable processor, a Vulkan 1.3 graphics card with mesh shaders (some versions list NVIDIA RTX, AMD RX 6000 or Intel Arc cards), 16 GB of RAM and about sixty gigabytes free during installation. First launches can also stutter while shaders compile.',
          ],
        },
        {
          h: ['WHAT THE TESTS', 'SHOW.'],
          p: [
            'Public reports describe varying performance: on high-end setups, some players measured around fifty to sixty frames per second in the Kokiri village, sometimes more with scaling options. But most projects are still in early development: some areas, boss fights and long sessions have not always been tested, and AMD or Intel cards are tested less often than NVIDIA ones.',
          ],
        },
        {
          h: ['CAUTION', 'ABOVE ALL.'],
          p: [
            'Never share generated files or save data, which may contain game data. Read the release notes before each update, since a project in development can break a save. And keep in mind the principle behind all of these projects: they do not sell or distribute the game. Without your own copy, there is nothing to compile.',
          ],
        },
      ],
    },
    ar: {
      category: 'إعادة التجميع · Nintendo Switch 2',
      title: 'OCARINA OF TIME على الحاسوب',
      dek: 'تُجمّع Ocarina Reborn وProject ReLink ومشاريع مجتمعية أخرى نسخة Switch 2 المعاد صنعها على حاسوبك. لا تُوفَّر أي لعبة: ملف اللعبة والتجميع يأتيان منك.',
      sections: [
        {
          h: ['نسخة معاد صنعها،', 'ومنفذ أصلي.'],
          p: [
            'أعادت نسخة The Legend of Zelda: Ocarina of Time المعاد صنعها على Nintendo Switch 2 إحياء الاهتمام بإعادة التجميع الأصلية. أنتجت فرق مستقلة عدة نسخاً لنظام Windows لا تمر عبر محاكٍ: تُترجم شيفرة ARM64 الخاصة باللعبة إلى C ثم تُجمَّع للحاسوب، وتُحوَّل استدعاءات الرسوميات إلى Vulkan.',
            'ومن بينها Ocarina Reborn وProject ReLink، ومشاريع مثل Hookshot أو Ocarina Recomp. وهي مشاريع مجتمعية غير رسمية، ولا صلة لها بشركة Nintendo.',
          ],
        },
        {
          h: ['ما تحتاجه', 'للعب.'],
          p: [
            'يتطلب كل مشروع نسخته القانونية الخاصة من اللعبة، بصيغة .nup أو مجلدات romfs وexefs، وإصداراً محدداً من التحديث. يتحقق البرنامج من النسخة قبل تثبيت أي شيء، ثم يجمّع اللعبة على جهازك: توقّع من ثلاثين دقيقة إلى ساعتين بحسب المعالج.',
            'من ناحية العتاد، تشترط المشاريع عادةً نظام Windows 10 أو 11 بمعمارية 64 بت، ومعالجاً يدعم AVX2، وبطاقة رسوميات تدعم Vulkan 1.3 مع mesh shaders (تذكر بعض النسخ بطاقات NVIDIA RTX أو AMD RX 6000 أو Intel Arc)، و16 غيغابايت من الذاكرة، ونحو ستين غيغابايت فارغة أثناء التثبيت. وقد تتقطع التشغيلات الأولى أثناء تجميع المظللات.',
          ],
        },
        {
          h: ['ما تُظهره', 'الاختبارات.'],
          p: [
            'تصف التقارير العامة أداءً متفاوتاً: على التجهيزات الراقية سجّل بعض اللاعبين نحو خمسين إلى ستين إطاراً في الثانية في قرية Kokiri، وأحياناً أكثر مع خيارات رفع الدقة. لكن معظم المشاريع ما زالت في مرحلة تطوير مبكرة: لم تُختبر بعض المناطق ومعارك الزعماء والجلسات الطويلة دائماً، وبطاقات AMD أو Intel أقل اختباراً من بطاقات NVIDIA.',
          ],
        },
        {
          h: ['الحذر', 'قبل كل شيء.'],
          p: [
            'لا تشارك أبداً الملفات المولَّدة ولا ملفات الحفظ، فقد تحتوي على بيانات من اللعبة. اقرأ ملاحظات الإصدار قبل كل تحديث، فقد يكسر مشروع قيد التطوير ملف حفظك. وتذكّر المبدأ الذي تقوم عليه هذه المشاريع جميعاً: لا تبيع اللعبة ولا توزعها. ومن دون نسختك الخاصة، لا يوجد ما يُجمَّع.',
          ],
        },
      ],
    },
  },
};
