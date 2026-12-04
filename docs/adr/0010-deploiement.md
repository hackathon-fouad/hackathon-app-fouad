# 0010. Déployer le front statique sur Vercel, sans API ni base ni IA en ligne

- Statut : acceptée
- Date : 2026-12-04
- Décideurs : Fouad

Complète l'[ADR 0009](0009-front-statique-en-ligne.md), qui a choisi un front statique, avec les critères, les options datées et la stratégie de déploiement.

## Contexte

L'application doit être en ligne, sur un lien public en `https://`, et répondre sans nous jusqu'au 31 décembre 2026. Les contraintes du projet :

- **Budget : 0 €.** Pas de carte bancaire d'équipe, pas de compte payant.
- **Conteneur.** Toute la stack tourne avec `docker compose up` (ADR 0002) : front nginx, API Express, PostgreSQL 17, copilote Python et Ollama.
- **API.** L'API Express n'a de sens qu'avec le copilote : ses routes relaient `POST /ask` et la prospection (ADR 0007).
- **Données.** Depuis la maquette v3, les contenus affichés (9 marques, fiches, visuels) sont des fichiers JSON et des images livrés par l'équipe data (`web/public/`, format dans `docs/donnees.md`). La table `questions` ne sert qu'à l'historique du chat réel.
- **Front.** Vite + TypeScript, sortie 100 % statique (`web/dist`).
- **Secrets.** Aucun en ligne : pas de clé d'API, la base locale utilise `app/app`.
- **IA.** Le copilote demande Ollama et `llama3.2:3b` (environ 2,3 Go avec `nomic-embed-text`). Sur processeur, une réponse prend 107 à 132 s ([#26](https://github.com/hackathon-fouad/hackathon-app-fouad/issues/26)) ; 24 à 29 s avec la puce graphique du Mac ([#27](https://github.com/hackathon-fouad/hackathon-app-fouad/pull/27)).

## Critères

Écrits avant de comparer les options. Pondération sur 10, note de 1 à 5.

| Critère | Poids | Pourquoi |
|---|---|---|
| Coût nul, sans carte bancaire, jusqu'au 31 décembre | 3 | Contrainte dure du projet |
| Disponible sans nous (pas de réveil, pas d'expiration avant le 31/12) | 3 | Le lien est testé par le jury à n'importe quel moment |
| Temps de réponse sur téléphone | 2 | Le jury ouvre le lien sur son téléphone |
| Simplicité : déploiement par `git push`, retour arrière en un clic | 1 | Une seule personne pour tout maintenir |
| Fidélité à la stack locale (API, base, IA réelles) | 1 | Souhaitable, pas exigé |

## Options

Offres consultées le 2026-12-04.

1. **Front statique sur Vercel (Hobby).** Gratuit pour un usage personnel non commercial ; le projet est mis en pause s'il dépasse les quotas gratuits ([doc Vercel Hobby](https://vercel.com/docs/plans/hobby)). Un site statique ne consomme ni fonctions ni base. Pas d'IA ni d'API en ligne.
2. **Front sur Vercel + API Express et PostgreSQL sur Render (Free).** Le service web gratuit s'endort après 15 minutes sans trafic et met environ une minute à se réveiller ; la base gratuite expire 30 jours après sa création, puis est supprimée après 14 jours de grâce ([doc Render Free](https://render.com/docs/free)). L'IA reste impossible : pas de modèle de 2 Go sur une instance gratuite.
3. **Toute la stack sur Railway.** Essai de 5 $ valable 30 jours, puis offre gratuite à 1 $ de crédit par mois ; Hobby à 5 $/mois ([doc Railway](https://docs.railway.com/pricing/plans)). 1 $ par mois ne fait pas tourner Ollama, et l'essai ne couvre pas jusqu'au 31 décembre.
4. **Un serveur (VPS) avec `docker compose up`.** Fidèle à la stack, mais payant, et lent sans carte graphique (107 à 132 s par réponse mesurées en local sur processeur).

| Critère (poids) | 1. Vercel statique | 2. Vercel + Render | 3. Railway | 4. VPS |
|---|---|---|---|---|
| Coût nul (3) | 5 | 4 | 2 | 1 |
| Disponible sans nous (3) | 5 | 2 | 1 | 4 |
| Temps de réponse (2) | 5 | 2 | 3 | 1 |
| Simplicité (1) | 5 | 3 | 4 | 1 |
| Fidélité à la stack (1) | 1 | 3 | 4 | 5 |
| **Total /50** | **46** | **27** | **24** | **22** |

## Décision

Nous choisissons l'option 1 : https://hackathon-app-fouad.vercel.app/

| Brique | Hébergement en ligne |
|---|---|
| Front (Vite, TypeScript, Tailwind) | Vercel, preset Vite, Root Directory `web` |
| Données (JSON et images) | Servies avec le front, depuis `web/public/` |
| API Express | Non déployée, seulement dans `compose.yaml` |
| PostgreSQL | Non déployée, seulement dans `compose.yaml` |
| Copilote IA et Ollama | Non déployés, seulement dans `compose.yaml` |

Architecture : le navigateur charge le front depuis le réseau de Vercel, puis lit `/data/*.json` et `/images/*` sur la même origine. Aucun appel serveur. Le chat de l'accueil est scénarisé : la même réponse à toute question, après 2 s, puis les fiches de `accueil.json`.

Raison : c'est la seule option gratuite qui reste disponible sans intervention jusqu'au 31 décembre et qui répond vite sur téléphone. L'IA ne tourne nulle part gratuitement, et une API sans IA n'aurait servi qu'à relayer des données fixes.

## Stratégie

- **Déclenchement.** L'intégration GitHub de Vercel déploie en production chaque push sur `main` (branche de production du projet Vercel), et crée une prévisualisation pour chaque pull request. `main` ne reçoit que des pull requests venues de `develop`, avec le job `qualite` vert (lint, types, `npm audit`, build du front).
- **Build.** `npm install` puis `vite build` dans `web/`. Le script `prepare` tolère l'absence de husky (`husky || true`), car Vercel n'installe pas les outils de la racine ([#41](https://github.com/hackathon-fouad/hackathon-app-fouad/pull/41)).
- **Secrets.** Aucun : le front statique n'a besoin d'aucune variable d'environnement. `api/.env` n'est jamais commité, et `.dockerignore` exclut `**/.env` des images.
- **Schéma de la base.** Pas de base en ligne. En local, `db/init/` est joué au premier démarrage ; une évolution du schéma va dans un nouveau fichier `00N-*.sql`.
- **IA.** Pas d'IA en ligne. Toutes les réponses du chat en ligne sont préparées à l'avance : c'est un cache figé, et une question « hors du cache » reçoit la même réponse que les autres. L'IA réelle se montre en local avec `docker compose up`.
- **Vérification.** Avant fusion : `qualite` vert et prévisualisation Vercel ouverte. Après déploiement : le lien répond en HTTP 200, et le parcours de démo (accueil, chat, prospection, fiche Endro, préparation) est testé sur téléphone.
- **Retour arrière.** Dans Vercel, « Instant Rollback » remet en production le déploiement précédent sans rebuild. Côté dépôt, `git revert` sur `develop` puis pull request vers `main`.
- **Gel.** Le tag `m3` est posé sur le commit de `main` en production. Ensuite, plus aucun déploiement de production jusqu'au 31 décembre.

## Conséquences

- Positives : 0 €, aucun serveur à réveiller, réponse instantanée, déploiement par pull request, retour arrière en un clic. L'équipe data livre ses contenus par simple fichier.
- Sacrifiés : l'IA, l'API Express et PostgreSQL ne sont pas en ligne. Le chat en ligne est scénarisé et les données sont simulées : on l'annonce à l'oral, et chaque page le mentionne. L'historique des questions n'est pas conservé.
- Risques acceptés : mise en pause par Vercel si les quotas Hobby sont dépassés (peu probable pour un site statique) ; l'usage Hobby est réservé au non-commercial, ce qui convient à un projet pédagogique ; les logos et visuels des marques citées sont utilisés à titre pédagogique uniquement ; dépendance à un seul fournisseur.
- À revoir si : un hébergement gratuit ou financé permet de faire tourner le copilote, si le projet continue après le hackathon (le chat devra rappeler `POST /api/questions`), ou si l'usage devient commercial (offre Vercel Pro).
