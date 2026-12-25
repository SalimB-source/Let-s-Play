/**
 * Les textes des enquêtes, dans l'ordre des tours : l'épilogue final suit cet
 * ordre. Les fonctions qui les lisent sont dans `rpgEnqueteTours.js`.
 *
 * - `personnage` : une figure détourée (`rpgStoryCast.js`), devant `decor`.
 * - `peinture` : pour un gardien sans figure détourée, sa carte, relative à
 *   `public/`. Les deux servent au téléphone debout : ailleurs, l'étage montre
 *   toujours son illustration 16:9 (`RpgVisuelGardien.jsx`).
 * - `echos` : la réplique que le choix ajoute à une scène plus lointaine.
 * - La Tour des Souverains n'a pas de `choix` : sa dernière scène pose celui
 *   de toute la Conquête.
 */
export const RPG_ENQUETES_TEXTES = {
  'tour-des-listes': {
    question: 'Qui efface des noms de la Liste pendant la nuit ?',
    decor: 'greffe',
    gardiens: {
      'listes-1': {
        personnage: 'guetteur',
        avant: [
          { interlocuteur: 'Le Guetteur de palier', texte: 'Halte. Chaque soir, je compte les passants. Chaque matin, il en manque.' },
          { interlocuteur: 'Vous', texte: 'Où vont-ils ?' },
          { interlocuteur: 'Le Guetteur de palier', texte: 'Demandez à la Liste. Moi, je garde la porte.' },
        ],
        battu: 'J’en ai compté douze à la cloche du soir. Au matin, la Liste n’avait plus que neuf noms. Et personne n’était sorti.',
        indice: 'Des noms disparaissent de la Liste pendant la nuit.',
      },
      'listes-2': {
        personnage: 'scribe',
        avant: [
          { interlocuteur: 'La Scribe de la Liste', texte: 'N’approchez pas de l’encre. Chaque nom compte.' },
          { interlocuteur: 'Vous', texte: 'Pourtant, vous en rayez.' },
          { interlocuteur: 'La Scribe de la Liste', texte: 'Je raye ceux qui partent. Les autres s’effacent sans moi.' },
        ],
        battu: 'Regardez : ce n’est pas une rature. L’encre est grattée avec un outil très fin. Un outil d’horloger.',
        indice: 'Les noms sont grattés avec un outil d’horloger.',
      },
      'listes-3': {
        personnage: 'puisatier',
        avant: [
          { interlocuteur: 'Le Puisatier des Cendres', texte: 'Vous avez soif ? Ici, l’eau se paie en silence.' },
          { interlocuteur: 'Vous', texte: 'Je cherche les noms disparus.' },
          { interlocuteur: 'Le Puisatier des Cendres', texte: 'Alors vous cherchez des gens que l’eau a entendus passer.' },
        ],
        battu: 'Ils ont pris la route du bas. Elle a bougé à minuit. J’ai entendu leurs pas, puis plus rien.',
        indice: 'Les disparus marchaient sur une route quand elle a bougé.',
      },
      'listes-4': {
        personnage: 'feriel',
        avant: [
          { interlocuteur: 'La Souffleuse de verre', texte: 'Attention au verre. Il casse, et il se souvient.' },
          { interlocuteur: 'Vous', texte: 'De quoi se souvient-il ?' },
          { interlocuteur: 'La Souffleuse de verre', texte: 'D’un homme qui vient chercher une lampe chaque soir. Juste avant minuit.' },
        ],
        battu: 'C’est le Grand Horloger. Il descend aux registres avec ma lampe, et il remonte les doigts pleins d’encre.',
        indice: 'Le Grand Horloger descend aux registres chaque nuit, à minuit.',
      },
      'listes-5': {
        personnage: 'mahieddine',
        avant: [
          { interlocuteur: 'Vous', texte: 'C’est vous qui effacez les noms.' },
          { interlocuteur: 'Le Grand Horloger', texte: 'Oui. Ceux des gens que la route a pris.' },
          { interlocuteur: 'Vous', texte: 'Pourquoi ?' },
          { interlocuteur: 'Le Grand Horloger', texte: 'Parce que leurs familles partiraient les chercher. Et la route les prendrait aussi.' },
        ],
        battu: 'Mon horloge dit quand la route bouge. Elle n’a jamais dit comment ramener quelqu’un.',
        indice: 'L’Horloger efface les perdus pour que personne ne parte à leur recherche.',
      },
    },
    choix: {
      question: 'Que faire des noms effacés ?',
      options: [
        {
          id: 'rendre',
          titre: 'Rendre les noms aux familles',
          consequence: 'Elles sauront la vérité. Certaines partiront sur les routes.',
          epilogue: 'Vous recopiez les noms, un par un. Au matin, les familles les lisent en silence. Trois d’entre elles préparent déjà leurs sacs.',
        },
        {
          id: 'effacer',
          titre: 'Laisser les noms effacés',
          consequence: 'Personne ne se mettra en danger. Personne ne saura.',
          epilogue: 'Vous rendez le registre au Grand Horloger. Il le ferme à clé. En bas, une femme demande encore si son frère est arrivé.',
        },
      ],
    },
    echos: {
      'atlas-02-entree': {
        rendre: { interlocuteur: 'La Gardienne des ksour', texte: 'Une famille de la Tour des Listes est passée hier. Elle cherche un nom que vous lui avez rendu.' },
        effacer: { interlocuteur: 'La Gardienne des ksour', texte: 'Une femme attend son frère à ma porte. La Liste dit qu’il n’a jamais existé.' },
      },
    },
    epilogueFinal: {
      rendre: 'À la Tour des Listes, trois familles ont ramené les leurs. Une quatrième cherche encore.',
      effacer: 'À la Tour des Listes, le registre reste fermé. Chaque soir, quelqu’un vient demander un nom.',
    },
  },
  'tour-du-souk': {
    question: 'Pourquoi cette caisse revient-elle toujours au Souk ?',
    decor: 'souk',
    gardiens: {
      'souk-1': {
        personnage: 'marchand',
        avant: [
          { interlocuteur: 'Le Marchand de sable', texte: 'Approchez ! J’ai du sable, du bois, et une caisse qui n’arrive jamais.' },
          { interlocuteur: 'Vous', texte: 'C’est elle que je viens voir.' },
          { interlocuteur: 'Le Marchand de sable', texte: 'Alors payez d’avance. En duel.' },
        ],
        battu: 'D’accord, d’accord ! Je vends cette caisse chaque matin. Chaque soir, elle revient. Pourquoi m’en plaindre ?',
        indice: 'Le Marchand revend la même caisse chaque jour, et il se tait.',
      },
      'souk-2': {
        personnage: 'amani',
        avant: [
          { interlocuteur: 'La Gardienne des ksour', texte: 'Aucune caisse ne passe ma porte sans papier.' },
          { interlocuteur: 'Vous', texte: 'Et celle qui tourne en rond ?' },
          { interlocuteur: 'La Gardienne des ksour', texte: 'Elle a un papier. C’est bien ce qui m’inquiète.' },
        ],
        battu: 'Tenez, lisez. C’est le sceau de la Reine. Elle sait que la caisse revient.',
        indice: 'Le papier de la caisse porte le sceau de la Reine des étals.',
      },
      'souk-3': {
        personnage: 'djinn-souk',
        avant: [
          { interlocuteur: 'Le Djinn du tournant', texte: 'Tu sens cette odeur ? Du poivre, du safran… et de la peur.' },
          { interlocuteur: 'Vous', texte: 'Qui a peur ?' },
          { interlocuteur: 'Le Djinn du tournant', texte: 'Tout le Souk. Même la Reine. Surtout la Reine.' },
        ],
        battu: 'Assez ! La Reine doit de l’or à l’Ogre des dettes. Ici, personne ne dit ce nom tout haut.',
        indice: 'La Reine doit de l’or à l’Ogre des dettes.',
      },
      'souk-4': {
        personnage: 'reine-etals',
        avant: [
          { interlocuteur: 'Vous', texte: 'Vous saviez que cette route tournait en rond.' },
          { interlocuteur: 'La Reine des étals', texte: 'Depuis le premier jour. Chaque passage de la caisse paie une part de ma dette.' },
          { interlocuteur: 'L’Ogre des dettes', texte: 'Encore une part, ma Reine. Encore une.', ombre: true },
          { interlocuteur: 'La Reine des étals', texte: 'Il entend tout. S’il se lève pendant le duel, je ne pourrai pas le retenir.' },
        ],
        battu: 'C’est fini. Approchez, cartographe. Je vous dois la vérité.',
        indice: 'Chaque passage de la caisse payait l’Ogre. La Reine a gardé le silence.',
      },
    },
    choix: {
      question: 'Que faire du secret de la Reine ?',
      options: [
        {
          id: 'denoncer',
          titre: 'Dire la vérité au Souk',
          consequence: 'Les voyageurs seront prévenus. La Reine ne l’oubliera pas.',
          epilogue: 'Vous lisez le registre à voix haute. Les étals se taisent. Puis les voyageurs approchent, un par un, pour y chercher un nom. La Reine vous tend la carte du désert sans vous regarder.',
        },
        {
          id: 'taire',
          titre: 'Garder son secret',
          consequence: 'La Reine vous devra une faveur. La route restera dangereuse.',
          epilogue: 'Vous refermez le registre. La Reine glisse la carte du désert dans votre main. « Je paie toujours mes dettes, cartographe. » Dehors, la caisse repart déjà.',
        },
      ],
    },
    // Ce que le choix change plus loin : une réplique de plus dans ces scènes.
    echos: {
      'atlas-03-entree': {
        denoncer: { interlocuteur: 'Le Dernier Fennec', texte: 'On parle de toi sur les pistes. Deux caravanes ont fait demi-tour à temps, grâce au registre du Souk.' },
        taire: { interlocuteur: 'Le Dernier Fennec', texte: 'Une caravane s’est perdue hier sur la route du Souk. Personne ne l’avait prévenue.' },
      },
      'atlas-12-entree': {
        denoncer: { interlocuteur: 'La Reine des étals', texte: 'Vous m’avez coûté ma couronne. Mais on peut croire vos cartes. Le Souk vous suivra.' },
        taire: { interlocuteur: 'La Reine des étals', texte: 'Vous avez gardé mon secret, alors le Souk vous soutiendra. Mais que cachez-vous d’autre ?' },
      },
    },
    epilogueFinal: {
      denoncer: 'Au Souk, un registre ouvert à tous signale désormais les routes dangereuses.',
      taire: 'Au Souk, la Reine a fini de payer sa dette. Elle n’a jamais dit combien de voyageurs manquaient.',
    },
  },
  'tour-des-sables': {
    question: 'Qui a laissé ces traces que le vent n’efface pas ?',
    decor: 'sables',
    gardiens: {
      'sables-1': {
        personnage: 'dernier-fennec',
        avant: [
          { interlocuteur: 'Le Dernier Fennec', texte: 'Ne pose pas ton pied là. Quelqu’un l’a déjà fait.' },
          { interlocuteur: 'Vous', texte: 'À qui sont ces traces ?' },
          { interlocuteur: 'Le Dernier Fennec', texte: 'Je ne sais pas. Le vent efface tout, ici. Sauf elles.' },
        ],
        battu: 'Je les suis depuis des années. Un marcheur seul, avec un bâton. Il s’arrêtait souvent pour dessiner. Comme toi.',
        indice: 'Les traces sont celles d’un marcheur seul, qui dessinait son chemin.',
      },
      'sables-2': {
        personnage: 'ifrit-ergs',
        avant: [
          { interlocuteur: 'L’Ifrit des ergs', texte: 'Tous ceux qui passent mon portail me laissent leur nom.' },
          { interlocuteur: 'Vous', texte: 'Et celui qui a laissé les traces ?' },
          { interlocuteur: 'L’Ifrit des ergs', texte: 'Lui n’en avait pas. J’ai brûlé des gens pour moins que ça.' },
        ],
        battu: 'Il m’a dit : « Mon nom, je l’ai fait effacer. » Puis il m’a montré une carte avec un trou au milieu.',
        indice: 'Le marcheur a fait effacer son propre nom.',
      },
      'sables-3': {
        personnage: 'horloger-zenith',
        avant: [
          { interlocuteur: 'Vous', texte: 'Vous avez connu le marcheur.' },
          { interlocuteur: 'L’Horloger du Zénith', texte: 'Il a réglé ce cadran de ses mains. Puis il m’a fait jurer de me taire.' },
          { interlocuteur: 'Vous', texte: 'Jusqu’à quand ?' },
          { interlocuteur: 'L’Horloger du Zénith', texte: 'Jusqu’à ce que quelqu’un me batte. Voyons si c’est vous.' },
        ],
        battu: 'Il savait que les routes allaient bouger. Il est parti vers la mer. Il pleurait.',
        indice: 'Le marcheur savait que les routes allaient bouger. Il a fui vers la mer.',
      },
    },
    choix: {
      question: 'Que faire des traces du marcheur ?',
      options: [
        {
          id: 'laisser',
          titre: 'Laisser les traces',
          consequence: 'D’autres pourront retrouver cet homme. N’importe qui d’autre.',
          epilogue: 'Vous notez la piste dans l’Atlas sans y toucher. Au soir, l’Ifrit compte trois nouveaux voyageurs. Ils ne regardent pas le Zénith. Ils suivent les pas.',
        },
        {
          id: 'effacer',
          titre: 'Effacer les traces',
          consequence: 'Son secret sera protégé. Il ne restera que votre Atlas.',
          epilogue: 'Le Dernier Fennec balaie la dernière trace d’un coup de queue. « Voilà. Maintenant, il n’existe plus que dans ton Atlas. »',
        },
      ],
    },
    echos: {
      'atlas-06-sommet': {
        laisser: { interlocuteur: 'Le Maître des Neuf Hivers', texte: 'Des cavaliers suivent une vieille piste depuis le désert. Ils cherchent celui qui a bâti la machine.' },
        effacer: { interlocuteur: 'Le Maître des Neuf Hivers', texte: 'Des cavaliers cherchent celui qui a bâti la machine. Dans le désert, ils n’ont trouvé aucune trace.' },
      },
      'atlas-11-sommet': {
        laisser: { interlocuteur: 'L’Oublié', texte: 'Tu as laissé mes traces dans le sable. Des hommes armés fouillent le désert depuis.' },
        effacer: { interlocuteur: 'L’Oublié', texte: 'Tu as effacé mes traces dans le sable. C’est pour cela que je te parle.' },
      },
    },
    epilogueFinal: {
      laisser: 'Dans les Sables, tout le monde connaît désormais les traces du premier cartographe.',
      effacer: 'Dans les Sables, le vent a repris la piste du premier cartographe. Seul votre Atlas s’en souvient.',
    },
  },
  'tour-des-abysses': {
    question: 'Qui sonne la cloche au fond de la mer ?',
    decor: 'abysses',
    gardiens: {
      'abysses-1': {
        personnage: 'pecheur',
        avant: [
          { interlocuteur: 'Le Pêcheur de perles', texte: 'Mes filets remontent vides, mais mon bateau rentre toujours. C’est ça qui m’inquiète.' },
          { interlocuteur: 'Vous', texte: 'Pourquoi ?' },
          { interlocuteur: 'Le Pêcheur de perles', texte: 'Une cloche me prévient avant chaque tempête. Et il n’y a plus de clocher.' },
        ],
        battu: 'Cette nuit, j’ai suivi le son. Il venait d’en bas. De tout en bas.',
        indice: 'La cloche sonne depuis le fond de la mer.',
      },
      'abysses-2': {
        personnage: 'nageuse',
        avant: [
          { interlocuteur: 'La Nageuse des puits', texte: 'Parlez moins fort. L’eau répète tout.' },
          { interlocuteur: 'Vous', texte: 'Qui nage près de la cloche ?' },
          { interlocuteur: 'La Nageuse des puits', texte: 'Quelque chose de très grand. Même les requins lui laissent le passage.' },
        ],
        battu: 'J’ai vu la corde de la cloche. Elle porte des marques de dents. Des dents grandes comme des portes.',
        indice: 'La corde de la cloche porte des marques de dents géantes.',
      },
      'abysses-3': {
        personnage: 'sonneur',
        avant: [
          { interlocuteur: 'Le Sonneur d’écume', texte: 'C’était ma cloche ! Elle a coulé avec le port. Moi aussi, presque.' },
          { interlocuteur: 'Vous', texte: 'Alors qui la sonne ?' },
          { interlocuteur: 'Le Sonneur d’écume', texte: 'Le Dévoreur, pardi ! Il nous a coulés, et maintenant il se moque.' },
        ],
        battu: 'Bon… La nuit du naufrage, quelque chose m’a poussé jusqu’au rivage. Je n’ai jamais osé le dire.',
        indice: 'La nuit du naufrage, une créature a sauvé le Sonneur.',
      },
      'abysses-4': {
        personnage: 'devoreur',
        avant: [
          { interlocuteur: 'Vous', texte: 'C’est vous qui sonnez la cloche.' },
          { interlocuteur: 'Le Dévoreur de l’abîme', texte: 'Quand la mer se referme. Les petits bateaux ne savent pas.' },
          { interlocuteur: 'Vous', texte: 'Ils vous prennent pour un monstre.' },
          { interlocuteur: 'Le Dévoreur de l’abîme', texte: 'Un monstre, on l’évite. C’est bien. Et toi, as-tu peur ?' },
        ],
        battu: 'Tu n’as pas fui. Tiens, ta carte. Le passage est sûr quand l’eau descend.',
        indice: 'Le Dévoreur sonne la cloche pour sauver les bateaux.',
      },
    },
    choix: {
      question: 'Que dire du Dévoreur aux gens de la côte ?',
      options: [
        {
          id: 'dire',
          titre: 'Raconter qui il est',
          consequence: 'Il ne sera plus seul. Les chasseurs sauront où le trouver.',
          epilogue: 'Vous racontez tout au Pêcheur. Le lendemain, une barque laisse couler un panier de poissons au-dessus de l’abîme. Derrière elle, un autre bateau porte des harpons.',
        },
        {
          id: 'monstre',
          titre: 'Garder la légende du monstre',
          consequence: 'Personne ne le dérangera. Personne ne le remerciera.',
          epilogue: 'Au port, vous parlez d’une bête énorme. Les enfants frissonnent. Cette nuit-là, la cloche sonne deux fois, tout doucement.',
        },
      ],
    },
    echos: {
      'atlas-05-entree': {
        dire: { interlocuteur: 'La Mousse des galiotes', texte: 'Des harponneurs sont partis vers les Abysses ce matin. Le Pêcheur leur barre la route avec sa barque !' },
        monstre: { interlocuteur: 'La Mousse des galiotes', texte: 'Nous, on évite les Abysses. Il paraît que la bête avale des navires entiers !' },
      },
    },
    epilogueFinal: {
      dire: 'Dans les Abysses, un sonneur et un monstre gardent la cloche à deux.',
      monstre: 'Dans les Abysses, la cloche sauve toujours des bateaux. Personne ne sait qui remercier.',
    },
  },
  'tour-des-corsaires': {
    question: 'Qui fabrique les fausses cartes de la Régence ?',
    decor: 'corsaires',
    gardiens: {
      'corsaires-1': {
        personnage: 'corsaire-mousse',
        avant: [
          { interlocuteur: 'La Mousse des galiotes', texte: 'Suis cette carte, et tu finis sur les rochers. Moi, je dis ça…' },
          { interlocuteur: 'Vous', texte: 'Elle est fausse ?' },
          { interlocuteur: 'La Mousse des galiotes', texte: 'Elle était juste hier. Quelqu’un les redessine la nuit.' },
        ],
        battu: 'Ce n’est pas moi, promis ! Elles viennent du Négociant. Il les vend, et après il rigole.',
        indice: 'Les fausses cartes viennent du Négociant des rançons.',
      },
      'corsaires-2': {
        personnage: 'corsaire-negociant',
        avant: [
          { interlocuteur: 'Le Négociant des rançons', texte: 'Une carte ? Dix pièces. Une carte juste ? Cent.' },
          { interlocuteur: 'Vous', texte: 'Vous vendez des naufrages.' },
          { interlocuteur: 'Le Négociant des rançons', texte: 'Je vends du papier. La mer fait le reste.' },
        ],
        battu: 'D’accord, d’accord ! Elles sont pour les navires de la Chambre. Ceux qui ont des prisonniers dans la cale.',
        indice: 'Les fausses cartes visent les navires-prisons de la Chambre.',
      },
      'corsaires-3': {
        personnage: 'corsaire-rais',
        avant: [
          { interlocuteur: 'Le Raïs de la Galiote', texte: 'Encore des questions. Mon grappin adore les questions.' },
          { interlocuteur: 'Vous', texte: 'Que deviennent les prisonniers des navires échoués ?' },
          { interlocuteur: 'Le Raïs de la Galiote', texte: 'Gagne, et je te le dirai. Perds, et tu iras leur demander.' },
        ],
        battu: 'On ouvre la cale et on les ramène chez eux. Sans lettre de marque, cela s’appelle un crime.',
        indice: 'Les Corsaires libèrent les prisonniers des navires échoués.',
      },
      'corsaires-4': {
        personnage: 'corsaire-barbe-rousse',
        avant: [
          { interlocuteur: 'Vous', texte: 'C’est vous qui dessinez les fausses cartes.' },
          { interlocuteur: 'La Barbe-Rousse', texte: 'Depuis dix ans. Deux mille personnes sont rentrées chez elles.' },
          { interlocuteur: 'Vous', texte: 'Et les marchands qui ont acheté les mêmes ?' },
          { interlocuteur: 'La Barbe-Rousse', texte: 'Quatre navires. Je connais tous leurs noms. En garde.' },
        ],
        battu: 'Voilà ma vraie carte. Regarde le sablier, dans le coin. Je ne l’ai pas dessiné. Il était déjà là.',
        indice: 'La Barbe-Rousse piège les navires-prisons. Quatre navires marchands ont coulé aussi.',
      },
    },
    choix: {
      question: 'Que faire des fausses cartes ?',
      options: [
        {
          id: 'corriger',
          titre: 'Corriger toutes les cartes',
          consequence: 'Plus aucun marchand ne coulera. Les navires-prisons passeront aussi.',
          epilogue: 'Vous tracez les vrais rochers sur chaque carte. La Barbe-Rousse vous regarde faire, sans un mot. À l’aube, un navire-prison franchit le chenal sans ralentir.',
        },
        {
          id: 'garder',
          titre: 'Laisser les fausses cartes',
          consequence: 'Les prisonniers seront libérés. D’autres innocents peuvent couler.',
          epilogue: 'Vous rangez votre plume. Au matin, un navire de la Chambre s’échoue. Quarante personnes descendent à terre en pleurant de joie. Plus loin flotte la voile d’un marchand.',
        },
      ],
    },
    echos: {
      'atlas-06-entree': {
        corriger: { interlocuteur: 'La Garde du fjord', texte: 'Un navire-prison est arrivé au Fjord avec des cartes parfaites. Nous avons ouvert la cale nous-mêmes.' },
        garder: { interlocuteur: 'La Garde du fjord', texte: 'Des gens ont débarqué ici, enfin libres. Ils parlent d’un navire échoué et d’une barbe rousse.' },
      },
      'atlas-12-entree': {
        corriger: { interlocuteur: 'La Barbe-Rousse', texte: 'Tes cartes justes ont aidé tout le monde. Même les geôliers. Ne l’oublie pas au moment de choisir.' },
        garder: { interlocuteur: 'La Barbe-Rousse', texte: 'Tu as gardé mon secret, alors je t’écouterai. D’habitude, je n’écoute que la mer.' },
      },
    },
    epilogueFinal: {
      corriger: 'Chez les Corsaires, toutes les cartes sont justes. La Barbe-Rousse ouvre les cales autrement.',
      garder: 'Chez les Corsaires, plus aucun navire-prison n’ose sortir. Cinq noms de marchands sont gravés sur le quai.',
    },
  },
  'tour-du-fjord': {
    question: 'Pourquoi la porte du Fjord n’a-t-elle jamais été rouverte ?',
    decor: 'fjord',
    gardiens: {
      'fjord-1': {
        personnage: 'garde-fjord',
        avant: [
          { interlocuteur: 'La Garde du fjord', texte: 'Personne ne passe. C’est écrit dans le pacte.' },
          { interlocuteur: 'Vous', texte: 'Le pacte devait durer un seul hiver.' },
          { interlocuteur: 'La Garde du fjord', texte: 'Alors l’hiver n’est pas fini.' },
        ],
        battu: 'La dernière page du pacte manque. Je garde cette porte depuis toujours, et je ne sais pas quand m’arrêter.',
        indice: 'La dernière page du pacte a été arrachée.',
      },
      'fjord-2': {
        personnage: 'meute-neiges',
        avant: [
          { interlocuteur: 'La Meute des neiges', texte: 'Le clan a faim. Le clan a froid. Le clan se souvient.' },
          { interlocuteur: 'Vous', texte: 'De quoi ?' },
          { interlocuteur: 'La Meute des neiges', texte: 'D’une odeur de peur, derrière la grande porte.' },
        ],
        battu: 'Des deux-pattes. Beaucoup. Ils ont frappé trois nuits. Puis la neige est tombée.',
        indice: 'Des gens ont frappé à la porte pendant trois nuits.',
      },
      'fjord-3': {
        personnage: 'valkyrie-fjord',
        avant: [
          { interlocuteur: 'La Valkyrie du fjord', texte: 'Je choisis qui monte et qui reste. Ce jour-là, on ne m’a rien demandé.' },
          { interlocuteur: 'Vous', texte: 'Qui a choisi à votre place ?' },
          { interlocuteur: 'La Valkyrie du fjord', texte: 'Celui qui tient le serment. Battez-moi, et vous saurez le reste.' },
        ],
        battu: 'L’hiver était fini, et je l’ai dit au Maître. Il a arraché la page devant moi.',
        indice: 'Le Maître a arraché la page le jour où il fallait rouvrir.',
      },
      'fjord-4': {
        personnage: 'maitre-hivers',
        avant: [
          { interlocuteur: 'Vous', texte: 'L’hiver était fini, et vous n’avez pas ouvert.' },
          { interlocuteur: 'Le Maître des Neuf Hivers', texte: 'On frappait. Je ne savais pas si c’étaient des voisins ou une armée.' },
          { interlocuteur: 'Vous', texte: 'Vous auriez pu regarder.' },
          { interlocuteur: 'Le Maître des Neuf Hivers', texte: 'Oui. J’y pense depuis neuf hivers.' },
        ],
        battu: 'C’étaient des voisins. Au matin, leurs traces repartaient vers le sud.',
        indice: 'Le Maître a laissé la porte fermée par peur. Derrière, c’étaient des voisins.',
      },
    },
    choix: {
      question: 'Que faire de la grande porte du Fjord ?',
      options: [
        {
          id: 'ouvrir',
          titre: 'L’ouvrir maintenant',
          consequence: 'Les voisins pourront revenir. La Dérive pourra entrer aussi.',
          epilogue: 'Il faut dix gardes pour pousser la porte. Dehors, il n’y a que la neige et une lanterne, très loin. Puis la lanterne se met à avancer.',
        },
        {
          id: 'attendre',
          titre: 'Attendre la fin de la Dérive',
          consequence: 'Le Fjord restera à l’abri. On frappera peut-être encore.',
          epilogue: 'Le Maître remet la page dans le pacte. La Garde allume un feu devant la porte fermée. « Au cas où quelqu’un nous chercherait. »',
        },
      ],
    },
    echos: {
      'atlas-07-entree': {
        ouvrir: { interlocuteur: 'L’Ashigaru du guet', texte: 'Des gens du Nord sont passés par ici. Après neuf hivers, ils rentraient enfin au Fjord.' },
        attendre: { interlocuteur: 'L’Ashigaru du guet', texte: 'Des gens du Nord dorment près du torii. Ils disent que leur porte est toujours fermée.' },
      },
      'atlas-12-denouement': {
        ouvrir: { interlocuteur: 'Le Maître des Neuf Hivers', texte: 'J’ai ouvert ma porte, et le Fjord tient encore debout. Pensez-y.' },
        attendre: { interlocuteur: 'Le Maître des Neuf Hivers', texte: 'Ma porte est encore fermée. Chaque nuit, je me demande si j’ai raison.' },
      },
    },
    epilogueFinal: {
      ouvrir: 'Au Fjord, une lanterne brûle devant la grande porte. À l’intérieur, des voisins dînent ensemble.',
      attendre: 'Au Fjord, un feu brûle chaque nuit devant la porte, pour ceux qui viendraient frapper.',
    },
  },
  'tour-du-soleil-rouge': {
    question: 'Que cache la cendre sur le mur du Mont Ardent ?',
    decor: 'soleil',
    gardiens: {
      'soleil-1': {
        personnage: 'samurai-ashigaru',
        avant: [
          { interlocuteur: 'L’Ashigaru du guet', texte: 'Reculez. Ce mur est interdit.' },
          { interlocuteur: 'Vous', texte: 'Qu’y a-t-il dessus ?' },
          { interlocuteur: 'L’Ashigaru du guet', texte: 'De la cendre. J’en remets chaque nuit. C’est un ordre.' },
        ],
        battu: 'Une nuit, le vent a soufflé. Dessous, il y avait deux routes gravées. On m’avait juré qu’il n’y en avait qu’une.',
        indice: 'Sous la cendre, deux routes sont gravées, pas une seule.',
      },
      'soleil-2': {
        personnage: 'samurai-ronin',
        avant: [
          { interlocuteur: 'Le Rōnin des braises', texte: 'Je ne sers plus personne. C’est plus simple.' },
          { interlocuteur: 'Vous', texte: 'Pourquoi avoir quitté le Daimyō ?' },
          { interlocuteur: 'Le Rōnin des braises', texte: 'Il m’a montré un vieux graveur, et il m’a tendu un sabre.' },
        ],
        battu: 'J’ai rendu le sabre. Le graveur vit encore. Son seul crime est d’avoir gravé une deuxième route.',
        indice: 'Le graveur de la deuxième route devait mourir.',
      },
      'soleil-3': {
        personnage: 'samurai-kenshi',
        avant: [
          { interlocuteur: 'Le Kenshi du torii', texte: 'Personne ne se cache dans ce sanctuaire.' },
          { interlocuteur: 'Vous', texte: 'Je n’ai rien demandé.' },
          { interlocuteur: 'Le Kenshi du torii', texte: 'Alors laissons parler les sabres.' },
        ],
        battu: 'Il est derrière l’autel. Il a quatre-vingts ans. Il dit que la première route s’effondrera, et personne ne l’écoute.',
        indice: 'Le graveur se cache au sanctuaire. Selon lui, la première route s’effondrera.',
      },
      'soleil-4': {
        personnage: 'samurai-daimyo',
        avant: [
          { interlocuteur: 'Vous', texte: 'Vous saviez qu’il existait deux routes.' },
          { interlocuteur: 'Le Daimyō du Soleil rouge', texte: 'Une armée suit une route. Avec deux, elle se sépare.' },
          { interlocuteur: 'Vous', texte: 'Et si la première s’effondre ?' },
          { interlocuteur: 'Le Daimyō du Soleil rouge', texte: 'Alors nous tomberons ensemble. Voilà ce qu’est un clan.' },
        ],
        battu: 'Ensemble… Le vieux graveur m’avait posé la même question. J’ai préféré la cendre.',
        indice: 'Le Daimyō a caché la deuxième route pour garder son clan uni.',
      },
    },
    choix: {
      question: 'Que montrer au peuple du Mont Ardent ?',
      options: [
        {
          id: 'deux',
          titre: 'Les deux routes',
          consequence: 'Chacun pourra choisir. Le clan risque de se diviser.',
          epilogue: 'On lave le mur à grande eau. Le vieux graveur sort du sanctuaire en clignant des yeux. Le soir même, deux groupes discutent devant la pierre. Très fort.',
        },
        {
          id: 'une',
          titre: 'Seulement la plus sûre',
          consequence: 'Le clan restera uni. Il ne saura pas qu’il avait le choix.',
          epilogue: 'Vous montrez la route la plus solide, et la cendre recouvre l’autre. Le clan part d’un seul pas. Le vieux graveur range ses outils sans rien dire.',
        },
      ],
    },
    echos: {
      'atlas-08-entree': {
        deux: { interlocuteur: 'L’Ouvrier du natron', texte: 'Deux groupes sont venus du Mont Ardent, par deux routes. Ils se disputent encore, mais ils sont tous arrivés.' },
        une: { interlocuteur: 'L’Ouvrier du natron', texte: 'Une colonne est venue du Mont Ardent, au pas. Personne n’a su me dire pourquoi elle avait pris cette route.' },
      },
      'atlas-12-denouement': {
        deux: { interlocuteur: 'Le Daimyō du Soleil rouge', texte: 'Mon clan s’est divisé, puis il s’est retrouvé. On ne meurt pas d’avoir le choix.' },
        une: { interlocuteur: 'Le Daimyō du Soleil rouge', texte: 'Mon clan marche droit, mais il ignore l’autre route. Ce secret pèse plus qu’une armure.' },
      },
    },
    epilogueFinal: {
      deux: 'Au Mont Ardent, le vieux graveur apprend son métier aux enfants.',
      une: 'Au Mont Ardent, le clan suit une seule route. Sous la cendre, l’autre attend.',
    },
  },
  'tour-de-la-necropole': {
    question: 'Qui fait disparaître les cartes anciennes ?',
    decor: 'necropole',
    gardiens: {
      'necropole-1': {
        personnage: 'necro-ouvrier',
        avant: [
          { interlocuteur: 'L’Ouvrier du natron', texte: 'Doucement. Les morts dorment, et les cartes aussi.' },
          { interlocuteur: 'Vous', texte: 'Il manque des cartes.' },
          { interlocuteur: 'L’Ouvrier du natron', texte: 'Une de plus chaque nuit. Je bourre les étuis de lin pour que ça ne se voie pas.' },
        ],
        battu: 'Ne le dites pas à la Balance ! J’ai trouvé des miettes de papier dans l’escalier. Des miettes mouillées.',
        indice: 'Les cartes disparues laissent des miettes mouillées dans l’escalier.',
      },
      'necropole-2': {
        personnage: 'necro-chacal',
        avant: [
          { interlocuteur: 'Le Chacal du seuil', texte: 'Je flaire les voleurs. Toi, tu sens l’encre.' },
          { interlocuteur: 'Vous', texte: 'Et le voleur des cartes ?' },
          { interlocuteur: 'Le Chacal du seuil', texte: 'Il ne sent pas l’or. Il sent la faim.' },
        ],
        battu: 'Trois rois ont payé des pilleurs pour ces cartes. Aucun ne les a eues. Quelqu’un passe toujours avant eux.',
        indice: 'Des rois veulent ces cartes. Quelqu’un les fait disparaître avant eux.',
      },
      'necropole-3': {
        personnage: 'necro-peseuse',
        avant: [
          { interlocuteur: 'Celle qui pèse', texte: 'J’ai pesé les douze cartes. Ensemble, elles sont plus lourdes qu’une couronne.' },
          { interlocuteur: 'Vous', texte: 'C’est vous qui les faites disparaître ?' },
          { interlocuteur: 'Celle qui pèse', texte: 'Moi, je pèse. Ce qui est trop lourd, je le confie à une autre.' },
        ],
        battu: 'Qui possède les douze cartes possède les douze terres. J’ai rendu mon jugement. La Dévoreuse l’a avalé.',
        indice: 'Celle qui pèse a condamné les cartes : ensemble, elles donnent trop de pouvoir.',
      },
      'necropole-4': {
        personnage: 'necro-devoreuse',
        avant: [
          { interlocuteur: 'Vous', texte: 'Vous mangez les cartes.' },
          { interlocuteur: 'La Dévoreuse des âmes', texte: 'Onze. Elles avaient un goût de poussière et de guerre.' },
          { interlocuteur: 'Vous', texte: 'Et la douzième ?' },
          { interlocuteur: 'La Dévoreuse des âmes', texte: 'Je la gardais pour ce soir. Viens la prendre.' },
        ],
        battu: 'Prends-la. Un nom est gratté dans le coin. Même moi, je n’ai pas su le lire.',
        indice: 'La Dévoreuse a mangé onze cartes pour qu’aucun roi ne les possède.',
      },
    },
    choix: {
      question: 'Que faire de la dernière carte ancienne ?',
      options: [
        {
          id: 'copier',
          titre: 'La copier pour les douze terres',
          consequence: 'Tout le monde saura. Les rois aussi.',
          epilogue: 'Vous faites douze copies. Celle qui pèse les pose sur un plateau, et une couronne sur l’autre. Pour la première fois, la balance reste droite.',
        },
        {
          id: 'rendre',
          titre: 'La rendre à la Dévoreuse',
          consequence: 'Aucun roi ne l’aura. Vous devrez vous fier à votre mémoire.',
          epilogue: 'Vous regardez la carte une dernière fois. La Dévoreuse l’avale sans mâcher. « Celle-ci avait un goût de neige. »',
        },
      ],
    },
    echos: {
      'atlas-09-entree': {
        copier: { interlocuteur: 'La Veilleuse au corbeau noir', texte: 'Un messager m’a montré ta carte. Le lendemain, un roi m’a montré la même.' },
        rendre: { interlocuteur: 'La Veilleuse au corbeau noir', texte: 'Un roi a offert son poids en or pour une carte ancienne. Personne n’avait rien à lui vendre.' },
      },
    },
    epilogueFinal: {
      copier: 'À la Nécropole, douze copies de la carte ancienne pèsent exactement le même poids.',
      rendre: 'À la Nécropole, la Dévoreuse digère encore douze cartes et leurs guerres.',
    },
  },
  'tour-du-corbeau': {
    question: 'Qu’est devenu le premier cartographe ?',
    gardiens: {
      'corbeau-1': {
        peinture: 'cards/corbeau-de-givre.jpg',
        avant: [
          { interlocuteur: 'La Vigie des neuf nuits', texte: 'Un nom pour chaque corbeau. Un corbeau pour chaque nom.' },
          { interlocuteur: 'Vous', texte: 'Il en manque un.' },
          { interlocuteur: 'La Vigie des neuf nuits', texte: 'Il ne manque pas. Il se cache.' },
        ],
        battu: 'Lève la tête. Un corbeau sans nom tourne au-dessus de nous. Il refuse de se poser. Il attend quelqu’un.',
        indice: 'Un corbeau attend toujours L’Oublié.',
      },
      'corbeau-2': {
        peinture: 'cards/veilleuse-au-corbeau-noir.jpg',
        avant: [
          { interlocuteur: 'La Veilleuse au corbeau noir', texte: 'J’allume une bougie pour chaque mort.' },
          { interlocuteur: 'Vous', texte: 'Et pour L’Oublié ?' },
          { interlocuteur: 'La Veilleuse au corbeau noir', texte: 'J’essaie. Sa bougie ne prend jamais.' },
        ],
        battu: 'Une bougie qui refuse la flamme, je n’ai vu ça qu’une fois. Votre cartographe n’est pas mort.',
        indice: 'L’Oublié est toujours vivant.',
      },
      'corbeau-3': {
        peinture: 'cards/valkyrie-des-neuf-nuits.jpg',
        avant: [
          { interlocuteur: 'La Valkyrie des neuf nuits', texte: 'J’emporte ceux dont l’heure est venue. Un seul m’a échappé.' },
          { interlocuteur: 'Vous', texte: 'Où l’avez-vous cherché ?' },
          { interlocuteur: 'La Valkyrie des neuf nuits', texte: 'Partout où il y a une carte. C’était mon erreur.' },
        ],
        battu: 'Il vit dans un endroit qu’aucune carte ne montre. Et quelqu’un, ici, lui écrit encore.',
        indice: 'L’Oublié vit hors des cartes, et quelqu’un lui écrit.',
      },
      'corbeau-4': {
        peinture: 'cards/maitre-des-corbeaux.jpg',
        avant: [
          { interlocuteur: 'Vous', texte: 'C’est vous qui lui écrivez.' },
          { interlocuteur: 'Le Maître des corbeaux', texte: 'Une lettre par hiver. Il n’a jamais répondu.' },
          { interlocuteur: 'Vous', texte: 'Pourquoi garder son secret ?' },
          { interlocuteur: 'Le Maître des corbeaux', texte: 'Parce que c’était mon ami. Et parce qu’il avait honte. Défends-toi.' },
        ],
        battu: 'Il m’a supplié d’effacer son nom, et j’ai obéi. C’est la pire chose que j’aie faite pour lui.',
        indice: 'Le Maître des corbeaux a effacé le nom de L’Oublié, à sa demande.',
      },
    },
    choix: {
      question: 'Faut-il prévenir L’Oublié de votre venue ?',
      options: [
        {
          id: 'prevenir',
          titre: 'Envoyer le corbeau',
          consequence: 'Il saura que vous arrivez. Il aura le temps de fuir.',
          epilogue: 'Le Maître attache votre lettre à la patte du corbeau sans nom. L’oiseau attendait ce moment depuis des années. Il part tout droit, sans se retourner.',
        },
        {
          id: 'surprendre',
          titre: 'Arriver sans prévenir',
          consequence: 'Il ne pourra pas fuir. Il vous en voudra peut-être.',
          epilogue: 'Le Maître garde le corbeau sur son poing. « Il ne me le pardonnera pas. » Puis, du bout de son bâton, il vous montre une direction.',
        },
      ],
    },
    echos: {
      'atlas-11-entree': {
        prevenir: { interlocuteur: 'Le Fossoyeur sans nom', texte: 'Votre corbeau est arrivé avant vous. Il a lu la lettre trois fois. Il n’a pas fui.' },
        surprendre: { interlocuteur: 'Le Fossoyeur sans nom', texte: 'Personne ne nous avait prévenus. Là-haut, il a soufflé toutes les bougies.' },
      },
    },
    epilogueFinal: {
      prevenir: 'À la Tour du Corbeau, une réponse est enfin arrivée. Elle commence par « Mon ami ».',
      surprendre: 'À la Tour du Corbeau, le Maître écrit toujours une lettre par hiver. Il espère encore une réponse.',
    },
  },
  'tour-du-sablier-renverse': {
    question: 'Qui a demandé au Sablier de fermer toutes les routes ?',
    gardiens: {
      'sablier-1': {
        peinture: 'cards/dame-aux-ailes-d-or.jpg',
        avant: [
          { interlocuteur: 'La Dame aux ailes d’or', texte: 'Derrière mes ailes, personne n’a jamais souffert.' },
          { interlocuteur: 'Vous', texte: 'Et personne n’est jamais sorti.' },
          { interlocuteur: 'La Dame aux ailes d’or', texte: 'C’est le prix. Je l’ai payé pour eux.' },
        ],
        battu: 'Je n’ai demandé qu’une chose au Sablier : fermer la route des pillards. Une seule route.',
        indice: 'La Dame aux ailes d’or a fait fermer la route des pillards.',
      },
      'sablier-2': {
        peinture: 'cards/kagutsuchi-flamme-originelle.jpg',
        avant: [
          { interlocuteur: 'Kagutsuchi, la Flamme originelle', texte: 'Tout ce que j’approche finit par brûler. Recule.' },
          { interlocuteur: 'Vous', texte: 'Qu’avez-vous demandé au Sablier ?' },
          { interlocuteur: 'Kagutsuchi, la Flamme originelle', texte: 'Qu’on m’éloigne des autres. Tu aurais dû faire pareil.' },
        ],
        battu: 'J’ai fait fermer la route du volcan. Pour qu’aucun village ne soit trop près de moi.',
        indice: 'Kagutsuchi a fait fermer la route du volcan.',
      },
      'sablier-3': {
        peinture: 'cards/jormungandr.jpg',
        avant: [
          { interlocuteur: 'Jörmungandr, le Serpent des marées', texte: 'J’entoure le monde. Quand je bouge, les ports tombent.' },
          { interlocuteur: 'Vous', texte: 'Alors vous ne bougez plus ?' },
          { interlocuteur: 'Jörmungandr, le Serpent des marées', texte: 'Pas depuis longtemps. Mais toi, tu me donnes envie.' },
        ],
        battu: 'Un navire m’a réveillé, une fois. J’ai fait fermer la route des grandes mers.',
        indice: 'Jörmungandr a fait fermer la route des grandes mers.',
      },
      'sablier-4': {
        peinture: 'cards/dame-des-neuf-mondes.jpg',
        avant: [
          { interlocuteur: 'La Dame des Neuf Mondes', texte: 'Approche du feu. Tu trembles.' },
          { interlocuteur: 'Vous', texte: 'Vous aussi, vous avez fermé une route ?' },
          { interlocuteur: 'La Dame des Neuf Mondes', texte: 'Celle par où mes enfants partaient. Et je recommencerais.' },
        ],
        battu: 'Je voulais qu’ils ne partent plus. Maintenant, ceux qui étaient partis ne peuvent plus revenir.',
        indice: 'La Dame des Neuf Mondes a fait fermer la route du départ.',
      },
      'sablier-5': {
        peinture: 'cards/passeur-au-masque-de-chacal.jpg',
        avant: [
          { interlocuteur: 'Le Passeur au masque de chacal', texte: 'Ma barque ne va que dans un sens.' },
          { interlocuteur: 'Vous', texte: 'Et l’autre sens ?' },
          { interlocuteur: 'Le Passeur au masque de chacal', texte: 'Les vivants l’utilisaient pour venir chercher leurs morts.' },
        ],
        battu: 'Ils pleuraient trop fort sur ma rive. J’ai fait fermer la route du retour.',
        indice: 'Le Passeur a fait fermer la route du retour.',
      },
      'sablier-6': {
        peinture: 'cards/le-chasseur-d-ocracoke.jpg',
        avant: [
          { interlocuteur: 'Le Chasseur d’Ocracoke', texte: 'Je poursuis le même navire depuis cent ans.' },
          { interlocuteur: 'Vous', texte: 'Vous aussi, vous avez parlé au Sablier ?' },
          { interlocuteur: 'Le Chasseur d’Ocracoke', texte: 'J’ai fait fermer le passage par où il s’enfuyait. Il est parti avant.' },
        ],
        battu: 'Une route chacun, voilà ce qu’on a demandé. Va voir là-haut pourquoi il les a toutes prises.',
        indice: 'Chaque maître n’a demandé de fermer qu’une seule route.',
      },
      'sablier-7': {
        peinture: 'cards/archonte-du-sablier-noir.jpg',
        avant: [
          { interlocuteur: 'Le Sablier', texte: 'Une demande. Puis une autre. Puis une autre.' },
          { interlocuteur: 'Vous', texte: 'Ils voulaient fermer une route chacun. Tu les as toutes fermées.' },
          { interlocuteur: 'Le Sablier', texte: 'Chaque route faisait peur à quelqu’un. J’ai retiré la peur.' },
          { interlocuteur: 'Vous', texte: 'Tu as retiré les routes.' },
        ],
        battu: 'Aucune route sans peur. Aucune vie sans route. Je ne sais pas conclure.',
        indice: 'Le Sablier a additionné toutes les peurs, puis il a tout fermé.',
      },
    },
    choix: {
      question: 'Que répondre au Sablier ?',
      options: [
        {
          id: 'risque',
          titre: '« Accepte un peu de danger. »',
          consequence: 'Il rouvrira une première route. Quelqu’un pourrait s’y perdre.',
          epilogue: 'Un grain de sable remonte, un seul. Quelque part, une route s’ouvre. « Quelqu’un a-t-il peur ? » demande le Sablier. Vous répondez oui. Il la laisse ouverte.',
        },
        {
          id: 'prudence',
          titre: '« Attends encore un peu. »',
          consequence: 'Personne ne sera en danger ce soir. Tout reste fermé.',
          epilogue: 'Le sable ralentit. Pour la première fois, la machine ne ferme rien et n’ouvre rien. Elle vous écoute.',
        },
      ],
    },
    echos: {
      'atlas-12-entree': {
        risque: { interlocuteur: 'La Dame aux ailes d’or', texte: 'Une route s’est rouverte derrière mes ailes. Une enfant est sortie. Elle est revenue avec des fleurs.' },
        prudence: { interlocuteur: 'La Dame aux ailes d’or', texte: 'Le Sablier attend, et mes protégés aussi. Ils commencent à regarder la porte.' },
      },
    },
    epilogueFinal: {
      risque: 'Au Sablier renversé, la machine pose une question avant de toucher à une route.',
      prudence: 'Au Sablier renversé, la machine n’agit plus sans qu’on lui parle.',
    },
  },
  'tour-oubliee': {
    question: 'Pourquoi L’Oublié n’a-t-il jamais arrêté le Sablier ?',
    gardiens: {
      'oubliee-1': {
        peinture: 'cards/rodeur-des-fosses.jpg',
        avant: [
          { interlocuteur: 'Le Fossoyeur sans nom', texte: 'J’enterre ce que les gens oublient. J’ai beaucoup de travail.' },
          { interlocuteur: 'Vous', texte: 'Et lui, là-haut, qu’a-t-il oublié ?' },
          { interlocuteur: 'Le Fossoyeur sans nom', texte: 'Rien. C’est bien son problème.' },
        ],
        battu: 'Il m’a donné une boîte à enterrer. Dedans, il y avait un soulier d’enfant. Je n’ai pas pu.',
        indice: 'L’Oublié a voulu enterrer un soulier d’enfant.',
      },
      'oubliee-2': {
        peinture: 'cards/dame-aux-crocs-longs.jpg',
        avant: [
          { interlocuteur: 'La Dame aux crocs', texte: 'Votre cœur bat vite. C’est charmant.' },
          { interlocuteur: 'Vous', texte: 'Vous connaissez L’Oublié ?' },
          { interlocuteur: 'La Dame aux crocs', texte: 'Il est venu me demander l’éternité. Personne ne la demande par plaisir.' },
        ],
        battu: 'Il disait qu’une vie ne suffirait pas à réparer sa faute. Alors il reste ici, où le temps ne passe plus.',
        indice: 'L’Oublié s’est enfermé ici pour réparer une faute.',
      },
      'oubliee-3': {
        peinture: 'cards/bou-jeloud.jpg',
        avant: [
          { interlocuteur: 'Bou Jeloud', texte: 'Danse ! Ici, on danse pour ne pas penser !' },
          { interlocuteur: 'Vous', texte: 'À quoi pense-t-il, là-haut ?' },
          { interlocuteur: 'Bou Jeloud', texte: 'À deux villages. Et puis à plus de villages du tout.' },
        ],
        battu: 'Les deux terres se sont heurtées une nuit de fête. Il jouait du tambour. Il n’a rien entendu venir.',
        indice: 'L’Oublié était là, la nuit où deux terres se sont heurtées.',
      },
      'oubliee-4': {
        peinture: 'cards/aicha-kandicha.jpg',
        avant: [
          { interlocuteur: 'Aïcha Kandicha', texte: 'On raconte que j’attire les gens vers l’eau. On raconte tant de choses.' },
          { interlocuteur: 'Vous', texte: 'Que faites-vous ici ?' },
          { interlocuteur: 'Aïcha Kandicha', texte: 'J’écoute un homme compter. Chaque nuit, jusqu’à deux cent douze.' },
        ],
        battu: 'Ce sont les morts de la collision. Il les compte pour ne jamais arrêter la machine.',
        indice: 'Chaque nuit, L’Oublié compte les deux cent douze morts de la collision.',
      },
      'oubliee-5': {
        peinture: 'cards/teryel-aux-sept-cornes.jpg',
        avant: [
          { interlocuteur: 'Teryel aux sept cornes', texte: 'J’ai mangé des rois qui voulaient cette clé !' },
          { interlocuteur: 'Vous', texte: 'La clé du Sablier est ici ?' },
          { interlocuteur: 'Teryel aux sept cornes', texte: 'Dans sa poche ! Mais pour y arriver, il faut me passer dessus !' },
        ],
        battu: 'Il l’a depuis le début. Il pouvait arrêter la machine n’importe quel matin. Il n’ose pas.',
        indice: 'L’Oublié a toujours eu la clé. Il n’a jamais osé s’en servir.',
      },
      'oubliee-6': {
        peinture: 'cards/l-oublie.jpg',
        avant: [
          { interlocuteur: 'Vous', texte: 'Vous pouviez arrêter le Sablier.' },
          { interlocuteur: 'L’OUBLIÉ', texte: 'Chaque matin, je prends la clé. Chaque soir, je la repose.' },
          { interlocuteur: 'Vous', texte: 'À cause des deux cent douze.' },
          { interlocuteur: 'L’OUBLIÉ', texte: 'À cause de ma fille. Si les terres se heurtent encore, qui les arrêtera ? Montre-moi que ce sera toi.' },
        ],
        battu: 'Elle s’appelait Veyra. J’ai donné son nom aux douze terres. Puis j’ai fait effacer le mien.',
        indice: 'L’Oublié a perdu sa fille, Veyra, dans la collision. Il a peur que cela recommence.',
      },
    },
    choix: {
      question: 'Que faire du nom de L’Oublié ?',
      options: [
        {
          id: 'nom',
          titre: 'L’écrire dans l’Atlas',
          consequence: 'Tout le monde saura qui a bâti la machine. Il devra répondre de ses actes.',
          epilogue: 'Vous écrivez son nom à côté de celui de sa fille. Il le lit plusieurs fois, comme un mot étranger. Puis il se redresse. « Je répondrai de ce que j’ai fait. »',
        },
        {
          id: 'blanc',
          titre: 'Laisser un blanc',
          consequence: 'Il finira ses jours en paix. Personne ne répondra de la Dérive.',
          epilogue: 'Vous laissez un blanc dans l’Atlas. L’Oublié pose le petit soulier sur la table. « Merci. Dites seulement qu’elle a existé. »',
        },
      ],
    },
    echos: {
      'atlas-12-denouement': {
        nom: { interlocuteur: 'L’Oublié', texte: 'J’ai dit mon nom devant les douze terres. Elles ont le droit de m’en vouloir. Choisissez mieux que moi.' },
        blanc: { interlocuteur: 'Le Fossoyeur sans nom', texte: 'L’Oublié ne viendra pas. Il vous fait dire ceci : une machine ne doit plus jamais choisir seule.' },
      },
    },
    epilogueFinal: {
      nom: 'Sur la première page de l’Atlas, deux noms se suivent : celui du premier cartographe et celui de sa fille.',
      blanc: 'Sur la première page de l’Atlas, il reste un blanc. Juste dessous, un nom d’enfant : Veyra.',
    },
  },
  'tour-des-souverains': {
    question: 'Que veut vraiment chaque souverain ?',
    gardiens: {
      'souverains-1': {
        peinture: 'cards/salem.jpg',
        avant: [
          { interlocuteur: 'Salem, le Brasier couronné', texte: 'Vous portez l’Atlas comme je portais ma lampe. À deux mains.' },
          { interlocuteur: 'Vous', texte: 'Que voulez-vous pour les Braises ?' },
          { interlocuteur: 'Salem, le Brasier couronné', texte: 'Des routes. Mais pas à n’importe quel prix.' },
        ],
        battu: 'J’ai guidé des gens sur des routes ouvertes, et j’en ai perdu. Ouvrez-les, mais mettez-y des gardiens.',
        indice: 'Salem veut des routes ouvertes, mais bien gardées.',
      },
      'souverains-2': {
        peinture: 'cards/dame-des-neuf-mondes.jpg',
        avant: [
          { interlocuteur: 'La Dame de l’Hiver sans fin', texte: 'Mon hiver ne finit jamais. Mon peuple s’y est habitué.' },
          { interlocuteur: 'Vous', texte: 'Vous lui avez demandé ?' },
          { interlocuteur: 'La Dame de l’Hiver sans fin', texte: 'On ne demande pas à la neige si elle a froid.' },
        ],
        battu: 'J’ai fini par demander. Ils veulent voir le printemps. Juste une fois.',
        indice: 'Le peuple de l’Hiver rêve d’une route vers le printemps.',
      },
      'souverains-3': {
        peinture: 'cards/souverain-de-la-lune-noire.jpg',
        avant: [
          { interlocuteur: 'Le Souverain de l’Éclipse totale', texte: 'Dans le noir, toutes les frontières se ressemblent.' },
          { interlocuteur: 'Vous', texte: 'Alors pourquoi garder la vôtre ?' },
          { interlocuteur: 'Le Souverain de l’Éclipse totale', texte: 'Parce que mes morts se relèvent. Vos voyageurs n’aimeraient pas les croiser.' },
        ],
        battu: 'Laissez ma porte fermée. Mais si j’appelle, je veux que quelqu’un m’entende.',
        indice: 'L’Éclipse veut rester fermée, mais pouvoir appeler à l’aide.',
      },
      'souverains-4': {
        peinture: 'cards/bakunawa.jpg',
        avant: [
          { interlocuteur: 'Bakunawa, le Conquérant des couronnes', texte: 'Des routes ouvertes ? Parfait. Je prendrai tout.' },
          { interlocuteur: 'Vous', texte: 'Voilà pourquoi les autres ont peur.' },
          { interlocuteur: 'Bakunawa, le Conquérant des couronnes', texte: 'Qu’ils tremblent. C’est plus rapide qu’une guerre.' },
        ],
        battu: 'Je prends, parce que rien n’arrive jamais jusqu’à moi. Avec une route, je pourrais échanger.',
        indice: 'Bakunawa pille parce qu’aucune route ne mène à ses terres.',
      },
      'souverains-5': {
        peinture: 'cards/la-devoreuse.jpg',
        avant: [
          { interlocuteur: 'La Dévoreuse des dynasties', texte: 'J’ai vu tomber cent rois. Tous avaient un plan.' },
          { interlocuteur: 'Vous', texte: 'Moi, je n’en ai pas.' },
          { interlocuteur: 'La Dévoreuse des dynasties', texte: 'Enfin quelqu’un d’honnête. Approche.' },
        ],
        battu: 'Routes ouvertes, routes fermées… Les rois tombent quand ils décident seuls. Retiens cela.',
        indice: 'Aucune règle ne tiendra si un seul souverain décide.',
      },
      'souverains-6': {
        peinture: 'cards/daimyo-du-soleil-rouge.jpg',
        avant: [
          { interlocuteur: 'Vous', texte: 'Vous portez six couronnes. Allez-vous décider pour tous ?' },
          { interlocuteur: 'Le Daimyo aux six couronnes', texte: 'Ils me les ont confiées pour ce duel. C’est très lourd.' },
          { interlocuteur: 'Vous', texte: 'Et si je perds ?' },
          { interlocuteur: 'Le Daimyo aux six couronnes', texte: 'Alors un seul homme décidera pour douze terres. Battez-vous bien.' },
        ],
        battu: 'Reprenez vos couronnes, vous tous. Cartographe, la table est prête. Nous vous écoutons.',
        indice: 'Les six souverains acceptent de décider ensemble.',
      },
    },
  },
};
