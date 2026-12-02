# Données du front (ADR 0009)

La version en ligne du front (Vercel) n'appelle pas l'IA : elle lit des fichiers JSON et des images
fournis par l'équipe data. Ce dossier donne le format attendu, avec Endro Cosmétiques en exemple.

## Les fichiers à fournir

Tout est dans `web/public/` : le front les sert tels quels, en ligne comme avec `docker compose up`.

```
data/
├── accueil.json              le chat : réponse et fiches proposées
├── prospects.json            la grille des 9 marques (1 entrée par marque)
└── prospects/
    ├── endro.json            la fiche complète d'une marque (1 fichier par marque)
    └── …                     9 fichiers au total
images/logos/<id>.png          1 logo par marque
images/prospects/
└── endro/                    1 dossier par marque, même nom que l'id
    ├── bandeau-vue.jpg
    ├── bandeau-marche.jpg
    ├── bandeau-produits.jpg
    ├── bandeau-actualites.jpg
    ├── bandeau-preparation.jpg
    ├── marche.jpg
    └── offre.jpg
```

## Règles générales

- **id** : minuscules, chiffres et tirets (`la-canopee`). Il sert de nom au fichier de la fiche et au dossier d'images.
- **Texte brut uniquement** : pas de HTML, pas de Markdown, pas de guillemets « » autour des questions
  (le front les ajoute).
- **Valeur inconnue** : `null`, jamais de chaîne vide ni de « (à renseigner) » inventé. Le front affiche lui-même
  « (à renseigner) ».
- **Dates** : format `AAAA-MM-JJ`.
- **Ne mettez pas les textes fixes de l'écran** (« Le potentiel, en un regard », « Préparer l'échange »,
  « Bonjour, », la signature…) : ils sont dans le code. Seul ce qui change d'une marque à l'autre va dans le JSON.
- Encodage **UTF-8**, accents compris. Vérifiez la validité avec `python -m json.tool fichier.json`.

## `accueil.json` (le chat)

| Champ | Contenu |
|---|---|
| `reponse` | réponse scénarisée à toute question |
| `fiches` | les 3 `id` proposés en boutons, en plus de « Voir les 9 propositions » |

Une marque proposée sans fichier de fiche affiche « Fiche en préparation ».

## `prospects.json` (la grille)

En tête du fichier : `titre`, `requete`, `filtre` et `tri`, affichés au-dessus des cartes.

| Champ | Contenu |
|---|---|
| `id` | identifiant de la marque |
| `rang` | 1 à 9, unique, dans l'ordre décroissant du score |
| `nom` | nom affiché |
| `logo` | chemin du logo |
| `score` | entier de 0 à 100 |
| `region` | ville ou région (« Bretagne ») |
| `description` | 1 phrase, 150 caractères maximum |

## `prospects/<id>.json` (la fiche)

| Bloc | Champ | Contenu | Nombre |
|---|---|---|---|
| en-tête | `nom`, `logo`, `score` | identiques à `prospects.json` | |
| | `accroche` | 1 phrase sous le nom | |
| | `etiquettes` | pastilles sous l'accroche | 2 |
| | `visuels` | 1 image de bandeau par onglet + écran « Préparer l'échange » | 5 |
| Vue d'ensemble | `indicateurs` | `libelle` + `valeur` (Secteur, Marchés indiqués, Positionnement) | 3 |
| | `resume` | 2 à 3 phrases sur la marque | |
| | `opportunite` | « Ce que cela peut ouvrir » : 1 phrase | |
| Marché et tendances | `image` | image de la colonne de droite | |
| | `tendances` | `titre`, `evolution` (ce qui évolue), `angle` (angle à explorer) | 3 |
| | `question` | `texte` (question pour le prochain échange) + `explication` | |
| Produits & positionnement | `introduction` | 1 à 2 phrases | |
| | `offre` | `image`, `titre`, `texte`, `signature` | |
| | `chiffres` | `valeur` courte (« 100% », « Cosmos ») + `libelle` | 3 |
| | `valeurs` | mots-clés de la marque | 3 |
| Actualités | `signaux` | `categorie`, `titre`, `source`, `date`, `utilite` (pourquoi c'est utile pour Givaudan), `question` | 2 |
| Préparer l'échange | `angle` | `titre` + `texte` | |
| | `message` | `objet` + `paragraphes` (sans « Bonjour » ni signature) | 3 à 5 |
| | `contact` | `role`, `pourquoi`, `nom` et `email` (`null` si inconnus) | |
| | `question` | `texte` + `objectif` | |
| | `a_confirmer` | 1 phrase | |
| Données | `statut` | `réel`, `simulé` ou `supposé` | |
| | `confiance` | `élevé`, `moyen` ou `faible` | |
| | `sources` | `titre`, `url`, `date` | 3 minimum |

Les signaux servent aussi l'encadré « À approfondir » de la Vue d'ensemble, et `preparation` sert aussi
l'encadré « Avant de prendre contact » de l'onglet Produits : ne les écrivez qu'une fois.

## Images

| Image | Format conseillé |
|---|---|
| `logos/<id>.png` | PNG à fond transparent, environ 480 px de large |
| `bandeau-*.jpg` | JPG, environ 1000 px de côté, moins de 300 Ko |
| `marche.jpg` | environ 1000 × 700 px |
| `offre.jpg` | environ 1000 × 800 px |

Les logos et visuels de vraies marques appartiennent à ces marques : le site affiche
« données simulées · visuels © leurs marques respectives, usage pédagogique ».
