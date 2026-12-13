# Porteurs et armes dans les préconstruits

Les cinq départs gratuits et huit des douze listes thématiques intègrent les
nouveaux porteurs. Les identifiants des decks et leurs couleurs restent stables.
Les listes tribales Samouraïs, Vikings, Vampires et Corsaires ne sont pas
remplies artificiellement de créatures hors thème.

## Répartition des dix créatures

| Créature | Départ | Listes thématiques |
| --- | --- | --- |
| Orc des cendres | Premières braises | Meute des braises, Forge du Verre Ardent, Éveil du Dragon Rouge |
| Chacal de la garde d’Amayas | Gardiens des pistes | Éclaireurs des pistes |
| Minotaure du tonnerre | Premières braises | Meute des braises |
| Gardien du croissant givré | Veille des marées, Premier hiver | Serment du Dernier Rempart |
| Loup briseur de banquise | Veille des marées | Gardiennes des citernes |
| Ours du tonnerre | Premier hiver | Gardiennes des citernes |
| Chevalier reptile du sel | Gardiens des pistes | Éclaireurs des pistes, Rite de l’Éclipse |
| Veilleur des citernes | Veille des marées | Gardiennes des citernes |
| Lionne des pistes royales | Gardiens des pistes | Éclaireurs des pistes |
| Guetteur corbeau | Veilleurs du seuil | Pesée des tombes, Rite de l’Éclipse, Serment du Dernier Rempart |

## Armes et synergies

- **Premières braises** : Orc des cendres et Armure de cendres ; le Minotaure
  apporte un finisseur Overkill.
- **Veille des marées** : Veilleurs et Bâton des citernes ; Loup anti-arme et
  Gardien du croissant givré pour contrôler les menaces.
- **Gardiens des pistes** : Chacal/Jitte, Lionne/Takouba de Tin Hinan,
  Chevalier reptile défensif et Arbalète pour les Guetteurs du beffroi.
- **Premier hiver** : Ours/Marteau du tonnerre et Gardien du croissant givré.
- **Éclaireurs des pistes** : Chacal/Jitte, Lionne et Chevalier reptile ; la
  Hache de la banquise et le Javelot restent pour leurs porteurs compatibles.
- **Gardiennes des citernes** : Veilleur/Bâton, Ours/Marteau et Loup anti-arme.
- **Rite de l’Éclipse** : Guetteur corbeau/Arbalète, Chevalier reptile/Jitte.
- **Serment du Dernier Rempart** : Gardien/Lance de la lune givrée ; la Lance
  reste aussi dans Pesée des tombes. Son identité **Neige/Ténèbres** exclut
  les départs Neige/Sable et Eau/Neige.

L’Arbalète, **Sable**, n’est pas insérée dans les listes Ténèbres/Eau ou
Neige/Ténèbres malgré son illustration de corbeau. Elle rejoint la liste des
armes auditées en Conquête : son bonus +2/+1 et son absence de raté sont
vérifiés en combat réel, avec un témoin sans arme au même tirage.

Le Minotaure Braise ne peut pas partager une liste bicolore avec le Marteau
Neige tout en conservant le Sable de Meute des braises : les associations
illustrées ne sont donc pas forcées au détriment des couleurs.

## Garanties

- 30 cartes, au moins 18 créatures/héros et au moins 10 petits corps par liste.
- Deux structures économiques par liste ; deux sites légendaires par liste
  thématique, aucun dans les départs ; structures comptées séparément.
- Six sorcelleries par départ, quatre par liste thématique.
- Matériaux d’Ascension doublés, quotas de copies et noyaux tribaux conservés.
- Quatre sources de remplacement des renforts de campagne adaptées aux
  nouvelles listes ; les 55 étages de Conquête et tous les paliers restent valides.
- Aucun deck personnel réécrit, aucune nouvelle version de reset.

## Vérifications

- `npm run check:rpg-porteurs` : **181/181 tests réussis** (dont 30 nouveaux
  contrôles des préconstruits et de l’Arbalète en Conquête).
- Départs et campagne renforcée : **17/17 tests réussis**.
- Contrôle élargi des listes : **79/81 réussis**. Les deux échecs sont
  reproduits à l’identique sur la référence avant intégration : ancien
  décompte de 12 sites au lieu de 16 et structures comptées comme sites
  légendaires. Ces assertions historiques ne sont pas assouplies ici.
- Build et `git diff --check` réussis.
